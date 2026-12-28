export type Asset = { name: string; size: number; downloadUrl: string; contentType: string; platform: string; };
export type App = {
  id: string; name: string; repo: string; tagline: string; description: string;
  category: string; stars: number; forks: number; updatedAt: string; homepage: string | null;
  avatar: string; screenshots: string[]; topics: string[]; license: string | null;
  latestVersion: string | null; releaseUrl: string; assets: Asset[]; featured: boolean;
};
export type CatalogEntry = { id: string; repo: string; name: string; tagline: string; category: string; featured?: boolean; };
