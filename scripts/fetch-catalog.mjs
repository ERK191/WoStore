import { readFile, mkdir, writeFile } from "node:fs/promises";

const entries = JSON.parse(await readFile(new URL("../repos.json", import.meta.url), "utf8"));
const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function request(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${url}`);
  return response.json();
}
const isDownloadAsset = (name) => {
  const n = name.toLowerCase();
  // Keep actual release packages and portable archives; skip signatures, checksums and source bundles.
  if (/(?:^|[._-])(source|source-code|checksums?|sha256|sha512|md5|signature|sig|asc|sbom|symbols?|debug|pdb)(?:[._-]|$)/i.test(n)) return false;
  return /\.(apk|exe|msi|msix|msixbundle|appx|appxbundle|dmg|pkg|appimage|deb|rpm|flatpak|flatpakref|snap|zip|7z|tar(?:\.(?:gz|xz|bz2|zst))?|tgz|txz|tbz2)$/i.test(n);
};
const platformFor = (name) => {
  const n = name.toLowerCase();
  if (n.endsWith(".apk")) return "Android";
  if (/windows|win32|win64|win-arm|win-arm64/.test(n) || /\.(exe|msi|msix|msixbundle|appx|appxbundle)$/.test(n)) return "Windows";
  if (/macos|mac-os|darwin|osx/.test(n) || /\.(dmg|pkg)$/.test(n)) return "macOS";
  if (/linux/.test(n) || /\.(appimage|deb|rpm|flatpak|flatpakref|snap)$/.test(n)) return "Linux";
  if (/\.(zip|7z|tar(?:\.(?:gz|xz|bz2|zst))?|tgz|txz|tbz2)$/.test(n)) return "Archive";
  return "Other";
};
function extractImages(markdown, owner, repo, branch) {
  const found = [...markdown.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+|[^)\s]+)\)/g)].map(m => m[1]);
  return [...new Set(found.map(url => url.startsWith("http") ? url : `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${url.replace(/^\.\//, "")}`)
    .filter(url => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url) || /user-images\.githubusercontent\.com|github\.com\/.*\/assets\//i.test(url)))].slice(0, 6);
}
const previousCatalog = await readFile(new URL("../public/apps.json", import.meta.url), "utf8")
  .then(raw => JSON.parse(raw).apps ?? [])
  .catch(() => []);
const previousById = new Map(previousCatalog.map(app => [app.id, app]));

async function mapLimit(items, limit, mapper) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await mapper(items[index]);
    }
  }));
  return results;
}

const apps = await mapLimit(entries, 3, async entry => {
  try {
    const [repo, release] = await Promise.all([
      request(`https://api.github.com/repos/${entry.repo}`),
      request(`https://api.github.com/repos/${entry.repo}/releases/latest`).catch(() => null)
    ]);
    const readme = await fetch(`https://raw.githubusercontent.com/${entry.repo}/${repo.default_branch}/README.md`).then(r => r.ok ? r.text() : "").catch(() => "");
    const [owner, name] = entry.repo.split("/");
    const assets = (release?.assets ?? []).filter(a => isDownloadAsset(a.name) && a.browser_download_url).map(a => ({
      name: a.name, size: a.size, downloadUrl: a.browser_download_url, contentType: a.content_type, platform: platformFor(a.name)
    }));
    // A catalog entry is only useful here when it has a real publisher-hosted file.
    // Never replace a missing file with a release page or app-store listing.
    if (assets.length === 0) {
      console.log(`Skipping ${entry.name}: no direct installer files in the latest release.`);
      return null;
    }
    return {
      id: entry.id, name: entry.name, repo: entry.repo, tagline: entry.tagline,
      description: repo.description ?? entry.tagline, category: entry.category,
      stars: repo.stargazers_count, forks: repo.forks_count, updatedAt: repo.updated_at,
      homepage: repo.homepage, avatar: repo.owner.avatar_url,
      screenshots: extractImages(readme, owner, name, repo.default_branch),
      topics: repo.topics ?? [], license: repo.license?.spdx_id ?? null,
      latestVersion: release?.tag_name ?? null,
      releaseUrl: release?.html_url ?? `https://github.com/${entry.repo}/releases`,
      assets, featured: Boolean(entry.featured)
    };
  } catch (error) {
    const cached = previousById.get(entry.id);
    if (cached?.assets?.some(asset => asset.downloadUrl)) {
      console.warn(`Keeping cached direct downloads for ${entry.name} after catalog API error:`, error.message);
      return cached;
    }
    console.error(`Skipping ${entry.repo}:`, error.message);
    return null;
  }
});
await mkdir(new URL("../public/", import.meta.url), { recursive: true });
await writeFile(new URL("../public/apps.json", import.meta.url), JSON.stringify({ apps: apps.filter(Boolean), updatedAt: new Date().toISOString() }, null, 2));
console.log(`Generated catalog with ${apps.filter(Boolean).length}/${entries.length} apps.`);
