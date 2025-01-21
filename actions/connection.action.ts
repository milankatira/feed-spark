'use server';

import prisma from '@/lib/prisma';
import { fetchCurrentUser } from './auth.action';

export async function findConnectionByUserId() {
  try {
    const auth = await fetchCurrentUser();
    const connection = await prisma.connections.findMany({
      where: { userId: auth.id },
    });

    return connection;
  } catch (error) {
    console.error('Error finding connection by userId:', error);
    throw new Error('Unable to find connection');
  }
}
