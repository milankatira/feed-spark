import type { FieldType, Prisma, SectionType } from '@prisma/client';
import { NOT_FOUND } from '@/lib/ownership';

/** Ids the editor gives to fields that have not been published yet. */
const NEW_ID_PREFIX = 'new-';

export interface PublishField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  url?: string;
  required?: boolean;
}

export interface PublishSection {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  type?: SectionType;
  fields: PublishField[];
}

export type PublishResult =
  /** `newIds` maps each "new-" id to the id it was stored under. */
  | { status: 'published'; newIds: Record<string, string> }
  /** Nothing was saved: this many answers would be deleted. */
  | { status: 'needs-confirmation'; answers: number };

const isNew = (id: string) => id.startsWith(NEW_ID_PREFIX);

const toFieldData = (field: PublishField) => ({
  label: field.label,
  type: field.type,
  placeholder: field.type === 'URL' ? null : (field.placeholder ?? null),
  url: field.type === 'URL' ? (field.url ?? null) : null,
  required: field.required ?? false,
});

/**
 * Saves the editor's sections onto the stored form. Existing records are
 * updated in place, so their ids, order, answers and automations survive. Only
 * fields missing from `sections` are deleted, along with their answers.
 *
 * The caller must have checked that the user owns `feedbackId`.
 */
export async function publishForm(
  tx: Prisma.TransactionClient,
  {
    feedbackId,
    userId,
    sections,
    deleteAnswers,
  }: {
    feedbackId: string;
    userId: string;
    sections: PublishSection[];
    deleteAnswers: boolean;
  }
): Promise<PublishResult> {
  const stored = await tx.section.findMany({
    where: { feedbackId },
    select: { id: true, formFields: { select: { id: true } } },
  });
  const storedFieldIds = new Map(
    stored.map(({ id, formFields }) => [
      id,
      new Set(formFields.map((field) => field.id)),
    ])
  );

  // Every id must be new, or already belong to this form (and this section).
  const seen = new Set<string>();
  const claim = (id: unknown, known: boolean) => {
    if (typeof id !== 'string' || seen.has(id) || !(isNew(id) || known)) {
      throw new Error(NOT_FOUND);
    }
    seen.add(id);
  };
  for (const section of sections) {
    claim(section.id, storedFieldIds.has(section.id));
    for (const field of section.fields) {
      claim(field.id, storedFieldIds.get(section.id)?.has(field.id) ?? false);
    }
  }

  const removedSectionIds = stored
    .map(({ id }) => id)
    .filter((id) => !seen.has(id));
  const removedFieldIds = stored
    .flatMap(({ formFields }) => formFields.map(({ id }) => id))
    .filter((id) => !seen.has(id));

  if (removedFieldIds.length > 0 && !deleteAnswers) {
    const answers = await tx.response.count({
      where: { formFieldId: { in: removedFieldIds } },
    });
    if (answers > 0) return { status: 'needs-confirmation', answers };
  }

  const newIds: Record<string, string> = {};
  let keptFieldId: string | undefined;

  // One at a time: a transaction runs on a single connection, and creation
  // order is the order the form is shown in.
  for (const section of sections) {
    const data = {
      title: section.title,
      description: section.description,
      enabled: section.enabled,
    };
    let sectionId = section.id;
    if (isNew(section.id)) {
      const created = await tx.section.create({
        data: { ...data, type: section.type, feedbackId, userId },
      });
      sectionId = created.id;
      newIds[section.id] = sectionId;
    } else {
      // The stored type stays as it is.
      await tx.section.update({ where: { id: sectionId }, data });
    }

    for (const field of section.fields) {
      let fieldId = field.id;
      if (isNew(field.id)) {
        const created = await tx.formField.create({
          data: { ...toFieldData(field), sectionId },
        });
        fieldId = created.id;
        newIds[field.id] = fieldId;
      } else {
        await tx.formField.update({
          where: { id: fieldId },
          data: toFieldData(field),
        });
      }
      keptFieldId ??= fieldId;
    }
  }

  if (removedFieldIds.length > 0) {
    const onRemovedFields = { formFieldId: { in: removedFieldIds } };
    await tx.response.deleteMany({ where: onRemovedFields });
    // A guest is tied to the first field they answered, but their id is also
    // kept by the widget and by their other submissions. Move them to a field
    // that still exists instead of deleting them.
    if (keptFieldId) {
      await tx.guestUser.updateMany({
        where: onRemovedFields,
        data: { formFieldId: keptFieldId },
      });
    } else {
      await tx.guestUser.deleteMany({ where: onRemovedFields });
    }
    await tx.formField.deleteMany({ where: { id: { in: removedFieldIds } } });
  }
  if (removedSectionIds.length > 0) {
    await tx.section.deleteMany({ where: { id: { in: removedSectionIds } } });
  }

  return { status: 'published', newIds };
}
