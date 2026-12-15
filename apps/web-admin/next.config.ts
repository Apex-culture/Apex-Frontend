import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@apex/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
