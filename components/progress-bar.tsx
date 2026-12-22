'use client';

import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';

export function ProgressBarWrapper() {
  return (
    <ProgressBar
      height='2px'
      color='#2f6ff5'
      options={{ showSpinner: false }}
      shallowRouting
    />
  );
}
