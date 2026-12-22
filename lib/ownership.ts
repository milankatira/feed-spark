import { fetchCurrentUser } from '@/actions/auth.action';
import prisma from '@/lib/prisma';

/** Used for both "missing" and "not yours", so ids can't be probed. */
export const NOT_FOUND = 'Not found.';

/**
 * Server action arguments can be any JSON value. Only accept a plain id, so a
 * caller can't pass a Prisma filter object instead.
 */
export function parseId(value: unknown): string {
  const id = typeof value === 'string' ? value.trim() : '';
  if (!/^[0-9a-f]{24}$/i.test(id)) throw new Error(NOT_FOUND);
  return id.toLowerCase();
}

/** Returns the form if it belongs to the signed-in user, otherwise throws. */
export async function requireFeedback(feedbackId: unknown) {
  const user = await fetchCurrentUser();
  const feedback = await prisma.feedback.findFirst({
    where: { id: parseId(feedbackId), userId: user.id },
  });
  if (!feedback) throw new Error(NOT_FOUND);
  return feedback;
}

/** Returns the section if its form belongs to the signed-in user. */
export async function requireSection(sectionId: unknown) {
  const user = await fetchCurrentUser();
  const section = await prisma.section.findFirst({
    where: { id: parseId(sectionId), feedback: { userId: user.id } },
  });
  if (!section) throw new Error(NOT_FOUND);
  return section;
}
