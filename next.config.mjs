/** @type {import('next').NextConfig} */
const nextConfig = {
  // On Vercel, vercel.json sends these to the Go function. Locally they go to
  // `yarn dev:api`.
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    const api = process.env.GO_API_URL ?? 'http://localhost:8080';
    return ['/api/feedback/:id', '/api/submit'].map((source) => ({
      source,
      destination: api + source,
    }));
  },
  async headers() {
    return [
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'a.slack-edge.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'discord.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.discordapp.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'ssl.gstatic.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'hebbkx1anhila5yf.public.blob.vercel-storage.com',
        pathname: '**',
      },
    ],
  },
};

export default nextConfig;
