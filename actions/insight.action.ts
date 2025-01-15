'use server';

import prisma from '@/lib/prisma';

export async function getUserFeedbacks(userId: string) {
    return await prisma.feedback.findMany({
        where: { userId },
        select: {
            id: true,
            title: true,
        },
    });
}

export async function getSubmissionCount(feedbackId: string) {
    return await prisma.submission.count({
        where: { feedbackId },
    });
}

export async function getSectionsByFeedbackId(feedbackId: string) {
    return await prisma.section.findMany({
        where: { feedbackId },
        select: {
            id: true,
            title: true,
            description: true,
        },
    });
}

export async function getResponsesBySectionId(sectionId: string) {
    return await prisma.response.findMany({
        where: { sectionId },
        include: {
            formField: {
                select: {
                    id: true,
                    label: true,
                    type: true,
                    placeholder: true,
                    required: true,
                    createdAt: true,
                    updatedAt: true,
                },
            },
        }
    });
}

export async function getLocationStats(feedbackId: string) {
    return await prisma.submission.groupBy({
        by: ['country'],
        where: { feedbackId },
        _count: {
            country: true,
        },
    });
}

export async function getRatingStatistics(feedbackId: string) {
    const ratings = await prisma.response.findMany({
        where: {
            section: { feedbackId },
            formField: { type: 'RATING' },
        },
        select: { answer: true },
    });

    const ratingCounts = [1, 2, 3, 4, 5].reduce((acc, star) => {
        acc[star] = ratings.filter((r) => parseInt(r.answer) === star).length;
        return acc;
    }, {} as Record<number, number>);

    const totalRatings = ratings.length;
    const totalScore = ratings.reduce((sum, r) => sum + parseInt(r.answer), 0);
    const averageRating = totalRatings ? (totalScore / totalRatings).toFixed(2) : "0.00";

    return { ratingCounts, totalRatings, averageRating };
}

export async function calculateNPS(feedbackId: string) {
    const responses = await prisma.response.findMany({
        where: {
            section: { feedbackId },
            formField: { type: 'RATING' }, 
        },
        select: { answer: true },
    });

    const ratings = responses.map((r) => parseInt(r.answer));
    const totalResponses = ratings.length;

    const promoters = ratings.filter((score) => score >= 9).length;
    const passives = ratings.filter((score) => score >= 7 && score <= 8).length;
    const detractors = ratings.filter((score) => score <= 6).length;

    const promoterPercent = totalResponses ? (promoters / totalResponses) * 100 : 0;
    const detractorPercent = totalResponses ? (detractors / totalResponses) * 100 : 0;
    const npsScore = Math.round(promoterPercent - detractorPercent);

    return {
        npsScore,
        promoters,
        passives,
        detractors,
        totalResponses,
    };
}