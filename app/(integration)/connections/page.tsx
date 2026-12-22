'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { use, useEffect, useRef, useState } from 'react';
import { storeDiscordUserInfo } from '@/actions/discord.action';
import { storeSlackUserInfo } from '@/actions/slack.action';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

type Props = {
  searchParams: Promise<{ [key: string]: string | undefined }>;
};

const Page = (props: Props) => {
  const router = useRouter();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  const {
    app_id = '',
    authed_user_id = '',
    authed_user_token = '',
    slack_access_token = '',
    bot_user_id = '',
    team_id = '',
    team_name = '',
    channel_id = '',
    webhook_id = '',
    webhook_name = '',
    webhook_url = '',
    guild_name = '',
    guild_id,
  } = use(props.searchParams);

  const connectAccounts = async () => {
    setFailed(false);
    try {
      // Without either of these the actions below save nothing.
      if (!slack_access_token && !webhook_id) {
        throw new Error('No Slack or Discord details in the callback URL');
      }

      await storeSlackUserInfo({
        appId: app_id,
        authedUserId: authed_user_id,
        authedUserToken: authed_user_token,
        slackAccessToken: slack_access_token,
        botUserId: bot_user_id,
        teamId: team_id,
        teamName: team_name,
      });

      await storeDiscordUserInfo({
        channelId: channel_id!,
        webhookId: webhook_id!,
        webhookName: webhook_name!,
        webhookUrl: webhook_url!,
        guildName: guild_name!,
        guildId: guild_id!,
      });

      toast({
        title: 'Account connected',
        description: 'You can now use it in an automation.',
      });

      // Replace, so Back does not return to this one-time URL.
      router.replace('/integration');
    } catch (error) {
      console.error('Failed to connect accounts:', error);
      setFailed(true);
    }
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    connectAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className='flex min-h-svh items-center justify-center px-4 py-16'>
      {failed ? (
        <div role='alert' className='max-w-sm text-center'>
          <h1 className='text-xl font-bold tracking-tight'>
            We could not connect your account
          </h1>
          <p className='mt-2 text-pretty text-sm text-muted-foreground'>
            Try again, or go back to integrations and start the connection over.
          </p>
          <div className='mt-6 flex flex-wrap justify-center gap-2'>
            <Button onClick={connectAccounts}>Try again</Button>
            <Button asChild variant='outline'>
              <Link href='/integration'>Back to integrations</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className='flex max-w-sm flex-col items-center text-center'>
          <LoadingSpinner size='md' />
          <h1 className='mt-6 text-xl font-bold tracking-tight'>
            Connecting your account
          </h1>
          <p className='mt-2 text-sm text-muted-foreground'>
            This usually takes a few seconds.
          </p>
        </div>
      )}
    </main>
  );
};

export default Page;
