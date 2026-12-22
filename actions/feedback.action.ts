'use server';

import { defaultSections } from '@/constant/defaultData';
import { requireFeedback, requireSection } from '@/lib/ownership';
import prisma from '@/lib/prisma';
import {
  publishForm,
  type PublishResult,
  type PublishSection,
} from '@/lib/publish-form';
import { FeedbackWithDetails, ThemeData } from '@/types/feedback';
import { Feedback, Theme } from '@prisma/client';
import { ObjectId } from 'mongodb';
import { fetchCurrentUser } from './auth.action';

export async function createFeedback(
  title: string,
  description: string
): Promise<Feedback> {
  try {
    const user = await fetchCurrentUser();
    const validUserId = new ObjectId(user.id.trim());

    const theme: Theme = await prisma.theme.create({
      data: {
        primaryColor: '#FFFFFF',
        secondaryColor: '#FFFFFF',
        borderRadius: '8px',
      },
    });

    const feedback: Feedback = await prisma.feedback.create({
      data: {
        title,
        description,
        userId: validUserId.toString(),
        themeId: theme.id,
      },
    });

    for (const section of defaultSections) {
      await prisma.section.create({
        data: {
          title: section.title,
          description: section.description,
          enabled: section.enabled,
          feedbackId: feedback.id,
          userId: validUserId.toString(),
          formFields: {
            create: section.fields.map((field) => ({
              label: field.label,
              type: field.type,
              placeholder: field.type === 'URL' ? null : field.placeholder,
              url: field.type === 'URL' ? field.url : null,
              required: field.required ?? false,
            })),
          },
        },
      });
    }

    return feedback;
  } catch (error) {
    console.error('Error creating feedback with default sections:', error);
    throw new Error('Failed to create feedback with sections and form fields.');
  }
}

export async function getFeedbackByUser() {
  try {
    const auth = await fetchCurrentUser();
    const validUserId = new ObjectId(auth.id.trim());

    const feedbacks = await prisma.feedback.findMany({
      where: { userId: validUserId.toString() },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { Submission: true },
        },
      },
    });

    return feedbacks;
  } catch (error) {
    console.error('Error fetching feedback by userId:', error);
    throw new Error('Failed to fetch feedback.');
  }
}

export async function updateFeedbackTheme(
  feedbackId: string,
  themeData: ThemeData
): Promise<Theme> {
  try {
    const feedback = await requireFeedback(feedbackId);

    let theme: Theme;

    if (feedback.themeId) {
      theme = await prisma.theme.update({
        where: { id: feedback.themeId },
        data: {
          primaryColor: themeData.primaryColor,
          secondaryColor: themeData.secondaryColor,
          borderRadius: themeData.borderRadius,
        },
      });
    } else {
      theme = await prisma.theme.create({
        data: {
          primaryColor: themeData.primaryColor,
          secondaryColor: themeData.secondaryColor,
          borderRadius: themeData.borderRadius,
        },
      });

      await prisma.feedback.update({
        where: { id: feedback.id },
        data: { themeId: theme.id },
      });
    }

    return theme;
  } catch (error) {
    console.error('Error updating feedback theme:', error);
    throw new Error('Failed to create or update feedback theme.');
  }
}

export async function getFeedbackTheme(feedbackId: string) {
  try {
    const { id } = await requireFeedback(feedbackId);

    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: { theme: true },
    });

    if (!feedback?.theme) {
      throw new Error('No theme associated with this feedback.');
    }

    // Return the theme
    return feedback.theme;
  } catch (error) {
    console.error('Error fetching feedback theme:', error);
    throw new Error('Failed to fetch feedback theme.');
  }
}

/**
 * Publishes the editor's version of a form. If that would delete collected
 * answers, nothing is saved until it is called again with `deleteAnswers`.
 */
export async function updateFeedbackFormFields(
  feedbackId: string,
  sections: PublishSection[],
  deleteAnswers: boolean = false
): Promise<PublishResult> {
  try {
    const feedback = await requireFeedback(feedbackId);

    return await prisma.$transaction(
      (tx) =>
        publishForm(tx, {
          feedbackId: feedback.id,
          userId: feedback.userId,
          sections,
          deleteAnswers: deleteAnswers === true,
        }),
      { timeout: 20000 }
    );
  } catch (error) {
    console.error('Error updating feedback form fields:', error);
    throw new Error('Failed to update feedback form fields.');
  }
}

export async function getFeedbackFormById(
  feedbackId: string
): Promise<FeedbackWithDetails> {
  try {
    const { id } = await requireFeedback(feedbackId);

    // ✅ Fetch Feedback with Sections and FormFields
    const feedbackForm = await prisma.feedback.findUnique({
      where: { id },
      include: {
        sections: {
          include: {
            formFields: true, // ✅ Include formFields for each section
          },
          orderBy: { createdAt: 'asc' }, // ✅ Sort sections by creation date
        },
        theme: true, // ✅ Include associated theme
      },
    });

    // ❗ Handle Missing Feedback
    if (!feedbackForm) {
      throw new Error('Feedback form not found.');
    }

    return feedbackForm as FeedbackWithDetails;
  } catch (error) {
    console.error('Error fetching feedback form:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to fetch feedback form.'
    );
  }
}

export async function deleteFeedback(
  feedbackId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { id } = await requireFeedback(feedbackId);

    // Fetch the feedback with related data
    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: {
        sections: {
          include: {
            formFields: true,
          },
        },
        theme: true,
        Submission: {
          include: {
            responses: true,
            guestUser: true,
          },
        },
      },
    });

    if (!feedback) {
      throw new Error('Feedback not found.');
    }

    // Start a Prisma transaction to delete all related entities
    await prisma.$transaction(async (transaction) => {
      // 1. Delete all responses related to the feedback
      await transaction.response.deleteMany({
        where: {
          OR: [
            {
              submissionId: {
                in: feedback.Submission.map((submission) => submission.id),
              },
            },
            {
              formFieldId: {
                in: feedback.sections.flatMap((section) =>
                  section.formFields.map((field) => field.id)
                ),
              },
            },
          ],
        },
      });

      // 2. Delete all guest users related to submissions
      await transaction.guestUser.deleteMany({
        where: {
          formFieldId: {
            in: feedback.sections.flatMap((section) =>
              section.formFields.map((field) => field.id)
            ),
          },
        },
      });

      // 3. Delete all submissions related to feedback
      await transaction.submission.deleteMany({
        where: { feedbackId: id },
      });

      // 4. Delete all form fields related to sections
      await transaction.formField.deleteMany({
        where: {
          sectionId: {
            in: feedback.sections.map((section) => section.id),
          },
        },
      });

      // 5. Delete all sections related to feedback
      await transaction.section.deleteMany({
        where: { feedbackId: id },
      });

      // 6. Delete the theme if associated with feedback
      if (feedback.themeId) {
        await transaction.theme.delete({
          where: { id: feedback.themeId },
        });
      }

      // 7. Finally, delete the feedback itself
      await transaction.feedback.delete({
        where: { id },
      });
    });

    return {
      success: true,
      message: 'Feedback and all related data deleted successfully.',
    };
  } catch (error) {
    console.error('Error deleting feedback:', error);
    throw new Error('Failed to delete feedback.');
  }
}
export async function fetchFieldsBySectionId(sectionId: string) {
  try {
    const section = await requireSection(sectionId);
    const fields = await prisma.formField.findMany({
      where: {
        sectionId: section.id,
      },
      select: {
        id: true,
        label: true,
        type: true,
        required: true,
      },
    });

    return fields;
  } catch (error) {
    console.error('Error fetching fields:', error);
    throw new Error('Failed to fetch fields for the selected section.');
  }
}

export async function fetchCampaignsWithSections() {
  try {
    const user = await fetchCurrentUser();
    const validUserId = user.id.trim();
    const sections = await prisma.section.findMany({
      where: {
        feedback: {
          userId: validUserId,
        },
      },
      include: {
        feedback: {
          select: {
            title: true,
          },
        },
      },
    });

    // Format the result to include section data with feedback title
    return sections.map((section) => ({
      id: section.id,
      title: section.title,
      description: section.description,
      feedbackTitle: section.feedback?.title || 'No Title',
      feedbackId: section.feedbackId,
    }));
  } catch (error) {
    console.error('Error fetching sections with feedback title:', error);
    throw new Error('Failed to fetch sections');
  }
}

export async function fetchFeedbackMetrics() {
  try {
    const user = await fetchCurrentUser();

    // Fetch total feedback count
    const totalFeedbackCount = await prisma.feedback.count({
      where: { userId: user.id },
    });

    // Fetch total ratings and calculate average rating
    const ratingStats = await prisma.response.groupBy({
      by: ['answer'],
      _count: { answer: true },
      where: {
        formField: { type: 'RATING' },
        section: { feedback: { userId: user.id } },
      },
    });

    const totalRatings = ratingStats.reduce(
      (sum, r) => sum + r._count.answer,
      0
    );
    const totalRatingValue = ratingStats.reduce(
      (sum, r) => sum + parseFloat(r.answer) * r._count.answer,
      0
    );
    const averageRating =
      totalRatings > 0 ? (totalRatingValue / totalRatings).toFixed(2) : '0.00';

    // Fetch happy customer count (ratings >= 4)
    const happyCustomers = ratingStats
      .filter((r) => parseFloat(r.answer) >= 4)
      .reduce((sum, r) => sum + r._count.answer, 0);

    return {
      totalFeedback: totalFeedbackCount,
      totalRatings,
      averageRating,
      happyCustomers,
    };
  } catch (error) {
    console.error('Error fetching feedback metrics:', error);
    throw new Error('Failed to fetch feedback metrics.');
  }
}
