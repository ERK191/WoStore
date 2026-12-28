# WoStore

A curated open-source app directory. WoStore builds a static website and downloads live project metadata and official release assets from GitHub during each deployment.

## Tech

- Next.js App Router, React, TypeScript and Tailwind CSS
- Static export for GitHub Pages
- Catalog generated at build time from GitHub's REST API
- Downloads link directly to upstream GitHub release assets

## Local development

```bash
npm install
npm run dev
```

For a production build, run `npm run build`. This first generates `public/apps.json` from the catalog and then exports the static site to `out/`.

## Add apps

Edit `repos.json`. The GitHub Actions workflow rebuilds the catalog whenever changes are pushed to `main`.

## GitHub Pages deployment

The workflow at `.github/workflows/pages.yml` builds and deploys WoStore on every push to `main`.

In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The first deployment will then publish the site.

## Custom domain: wostore.com

The repository includes `public/CNAME`, which places the custom domain in the published site. You must own/register `wostore.com` and configure DNS at its registrar.

For the apex domain, configure these A records at the registrar (remove conflicting A records):
- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Optionally configure IPv6 AAAA records:
- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

For `www.wostore.com`, add a CNAME record pointing to `ERK191.github.io`. Then in **Settings → Pages → Custom domain**, enter `wostore.com` and save. Enable **Enforce HTTPS** after GitHub verifies the DNS and provisions its certificate.

DNS changes and certificate issuance can take time. Do not add these records unless you control the domain's DNS.

## Important behavior

Because GitHub Pages is static hosting, the app catalog is refreshed at build/deploy time, not by a live server API request on every visitor page load. Push a change or manually run the Pages workflow to refresh the snapshot. No GitHub token is required for public repos, though the built-in Actions token is supplied to the build for rate-limit headroom.

WoStore links to upstream downloads and does not mirror, repackage, or independently verify binaries.
