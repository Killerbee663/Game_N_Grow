import type { NextConfig } from "next";

// Static export for Cloudflare Pages: `next build` writes plain files to out/.
// trailingSlash emits /about/index.html, which Pages serves at /about/ without a redirect rule.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
