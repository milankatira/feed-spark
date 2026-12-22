import localFont from 'next/font/local';

export const satoshi = localFont({
  src: '../public/fonts/Satoshi-Variable.woff2',
  weight: '300 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-satoshi',
});
