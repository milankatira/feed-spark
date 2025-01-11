'use server';

import prisma from '@/lib/prisma';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function syncUserInDb(auth: any) {
 
    const user = await prisma.user.findFirst({
        where: { externalId: auth.id },
    });

    if (!user) {
       return await prisma.user.create({
            data: {
                externalId: auth.id,
            },
        });
    }

    return user;
}
