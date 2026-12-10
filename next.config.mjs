/** @type {import('next').NextConfig} */
const API_URL = process.env.API_URL ?? 'http://localhost:4000';

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Di development, /api dan /media diteruskan ke NestJS sehingga cookie sesi tetap same-origin.
  // Di production, Nginx meneruskan /api dan /media langsung ke NestJS (lihat docs/DEPLOYMENT.md).
  // PENTING: tujuan rewrite dibaca saat `next build`, bukan saat `next start`. Bila API_URL berubah,
  // jalankan build ulang; mengganti env saat start saja tidak berpengaruh untuk /api dari browser.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_URL}/api/:path*` },
      { source: '/media/:path*', destination: `${API_URL}/media/:path*` },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;
