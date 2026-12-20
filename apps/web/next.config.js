/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/:path*`,
      },
      {
        source: '/health',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/health`,
      },
      {
        source: '/ws',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/ws`,
      },
    ];
  },
};

module.exports = nextConfig;