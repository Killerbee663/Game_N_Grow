# Game_N_Grow

## Continuous integration

GitHub Actions runs `.github/workflows/ci.yml` on every pull request and on pushes to `main`. On Node 22 it runs `npm ci`, then `npm run typecheck`, `npm run lint` (ESLint and the copy check), `npm test` and `npm run build`. The build runs without `SITE_URL`, so it produces `noindex` pages. CI deploys nothing.

## Hosting on Cloudflare Pages

The site is a static Next.js export (`output: 'export'` and `trailingSlash: true` in `next.config`) served by Cloudflare Pages through its Git integration. The build command is `npm run build` and the output directory is `out`. Cloudflare's "Next.js (Static HTML Export)" preset fills in both.

Set up the project in the Cloudflare dashboard under Workers & Pages:

1. Import this repository and set the production branch to `main`.
2. Under Settings, Build, Branch control, turn off "Enable automatic production branch deployments". Leave the preview branch setting on "All non-Production branches" so every non-production branch push gets a preview URL.
3. Leave the live domain detached until the client accepts the build. Cloudflare may publish once while the repository is first connected, before step 2 can be applied, and that deployment is harmless only while no live domain points at it.

After the client accepts the build, with automatic production deployments still off, publish the accepted `out/` directory to the production branch with Wrangler. Cloudflare's Git integration page says that once automatic deployments are disabled, you can use Wrangler to deploy directly to the project without triggering a build from Git. Run `npm run build` with `SITE_URL` set to the production origin, then `npx wrangler pages deploy out --project-name <project> --branch main`. Attach the live domain only after that deployment is checked.

Search engine metadata reads one build variable, `SITE_URL`, the production origin without a path, for example `https://example.com`. Set it under Settings, Variables and Secrets, in the Production environment only, when the live domain is ready. Leave it unset in the Preview environment.

- With `SITE_URL` unset, pages have no canonical URL, no `hreflang` links and no Open Graph URL, the sitemap is empty, and pages carry `noindex`. Preview builds therefore never claim an address. Cloudflare also adds `X-Robots-Tag: noindex` to preview deployments.
- With `SITE_URL` set, canonical and `hreflang` URLs use that origin, with English at `/` and Arabic at `/ar/`, and the sitemap lists both trees.
- The build fails, with a fixed message that does not repeat the value, if `SITE_URL` is not a bare `https` origin, contains credentials, a path, a query or a fragment, or is `pages.dev` or one of its subdomains.

References: [Git integration, including disabling automatic deployments and deploying with Wrangler](https://developers.cloudflare.com/pages/configuration/git-integration/), [Wrangler Pages commands](https://developers.cloudflare.com/workers/wrangler/commands/#pages), [branch deployment controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/), [preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/), [static Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/).
