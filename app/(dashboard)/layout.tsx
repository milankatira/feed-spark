import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { AppSidebar } from '@/components/app-sidebar';
import DynamicBreadcrumb from '@/components/ui/dynamic-breadcrumb';
import { NO_INDEX } from '@/config/metadata';

export const metadata = { robots: NO_INDEX };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className='flex app-glow min-w-0 flex-1 flex-col'>
        <header className='sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 bg-linear-to-b from-background from-60% to-transparent px-4 sm:px-6'>
          <SidebarTrigger className='-ml-2' />
          <DynamicBreadcrumb />
          {/* Page-wide actions go here, before the theme switch. */}
          <div className='ml-auto flex items-center gap-1'>
            <ThemeToggle />
          </div>
        </header>
        <main className='flex-1'>{children}</main>
      </div>
    </SidebarProvider>
  );
}
