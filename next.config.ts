import type { NextConfig } from 'next';

// Base-Path nur nötig, wenn die Seite in einem Unterordner liegt (z.B. <konto>.github.io/<repo>/). Mit eigener Domain leer.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  basePath,
  images: {
    loader: 'custom',
    loaderFile: './lib/imageLoader.ts',
  },
};

export default nextConfig;
