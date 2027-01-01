import { NO_INDEX } from '@/config/metadata';

export const metadata = { robots: NO_INDEX };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
