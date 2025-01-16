'use client'
import { storeSlackUserInfo } from '@/actions/slack.action';
import { toast } from '@/hooks/use-toast';
import React, { useEffect } from 'react'
type Props = {
  searchParams?: { [key: string]: string | undefined };
};
const Page = (props: Props) => {
  const {
    app_id = '',
    authed_user_id = '',
    authed_user_token = '',
    slack_access_token = '',
    bot_user_id = '',
    team_id = '',
    team_name = '',
  } = props.searchParams || {}
  console.log(
    app_id,
    authed_user_id,
    authed_user_token,
    slack_access_token,
    bot_user_id,
    team_id,
    team_name,
    "slack data"
  )
  const userId = "6781593cfac0e50db1c027a6";
  useEffect(() => {
    const syncSlackUser = async () => {
      try {
        await storeSlackUserInfo({
          appId: app_id,
          authedUserId: authed_user_id,
          authedUserToken: authed_user_token,
          slackAccessToken: slack_access_token,
          botUserId: bot_user_id,
          teamId: team_id,
          teamName: team_name,
          userId,
        });
        toast({
          title: 'Slack Connected',
          description: 'Your Slack account has been successfully connected!',
          variant: 'default',
        });
      } catch (error) {
        toast({
          title: 'Connection Failed',
          description: 'There was an error connecting your Slack account. Please try again.',
          variant: 'destructive',
        });
        console.error('Failed to store Slack user info:', error);
      }
    };

    syncSlackUser();
  }, []);
  return (
    <div>page</div>
  )
}

export default Page