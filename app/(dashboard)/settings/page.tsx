import AccountActions from '@/components/Settings/AccountActions';
import NotificationSettings from '@/components/Settings/NotificationSettings';
import ThemeSettings from '@/components/Settings/ThemeSettings';
import { PageHeader, PageShell } from '@/components/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SettingsPage() {
  return (
    <PageShell>
      <PageHeader
        title='Settings'
        description='Change how FeedSpark looks, where alerts go and your account details.'
      />

      <Tabs defaultValue='appearance' className='max-w-3xl'>
        <TabsList className='w-full sm:w-auto'>
          <TabsTrigger value='appearance' className='flex-1'>
            Appearance
          </TabsTrigger>
          <TabsTrigger value='notifications' className='flex-1'>
            Notifications
          </TabsTrigger>
          <TabsTrigger value='account' className='flex-1'>
            Account
          </TabsTrigger>
        </TabsList>

        <TabsContent value='appearance' className='mt-4'>
          <ThemeSettings />
        </TabsContent>
        <TabsContent value='notifications' className='mt-4'>
          <NotificationSettings />
        </TabsContent>
        <TabsContent value='account' className='mt-4'>
          <AccountActions />
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
