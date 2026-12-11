import type { NextConfig } from 'next'

// PREVIEW_EXPORT builds a static copy whose asset URLs are rewritten to relative paths
// (scripts/relativize.mjs), so the site can be previewed from any folder or host.
const preview = process.env.PREVIEW_EXPORT === '1'

const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
  ...(preview ? { assetPrefix: 'https://kardi-asset.invalid' } : {}),
}

export default config
