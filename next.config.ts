import { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The site is hosted as static files, from the same folder as before.
  output: 'export',
  distDir: 'build'
};

export default nextConfig;
