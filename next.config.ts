import type { NextConfig } from "next";

// Static export for Cloudflare Pages: `next build` writes plain files to out/.
// trailingSlash emits /about/index.html, which Pages serves at /about/ without a redirect rule.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  serverExternalPackages: ['esbuild'],
  // A static export has no image optimization server. Images ship as committed, already sized WebP files.
  images: { unoptimized: true },
};

export default nextConfig;
