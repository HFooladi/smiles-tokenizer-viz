/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // Enable static export for deployment to Vercel/Netlify
  images: {
    unoptimized: true,
  },
  // Disable strict mode to avoid double initialization in development
  reactStrictMode: false,
};

module.exports = nextConfig;
