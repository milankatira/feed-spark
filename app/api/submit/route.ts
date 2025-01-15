import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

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
                // ✅ Attach if user exists
                submissionData.guestUserId = guestUserId;
            } else {
                // ❌ Return error if guest user doesn't exist
                return NextResponse.json(
                    { error: 'Invalid guest user ID. User not found.' },
                    { status: 404 }
                );
            }
        } else {
            // ➕ Create a new Guest User if not provided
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

        return NextResponse.json(
            {
                message: 'Form submitted successfully',
                submissionId: submission.id,
                guestUser: submissionData.guestUserId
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
