/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { listBotChannels, postMessageToSlack } from '@/lib/slack';
import { postMessageToDiscord } from '@/lib/discord';


// 📝 Function to Format Messages Dynamically
function formatMessage(feedbackTitle: string, sections: any[], responses: any[], formFields: any[], platform: 'slack' | 'discord') {
    const bold = platform === 'slack' ? '*' : '**';  // One * for Slack, Two ** for Discord
    let messageContent = `${bold}📢 New Feedback Submission: ${feedbackTitle}${bold}\n\n`;

    sections.forEach((section) => {
        messageContent += `${bold}📂 Section:${bold} ${section.title.replace(/your/gi, "user's")}\n`;
        responses
            .filter((res: any) => res.sectionId === section.id)
            .forEach((res: any) => {
                const field = formFields.find((ff) => ff.id === res.formFieldId);
                const label = field?.label.replace(/your/gi, "user's") || 'Unknown Field';
                const answer = res.answer.replace(/your/gi, "user's");
                messageContent += `• ${bold}${label}:${bold} ${answer}\n`;
            });
        messageContent += `\n`;
    });

    return messageContent;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            feedbackId,
            guestUserId,
            ipAddress,
            city,
            region,
            country,
            location,
            org,
            postalCode,
            timezone,
            responses,
        } = body;

        // ✅ Basic Validation
        if (!feedbackId || !responses || responses.length === 0) {
            return NextResponse.json(
                { error: 'Feedback ID and responses are required.' },
                { status: 400 }
            );
        }

        let submissionData: any = {
            feedbackId,
            ipAddress,
            city,
            region,
            country,
            location,
            org,
            postalCode,
            timezone,
        };

        // 🔍 Check if guestUserId exists in DB
        if (guestUserId) {
            const existingGuestUser = await prisma.guestUser.findUnique({
                where: { entityId: guestUserId },
            });

            if (existingGuestUser) {
                submissionData.guestUserId = guestUserId;
            } else {
                return NextResponse.json(
                    { error: 'Invalid guest user ID. User not found.' },
                    { status: 404 }
                );
            }
        } else {
            const guestUser = await prisma.guestUser.create({
                data: {
                    formFieldId: responses[0].formFieldId,
                },
            });
            submissionData.guestUserId = guestUser.entityId;
        }

        // 📝 Create Submission
        const submission = await prisma.submission.create({
            data: submissionData,
        });

        // 📥 Bulk Insert Responses
        const responseData = responses.map((res: any) => ({
            submissionId: submission.id,
            sectionId: res.sectionId,
            formFieldId: res.formFieldId,
            answer: res.answer,
        }));

        await prisma.response.createMany({
            data: responseData,
        });

        // 🔍 Retrieve Feedback and User Information
        const feedback = await prisma.feedback.findUnique({
            where: { id: feedbackId },
            include: { user: { include: { slackAccounts: true, discordWebhooks: true } } },
        });

        if (!feedback) {
            return NextResponse.json(
                { error: 'Feedback not found.' },
                { status: 404 }
            );
        }

        const slackAccount = feedback.user.slackAccounts[0];
        const discordWebhook = feedback.user.discordWebhooks[0];

        // 🔍 Fetch FormField and Section Details for Responses
        const formFieldIds = responses.map((res: any) => res.formFieldId);
        const sectionIds = responses.map((res: any) => res.sectionId);

        const formFields = await prisma.formField.findMany({
            where: { id: { in: formFieldIds } },
        });

        const sections = await prisma.section.findMany({
            where: { id: { in: sectionIds } },
        });

        // 📝 Format Messages
        const slackMessage = formatMessage(feedback.title, sections, responses, formFields, 'slack');
        const discordMessage = formatMessage(feedback.title, sections, responses, formFields, 'discord');

        // 📤 Send to Slack
        if (slackAccount) {
            const slackAccessToken = slackAccount.slackAccessToken;
            const slackChannels = await listBotChannels(slackAccessToken);
            await postMessageToSlack(slackAccessToken, slackChannels, slackMessage);
        }

        // 📤 Send to Discord
        if (discordWebhook) {
            await postMessageToDiscord(discordWebhook.url, discordMessage);
        }

        return NextResponse.json(
            {
                message: 'Form submitted successfully.',
                submissionId: submission.id,
                guestUser: submissionData.guestUserId,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Error submitting form:', error);
        return NextResponse.json(
            { error: 'Failed to submit form', details: error.message },
            { status: 500 }
        );
    }
}