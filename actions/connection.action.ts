'use server';

import prisma from '@/lib/prisma';

export async function findConnectionByUserId(userId: string) {
    try {
        const connection = await prisma.connections.findMany({
            where: { userId: userId },
        });

        return connection;
    } catch (error) {
        console.error('Error finding connection by userId:', error);
        throw new Error('Unable to find connection');
    }
}
