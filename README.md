# Game_N_Grow

## Hosting on Cloudflare Pages

The site is a static Next.js export (`output: 'export'` and `trailingSlash: true` in `next.config`) served by Cloudflare Pages through its Git integration. The build command is `npx next build` and the output directory is `out`. Cloudflare's "Next.js (Static HTML Export)" preset fills in both.

Set up the project in the Cloudflare dashboard under Workers & Pages:

1. Import this repository and set the production branch to `main`.
2. Under Settings, Build, Branch control, turn off "Enable automatic production branch deployments". Leave the preview branch setting on "All non-Production branches" so every branch push gets a preview URL.
3. Do not attach the live domain until the client accepts the build.

Search engine metadata reads one build variable, `SITE_URL`, the production origin without a path, for example `https://example.com`. Set it under Settings, Variables and Secrets, in the Production environment only, when the live domain is ready. Leave it unset in the Preview environment.

- With `SITE_URL` unset, pages have no canonical URL, no `hreflang` links and no Open Graph URL, the sitemap is empty, and pages carry `noindex`. Preview builds therefore never claim an address. Cloudflare also adds `X-Robots-Tag: noindex` to preview deployments.
- With `SITE_URL` set, canonical and `hreflang` URLs use that origin, with English at `/` and Arabic at `/ar/`, and the sitemap lists both trees.
- The build fails if `SITE_URL` is not a bare `https` origin or ends in `.pages.dev`.

References: [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/), [branch deployment controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/), [preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/), [static Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/).
