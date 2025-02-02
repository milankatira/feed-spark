'use client';

import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';

export function ProgressBarWrapper() {
  return (
    <ProgressBar
      height='4px'
      color='rgb(147, 51, 234)'
      options={{ showSpinner: false }}
      shallowRouting
    />
  );
}