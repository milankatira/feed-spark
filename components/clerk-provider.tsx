'use client';

import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { useTheme } from 'next-themes';

export function ClerkThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();

  return (
    <ClerkProvider
      appearance={{
        baseTheme: resolvedTheme === 'dark' ? dark : undefined,
        variables:
          resolvedTheme === 'dark'
            ? {
                colorBackground: '#080c21',
                colorInputBackground: '#10153a',
                borderRadius: '0.75rem',
              }
            : { colorPrimary: '#0a0d29', borderRadius: '0.75rem' },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
