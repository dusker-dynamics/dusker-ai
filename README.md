# Dusker AI

Marketing website for Dusker AI's enterprise agent evaluation, engineering, and
expert-verified data services.

## Workspace

- `apps/web`: production website, blog, datasets, careers, and contact pages.
- `apps/docs`: separate starter documentation app; retained as an independent app.
- `packages/ui`: components consumed by the documentation app.
- `packages/eslint-config` and `packages/typescript-config`: shared tooling.

Use Node.js 24+ and npm 11.20.0. Install from the repository root:

```sh
npm install
npm run dev --workspace=web
```

The website runs at `http://localhost:3000`. Root scripts use Turborepo to run tasks
across workspaces; use workspace commands when working only on the website:

```sh
npm run lint --workspace=web
npm run check-types --workspace=web
npm run build --workspace=web
npm run start --workspace=web
```

## Website configuration

`apps/web/config/site.ts` holds the company name, production URL, description,
contact details, and social profiles. The configured production origin is
`https://dusker.ai`. Set `NEXT_PUBLIC_SITE_URL` in the deployment environment or
`apps/web/.env.local` to override the origin before building:

```dotenv
NEXT_PUBLIC_SITE_URL=https://dusker.ai
```

This origin drives canonical URLs, social URLs, structured data, `robots.txt`, and
`sitemap.xml`. Do not set it to a temporary preview URL for a production build.
Next.js public environment variables participate in Turborepo's inferred build
environment and cache keys.

## Content and SEO

- Blog content: `apps/web/content/*.mdx`; frontmatter is validated in `lib/blog.ts`.
  Draft posts are excluded from listings, static params, sitemap, and public routes.
- Careers: `apps/web/data/careers.json` and `career-descriptions/*.mdx`.
- Navigation: `apps/web/config/navigation.ts`.
- Metadata: `apps/web/lib/seo.ts` provides titles, descriptions, canonical URLs,
  Open Graph, and Twitter cards. Pages supply their own path and copy.
- Structured data: Organization, WebSite, article, and breadcrumb JSON-LD use
  actual site/content fields and escape embedded JSON.
- Blog filter URLs canonicalize to `/blogs`. Redirect-only `/talk-to-us` is not
  included in the sitemap.
- Social cards use `public/og-image.png` as the raster fallback; SVG article
  illustrations remain on-page artwork.

No search-engine verification IDs are configured. Add only tokens issued for the
actual domain when connecting a search-engine webmaster account.

## Brand assets

- `apps/web/branding/og.html`: editable HTML/CSS source for the 1200×630 social card,
  using the bundled fonts and existing Dusker logo.
- `apps/web/public/og-image.png`: generated social image, served without a browser
  or rendering dependency at runtime.
- `apps/web/app/icon.svg`: vector favicon traced from the existing company mark.
- `apps/web/app/favicon.ico`: 16, 32, 48, and 64px variants of the vector icon.
- `apps/web/app/apple-icon.png`: 180px home-screen icon.

To regenerate the social card, serve the web directory from the repository root:

```sh
python3 -m http.server 4318 --bind 127.0.0.1 --directory apps/web
```

Then, in a second terminal with Chromium installed:

```sh
profile=$(mktemp -d)
chromium --headless --disable-gpu --user-data-dir="$profile" \
  --hide-scrollbars --run-all-compositor-stages-before-draw \
  --virtual-time-budget=1500 --window-size=1200,630 \
  --screenshot="$PWD/apps/web/public/og-image.png" \
  http://127.0.0.1:4318/branding/og.html
rm -rf "$profile"
```

The generated image and icons are committed assets; deployment does not require
Chromium or Python.

## Design and maintenance

`design.md` documents the shared neutral palette, typography, responsive layout,
and accessibility conventions. Use semantic tokens in `apps/web/app/globals.css`.

The web workspace no longer carries the unused chart library, orphan demo
components, starter SVGs, or duplicate animation dependency. Live animations use
`motion/react`; the shared UI package remains available to the documentation app.
