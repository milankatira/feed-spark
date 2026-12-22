'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useClerk, useUser } from '@clerk/nextjs';
import {
  BarChart2,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  Settings,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useToast } from '@/hooks/use-toast';

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

// To add a page, put it in the group it belongs to, or start a new group.
// Labels are read by screen readers; on screen, a gap separates the groups.
// The list scrolls once it is taller than the screen.
const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Collect',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: Home },
      { title: 'Feedback', url: '/feedback', icon: MessageSquare },
      { title: 'Insight', url: '/insight', icon: BarChart2 },
    ],
  },
  {
    label: 'Connect',
    items: [
      { title: 'Automation', url: '/automation', icon: Zap },
      { title: 'Integration', url: '/integration', icon: Layers },
    ],
  },
];

// Stays at the bottom, away from the pages people use every day.
const ACCOUNT: NavItem[] = [
  { title: 'Settings', url: '/settings', icon: Settings },
];

function NavList({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {items.map((item) => {
        const isActive =
          pathname === item.url || pathname.startsWith(`${item.url}/`);

        return (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              asChild
              isActive={isActive}
              tooltip={item.title}
              className='h-10 gap-3 rounded-lg px-3 transition-colors duration-150 hover:bg-sidebar-foreground/[0.05] active:bg-sidebar-foreground/[0.1] data-[active=true]:bg-sidebar-foreground/[0.1] data-[active=true]:hover:bg-sidebar-foreground/[0.1]'
            >
              <Link
                href={item.url}
                onClick={onNavigate}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon aria-hidden='true' />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AppSidebar() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const { isMobile, setOpenMobile } = useSidebar();
  const { toast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName || email;

  const closeMobile = () => setOpenMobile(false);

  const handleSignOut = async () => {
    try {
      await signOut({ redirectUrl: '/' });
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: 'Could not sign out',
        description: 'Check your connection and try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <Sidebar collapsible='icon'>
        {isMobile && (
          <>
            <SheetTitle className='sr-only'>Navigation</SheetTitle>
            <SheetDescription className='sr-only'>
              Links to every section of FeedSpark
            </SheetDescription>
          </>
        )}

        <SidebarHeader className='h-14 justify-center px-4 group-data-[collapsible=icon]:px-3'>
          <Link
            href='/dashboard'
            onClick={closeMobile}
            className='flex w-fit items-center rounded-md outline-none ring-sidebar-ring focus-visible:ring-2'
          >
            <Logo className='text-base group-data-[collapsible=icon]:[&>span]:sr-only' />
          </Link>
        </SidebarHeader>

        <SidebarContent className='group-data-[collapsible=icon]:overflow-y-auto'>
          <nav aria-label='Main' className='flex flex-1 flex-col py-2'>
            {GROUPS.map(({ label, items }) => (
              <SidebarGroup
                key={label}
                role='group'
                aria-label={label}
                className='py-1.5'
              >
                <SidebarGroupContent>
                  <NavList items={items} onNavigate={closeMobile} />
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
            <SidebarGroup className='mt-auto'>
              <SidebarGroupContent>
                <NavList items={ACCOUNT} onNavigate={closeMobile} />
              </SidebarGroupContent>
            </SidebarGroup>
          </nav>
        </SidebarContent>

        <SidebarFooter className='p-2'>
          <div className='flex items-center gap-2.5 rounded-xl border border-sidebar-border bg-card p-2 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0'>
            <div className='flex size-8 shrink-0 items-center justify-center'>
              <UserButton />
            </div>
            <div className='min-w-0 flex-1 group-data-[collapsible=icon]:hidden'>
              <p className='truncate text-sm font-medium text-sidebar-accent-foreground'>
                {name}
              </p>
              {email && email !== name && (
                <p className='truncate text-xs' title={email}>
                  {email}
                </p>
              )}
            </div>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Sign out'
              title='Sign out'
              className='size-8 shrink-0 rounded-lg text-muted-foreground group-data-[collapsible=icon]:hidden'
              onClick={() => {
                closeMobile();
                setConfirmOpen(true);
              }}
            >
              <LogOut aria-hidden='true' />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title='Sign out of FeedSpark?'
        description='You can sign back in at any time. Your forms keep collecting feedback.'
        confirmLabel='Sign out'
        destructive={false}
        onConfirm={handleSignOut}
      />
    </>
  );
}
