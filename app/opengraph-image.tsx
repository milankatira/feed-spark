import { ImageResponse } from 'next/og';

export const alt = 'FeedSpark: collect user feedback inside your product';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The preview shown when someone shares a link to the site. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          color: '#fff',
          background: 'linear-gradient(135deg, #0b1020 45%, #2563eb 140%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width='56' height='56' viewBox='0 0 24 24' fill='#fff'>
            <path d='M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z' />
          </svg>
          <div style={{ fontSize: 44 }}>FeedSpark</div>
        </div>
        <div style={{ fontSize: 92, lineHeight: 1.05, letterSpacing: -3 }}>
          Collect user feedback inside your product
        </div>
        <div style={{ fontSize: 34, color: '#c7d2fe' }}>
          Bug reports, feature requests and ratings in one widget
        </div>
      </div>
    ),
    size
  );
}
