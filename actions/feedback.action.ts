'use server';

import prisma from '@/lib/prisma';
import { ObjectId } from 'mongodb';

export async function createFeedback(
    userId: string,
    title: string,
    description: string
) {
    try {
        const validUserId = new ObjectId(userId.trim());

        // 1️⃣ Create a Default Theme
        const theme = await prisma.theme.create({
            data: {
                primaryColor: '#0000FF',
                secondaryColor: '#FFFFFF',
                borderRadius: '8px',
            },
        });

        // 2️⃣ Create the Feedback linked with the theme
        const feedback = await prisma.feedback.create({
            data: {
                title,
                description,
                userId: validUserId.toString(),
                themeId: theme.id,
            },
        });

        // 3️⃣ Define Default Sections with Form Fields
        const defaultSections = [
            {
                title: 'General Feedback',
                description: 'Give general feedback on this page',
                enabled: true,
                formFields: [
                    {
                        label: 'Your Name',
                        type: 'TEXT',
                        placeholder: 'Enter your name',
                        required: true,
                    },
                    {
                        label: 'Email Address',
                        type: 'EMAIL',
                        placeholder: 'name@example.com',
                        required: true,
                    },
                    {
                        label: 'Your Feedback',
                        type: 'TEXTAREA',
                        placeholder: 'Tell us what you think...',
                        required: true,
                    },
                ],
            },
            {
                title: 'Report a Bug',
                description: "Let us know what's broken",
                enabled: true,
                formFields: [
                    {
                        label: 'Issue Title',
                        type: 'TEXT',
                        placeholder: 'Brief description of the issue',
                        required: true,
                    },
                    {
                        label: 'Issue Details',
                        type: 'TEXTAREA',
                        placeholder: 'Explain the issue in detail...',
                        required: true,
                    },
                    {
                        label: 'Screenshot',
                        type: 'IMAGE',
                        placeholder: 'Upload a screenshot (optional)',
                        required: false,
                    },
                ],
            },
            {
                title: 'Request a Feature',
                description: 'Tell us how we can improve',
                enabled: true,
                formFields: [
                    {
                        label: 'Feature Title',
                        type: 'TEXT',
                        placeholder: 'Briefly describe the feature',
                        required: true,
                    },
                    {
                        label: 'Feature Details',
                        type: 'TEXTAREA',
                        placeholder: 'Explain how this feature would help...',
                        required: true,
                    },
                ],
            },
            {
                title: 'Contact Us',
                description: 'Tell us how we can help',
                enabled: true,
                formFields: [
                    {
                        label: 'Your Name',
                        type: 'TEXT',
                        placeholder: 'Enter your name',
                        required: true,
                    },
                    {
                        label: 'Your Email',
                        type: 'EMAIL',
                        placeholder: 'name@example.com',
                        required: true,
                    },
                    {
                        label: 'Your Message',
                        type: 'TEXTAREA',
                        placeholder: 'How can we assist you?',
                        required: true,
                    },
                ],
            },
        ];

        // 4️⃣ Create Sections and Form Fields
        for (const section of defaultSections) {
            await prisma.section.create({
                data: {
                    title: section.title,
                    description: section.description,
                    enabled: section.enabled,
                    feedbackId: feedback.id,
                    formFields: {
                        create: section.formFields.map((field) => ({
                            label: field.label,
                            type: field.type,
                            placeholder: field.placeholder,
                            required: field.required,
                        })) as any,
                    },
                },
            });
        }

        return feedback;
    } catch (error) {
        console.error('Error creating feedback with default sections:', error);
        throw new Error(
            'Failed to create feedback with sections and form fields.'
        );
    }
}

export async function getFeedbackByUser(userId: string) {
    try {
        const validUserId = new ObjectId(userId.trim());

        const feedbacks = await prisma.feedback.findMany({
            where: { userId: validUserId.toString() },
            orderBy: { createdAt: 'desc' },
        });

        return feedbacks;
    } catch (error) {
        console.error('Error fetching feedback by userId:', error);
        throw new Error('Failed to fetch feedback.');
    }
}

interface ThemeData {
    primaryColor: string;
    secondaryColor: string;
    borderRadius: string;
}

export async function updateFeedbackTheme(
    feedbackId: string,
    themeData: ThemeData
) {
    try {
        const validFeedbackId = new ObjectId(feedbackId.trim());

        // Fetch feedback to check if it already has a theme
        const feedback = await prisma.feedback.findUnique({
            where: { id: validFeedbackId.toString() },
            include: { theme: true },
        });

        let theme;

        if (feedback?.themeId) {
            // ✅ Update existing Theme
            theme = await prisma.theme.update({
                where: { id: feedback.themeId },
                data: {
                    primaryColor: themeData.primaryColor,
                    secondaryColor: themeData.secondaryColor,
                    borderRadius: themeData.borderRadius,
                },
            });
        } else {
            // ✅ Create a new Theme and link it to Feedback
            theme = await prisma.theme.create({
                data: {
                    primaryColor: themeData.primaryColor,
                    secondaryColor: themeData.secondaryColor,
                    borderRadius: themeData.borderRadius,
                },
            });

            // Link the new theme to the feedback
            await prisma.feedback.update({
                where: { id: validFeedbackId.toString() },
                data: {
                    themeId: theme.id,
                },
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
        // Validate the Feedback ID
        const validFeedbackId = new ObjectId(feedbackId.trim());

        // Fetch the Feedback with the related Theme
        const feedback = await prisma.feedback.findUnique({
            where: { id: validFeedbackId.toString() },
            include: {
                theme: true, // Include the related theme
            },
        });

        // If no feedback or no theme is found, handle it gracefully
        if (!feedback) {
            throw new Error('Feedback not found.');
        }

        if (!feedback.theme) {
            throw new Error('No theme associated with this feedback.');
        }

        // Return the theme
        return feedback.theme;
    } catch (error) {
        console.error('Error fetching feedback theme:', error);
        throw new Error('Failed to fetch feedback theme.');
    }
}

interface FormFieldData {
    label: string;
    placeholder?: string;
    type: 'TEXT' | 'EMAIL' | 'TEXTAREA' | 'RATING' | 'IMAGE';
    required?: boolean;
}

interface SectionData {
    title: string;
    description: string;
    enabled: boolean;
    fields: FormFieldData[];
}

export async function updateFeedbackFormFields(
    feedbackId: string,
    sections: SectionData[]
) {
    try {
        const validFeedbackId = new ObjectId(feedbackId.trim());

        // 🔴 1. Manually delete all form fields linked to the feedback's sections
        const existingSections = await prisma.section.findMany({
            where: { feedbackId: validFeedbackId.toString() },
            select: { id: true },
        });

        const sectionIds = existingSections.map((section) => section.id);

        await prisma.formField.deleteMany({
            where: { sectionId: { in: sectionIds } },
        });

        // 🔴 2. Now safely delete existing sections
        await prisma.section.deleteMany({
            where: { feedbackId: validFeedbackId.toString() },
        });

        // ✅ 3. Create new sections and their form fields
        const createdSections = await Promise.all(
            sections.map(async (section) => {
                const createdSection = await prisma.section.create({
                    data: {
                        title: section.title,
                        description: section.description,
                        enabled: section.enabled,
                        feedbackId: validFeedbackId.toString(),
                        formFields: {
                            create: section.fields.map((field) => ({
                                label: field.label,
                                placeholder: field.placeholder,
                                type: field.type,
                                required: field.required || false,
                            })),
                        },
                    },
                    include: { formFields: true },
                });

                return createdSection;
            })
        );

        return createdSections;
    } catch (error) {
        console.error(
            'Error updating feedback sections and form fields:',
            error
        );
        throw new Error('Failed to update feedback sections and form fields.');
    }
}

export async function getFeedbackFormById(feedbackId: string) {
    try {
        const validFeedbackId = new ObjectId(feedbackId.trim());

        // Fetch Feedback with related Sections and their Form Fields
        const feedbackForm = await prisma.feedback.findUnique({
            where: { id: validFeedbackId.toString() },
            include: {
                sections: {
                    include: {
                        formFields: true, // Include form fields within each section
                    },
                },
                theme: true, // Include theme for additional styling info (optional)
            },
        });

        // Handle if feedback not found
        if (!feedbackForm) {
            throw new Error('Feedback form not found.');
        }

        return feedbackForm;
    } catch (error) {
        console.error('Error fetching feedback form:', error);
        throw new Error('Failed to fetch feedback form.');
    }
}

export async function deleteFeedback(feedbackId: string) {
    try {
        const validFeedbackId = new ObjectId(feedbackId.trim());

        const feedback = await prisma.feedback.findUnique({
            where: { id: validFeedbackId.toString() },
            include: {
                sections: {
                    select: { id: true },
                },
                theme: true,
            },
        });

        if (!feedback) {
            throw new Error('Feedback not found.');
        }

        const sectionIds = feedback.sections.map((section) => section.id);
        if (sectionIds.length > 0) {
            await prisma.formField.deleteMany({
                where: { sectionId: { in: sectionIds } },
            });
        }

        await prisma.section.deleteMany({
            where: { feedbackId: validFeedbackId.toString() },
        });

        await prisma.feedback.delete({
            where: { id: validFeedbackId.toString() },
        });

        if (feedback.theme) {
            await prisma.theme.delete({
                where: { id: feedback.theme.id },
            });
        }

        return { success: true, message: 'Feedback deleted successfully.' };
    } catch (error) {
        console.error('Error deleting feedback:', error);
        throw new Error('Failed to delete feedback.');
    }
}
