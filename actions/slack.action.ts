'use server';

import prisma from '@/lib/prisma';

interface SlackAuthInfo {
  appId: string;
  authedUserId: string;
  authedUserToken: string;
  slackAccessToken: string;
  botUserId: string;
  teamId: string;
  teamName: string;
  userId: string;
}

export async function storeSlackUserInfo(auth: SlackAuthInfo) {
  if (!auth.slackAccessToken) return;

  // Check if the Slack account already exists
  const existingSlackAccount = await prisma.slack.findFirst({
    where: { slackAccessToken: auth.slackAccessToken },
    include: { connections: true },
  });

  // If the Slack account doesn't exist, create it
  if (!existingSlackAccount) {
    return await prisma.slack.create({
      data: {
        userId: auth.userId,
        appId: auth.appId,
        authedUserId: auth.authedUserId,
        authedUserToken: auth.authedUserToken,
        slackAccessToken: auth.slackAccessToken,
        botUserId: auth.botUserId,
        teamId: auth.teamId,
        teamName: auth.teamName,
        connections: {
          create: {
            userId: auth.userId,
            type: 'Slack',
          },
        },
      },
    });
  }

  return existingSlackAccount;
}
