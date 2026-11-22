import type { NextConfig } from 'next';

const isPreview = process.env.PREVIEW_EXPORT === '1';

const config: NextConfig = {
  // PREVIEW_EXPORT=1 builds a static copy (no API) for sharing a visual preview.
  ...(isPreview ? { output: 'export', images: { unoptimized: true }, trailingSlash: true } : {}),
  images: { formats: ['image/avif', 'image/webp'], ...(isPreview ? { unoptimized: true } : {}) },
};

export default config;
