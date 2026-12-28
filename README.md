# WoStore

WoStore is a full-stack, GitHub-powered directory for discovering open-source applications and downloading official release assets.

## Stack

- Next.js 15 App Router + React 19 + TypeScript
- Tailwind CSS
- Server-side GitHub REST API integration (`/api/apps`)
- Static curated catalog in `repos.json`; live metadata, stars, README screenshots and latest release assets are fetched on the server
- Next.js data cache + CDN stale-while-revalidate headers

## Requirements

- Node.js 20.9+
- npm
- A GitHub token is optional, but recommended. Unauthenticated GitHub API requests have a low rate limit.

## Run locally

```bash
git clone https://github.com/ERK191/WoStore.git
cd WoStore
npm install
cp .env.example .env.local
# Add GITHUB_TOKEN to .env.local (optional but recommended)
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | No | Server-only GitHub token. Use least privilege; public repository read access is sufficient. Never prefix this with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used for metadata. |

## API

`GET /api/apps`

Returns `{ apps, updatedAt }`. Each app includes GitHub stars/forks, description, topics, license, README image URLs, latest release tag, release page and supported binary assets (`.apk`, `.exe`, `.msi`, `.dmg`, `.pkg`, `.AppImage`, `.deb`, `.rpm`, `.tar.gz`).

GitHub calls are made only on the server. The route caches responses for 15 minutes. A project with no published GitHub release remains listed, with an empty assets array.

## Add or edit apps

Edit `repos.json`. Each entry has:

```json
{
  "id": "project-id",
  "repo": "owner/repository",
  "name": "Display Name",
  "tagline": "Short description",
  "category": "Productivity",
  "featured": true
}
```

## Deploy

1. Push this repository to GitHub.
2. Import `ERK191/WoStore` into Vercel (or another Next.js host).
3. Add `GITHUB_TOKEN` and `NEXT_PUBLIC_SITE_URL=https://wostore.com` in deployment environment variables.
4. Deploy.

## Connect `wostore.com`

You must own or register `wostore.com` separately; this code does not purchase a domain. In Vercel, open the project **Settings → Domains**, add `wostore.com` (and optionally `www.wostore.com`), then follow the exact DNS records Vercel provides at your domain registrar. Set `NEXT_PUBLIC_SITE_URL` to `https://wostore.com` and redeploy. DNS propagation and TLS certificate provisioning can take time.

## Production checklist

- [ ] Set a GitHub token in the hosting provider's secret environment variables.
- [ ] Confirm the catalog projects and their release assets are appropriate to distribute/link.
- [ ] Register the domain and configure DNS at the host.
- [ ] Add monitoring and analytics only with an appropriate privacy notice.
- [ ] Review upstream licenses and verify downloads before installing.

## Notes and limitations

- WoStore links directly to files hosted by the upstream GitHub project; it does not mirror, repackage, sign, or independently verify binaries.
- GitHub's "latest release" endpoint excludes projects that do not publish GitHub Releases (for example, some projects use other distribution channels).
- README image extraction is best-effort and supports Markdown image links. Some projects store screenshots in HTML, wiki pages, or external sites and will not be detected.
- Platform detection is a convenience based on the browser user agent. Users can choose any listed release asset; not every project publishes every platform.
- This is a strong production-oriented starter, but before a public launch you should add automated tests, security/dependency scanning, error monitoring, and a review process for catalog submissions.

## License

Choose and add a license before publishing if you want others to reuse this code.
