import type { Asset, CatalogEntry, App } from "./types";

const API = "https://api.github.com";
const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
};
async function gh<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, { headers, next: { revalidate: 900 } });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}
type Repo = {
  full_name: string; description: string | null; stargazers_count: number; forks_count: number;
  updated_at: string; homepage: string | null; html_url: string; owner: { avatar_url: string };
  topics?: string[]; license?: { spdx_id: string } | null; default_branch: string;
};
type ReleaseAsset = { name: string; size: number; browser_download_url: string; content_type: string };
type Release = { tag_name: string; html_url: string; assets: ReleaseAsset[] };
const platformFor = (name: string) => {
  const n = name.toLowerCase();
  if (n.endsWith(".apk")) return "Android";
  if (n.endsWith(".exe") || n.endsWith(".msi")) return "Windows";
  if (n.endsWith(".dmg") || n.endsWith(".pkg")) return "macOS";
  if (n.endsWith(".appimage") || n.endsWith(".deb") || n.endsWith(".rpm") || n.endsWith(".tar.gz")) return "Linux";
  return "Other";
};
function extractImages(markdown: string, owner: string, repo: string, branch: string): string[] {
  const found = [...markdown.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+|[^)\s]+)\)/g)].map(m => m[1]);
  const normalized = found.map(url => {
    if (url.startsWith("http")) return url;
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${url.replace(/^\.\//, "")}`;
  }).filter(url => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url) || /user-images\.githubusercontent\.com|github\.com\/.*\/assets\//i.test(url));
  return [...new Set(normalized)].slice(0, 6);
}
export async function getApp(entry: CatalogEntry): Promise<App> {
  const [repo, release] = await Promise.all([
    gh<Repo>(`/repos/${entry.repo}`),
    gh<Release>(`/repos/${entry.repo}/releases/latest`).catch(() => null)
  ]);
  const readme = await fetch(`https://raw.githubusercontent.com/${entry.repo}/${repo.default_branch}/README.md`, { next: { revalidate: 3600 } }).then(r => r.ok ? r.text() : "").catch(() => "");
  const [owner, name] = entry.repo.split("/");
  const assets: Asset[] = (release?.assets ?? []).filter(a => platformFor(a.name) !== "Other").map(a => ({
    name: a.name, size: a.size, downloadUrl: a.browser_download_url, contentType: a.content_type, platform: platformFor(a.name)
  }));
  return {
    id: entry.id, name: entry.name, repo: entry.repo, tagline: entry.tagline,
    description: repo.description ?? entry.tagline, category: entry.category,
    stars: repo.stargazers_count, forks: repo.forks_count, updatedAt: repo.updated_at,
    homepage: repo.homepage, avatar: repo.owner.avatar_url, screenshots: extractImages(readme, owner, name, repo.default_branch),
    topics: repo.topics ?? [], license: repo.license?.spdx_id ?? null,
    latestVersion: release?.tag_name ?? null, releaseUrl: release?.html_url ?? `https://github.com/${entry.repo}/releases`,
    assets, featured: Boolean(entry.featured)
  };
}
export async function getApps(entries: CatalogEntry[]) {
  return Promise.all(entries.map(async entry => {
    try { return await getApp(entry); }
    catch (error) {
      console.error(`WoStore: unable to load ${entry.repo}`, error);
      return null;
    }
  })).then(items => items.filter((item): item is App => item !== null));
}
