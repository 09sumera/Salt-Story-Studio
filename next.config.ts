import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Optional isolated build output for Windows/OneDrive environments that lock `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
};
export default nextConfig;
