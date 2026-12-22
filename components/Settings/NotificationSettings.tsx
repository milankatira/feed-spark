import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function NotificationSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Notifications</h2>
        </CardTitle>
        <CardDescription className='max-w-prose text-pretty'>
          Connect Slack, Discord or an email address first. Then create an
          automation to choose which responses send an alert.
        </CardDescription>
      </CardHeader>
      <CardContent className='flex flex-wrap gap-2'>
        <Button asChild>
          <Link href='/integration'>Manage integrations</Link>
        </Button>
        <Button asChild variant='outline'>
          <Link href='/automation'>View automations</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
