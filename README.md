# WoStore

WoStore is a curated directory of open-source apps. It builds a static website and downloads project metadata and official release assets from public GitHub repositories during deployment.

## Stack

- Next.js App Router, React, TypeScript, and Tailwind CSS
- Next.js static export (no server-side API routes)
- Build-time catalog generation into `public/apps.json`
- Static output in `out/`, ready for Cloudflare Pages

## Deploy to Cloudflare Pages

Create a Pages project using **From Git repository** and connect this repository.

Use these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Production branch | `main` |
| Root directory | `/` (repository root; leave default) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node.js version | `20.19.0` (pinned by `.node-version`) |

The build command is intentionally `npm run build`, not just `npx next build`: it first runs `scripts/fetch-catalog.mjs` to generate `public/apps.json`, then runs the Next.js static export.

Cloudflare Pages automatically redeploys when new commits are pushed to the production branch. Once deployed, Cloudflare assigns the project a `*.pages.dev` address. The exact subdomain depends on project-name availability.

## Local development

```bash
npm install
npm run dev
```

Create a production build locally with:

```bash
npm run build
```

The generated static website will be in `out/`.

## Add or edit catalog entries

Edit `repos.json`. Each entry identifies a public GitHub repository and the display details used by WoStore. The build script fetches repository metadata and the latest release, then writes the static catalog to `public/apps.json`.

The catalog is refreshed at deployment time, not on every visitor request. Public repository data is fetched without requiring a personal access token. If GitHub's unauthenticated API rate limit is reached, some catalog entries may be skipped for that build; retrying the deployment later can refresh them.

## Hosting architecture

This project is configured as a **static Next.js site**, not a full-stack server application. It has no runtime API routes or server-side database. The catalog is generated during the build and served as a JSON file alongside the static pages. This architecture is suitable for Cloudflare Pages' Next.js Static HTML Export preset.

If runtime APIs, user accounts, or a database are added later, the project will need a server-capable Cloudflare deployment architecture rather than this static-export configuration.

WoStore links visitors to upstream project pages and release downloads; it does not mirror, repackage, or independently verify binaries.
