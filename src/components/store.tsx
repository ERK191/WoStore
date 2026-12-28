"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Star, Download, Github, X, ExternalLink, Sparkles, ShieldCheck } from "lucide-react";
import type { App } from "@/lib/types";

const categories = ["All apps", "Productivity", "Utilities", "Media", "Development", "Design", "Communication", "Photos", "Security"];
const fmt = (n: number) => Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const size = (n: number) => n >= 1e9 ? `${(n/1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n/1e6).toFixed(1)} MB` : `${Math.round(n/1024)} KB`;
function platformGuess() {
  if (typeof navigator === "undefined") return "Other";
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "Android";
  if (/iphone|ipad|mac/.test(ua)) return "macOS";
  if (/win/.test(ua)) return "Windows";
  if (/linux/.test(ua)) return "Linux";
  return "Other";
}
export default function Store() {
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All apps");
  const [selected, setSelected] = useState<App | null>(null);
  const [platform, setPlatform] = useState("Other");
  const [error, setError] = useState("");
  useEffect(() => {
    setPlatform(platformGuess());
    fetch("./apps.json").then(r => { if (!r.ok) throw new Error("Catalog request failed"); return r.json(); })
      .then(data => setApps(data.apps ?? [])).catch(() => setError("The catalog could not be loaded. Please refresh in a moment."))
      .finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(() => apps.filter(a =>
    (category === "All apps" || a.category === category) &&
    `${a.name} ${a.tagline} ${a.repo} ${a.topics.join(" ")}`.toLowerCase().includes(query.toLowerCase())
  ), [apps, category, query]);
  const appCard = (app: App) => (
    <button key={app.id} onClick={() => setSelected(app)} className="group flex w-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
      <div className="flex items-center gap-3">
        <img src={app.avatar} alt="" className="h-12 w-12 rounded-xl bg-slate-100" />
        <div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{app.name}</h3><p className="text-xs text-slate-500">{app.category}</p></div>
        <ExternalLink size={16} className="text-slate-300 group-hover:text-blue-600" />
      </div>
      <p className="mt-4 min-h-10 text-sm leading-5 text-slate-600">{app.tagline}</p>
      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {fmt(app.stars)}</span>
        <span>{app.latestVersion ?? "Releases"}</span>
      </div>
      <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-blue-50 py-2.5 text-sm font-semibold text-blue-700 group-hover:bg-blue-600 group-hover:text-white"><Download size={15} /> View downloads</div>
    </button>
  );
  return <main className="min-h-screen">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <a href="#" className="flex items-center gap-2 text-xl font-black tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white">W</span> WoStore</a>
        <div className="hidden items-center gap-6 text-sm text-slate-500 md:flex"><a href="#catalog" className="hover:text-blue-600">Explore apps</a><a href="https://github.com/ERK191/WoStore" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-blue-600"><Github size={16}/> Open source</a></div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">GitHub-powered</span>
      </div>
    </header>
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-24">
        <div><div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"><Sparkles size={14}/> The open-source app store</div>
          <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight md:text-6xl">Great apps.<br/><span className="text-blue-600">Open source.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">Discover trusted projects and get the latest downloads straight from their official GitHub releases.</p>
          <a href="#catalog" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">Explore the store <Download size={17}/></a>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-soft">
          <div className="mb-5 flex items-center justify-between"><span className="font-bold">Why WoStore?</span><span className="rounded-full bg-white px-3 py-1 text-xs text-slate-500">Built for discovery</span></div>
          {[["Official releases","Downloads link directly to project maintainers."],["Live project stats","See GitHub stars and recent release versions."],["No repackaging","WoStore points to upstream assets."]].map(([title,desc])=><div key={title} className="flex gap-3 border-t border-slate-200 py-4"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-blue-600"><ShieldCheck size={17}/></span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm text-slate-500">{desc}</p></div></div>)}
        </div>
      </div>
    </section>
    <section className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-600">MORE PLACES TO DISCOVER</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">Explore official app stores</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">These links search official catalogs. Google Play and Apple App Store manage installation themselves and do not provide universal direct APK or IPA download links.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "Google Play", detail: "Android apps and games", href: `https://play.google.com/store/search?q=${encodeURIComponent(query || "apps")}&c=apps` },
            { name: "Apple App Store", detail: "iPhone, iPad and Mac apps", href: `https://apps.apple.com/us/search?term=${encodeURIComponent(query || "apps")}` },
            { name: "F-Droid", detail: "Free and open-source Android apps", href: `https://search.f-droid.org/?q=${encodeURIComponent(query || "apps")}` },
            { name: "Microsoft Store", detail: "Windows apps and games", href: `https://apps.microsoft.com/search?query=${encodeURIComponent(query || "apps")}` },
            { name: "Flathub", detail: "Linux desktop applications", href: `https://flathub.org/apps/search?q=${encodeURIComponent(query || "apps")}` },
            { name: "Steam", detail: "PC games and software", href: `https://store.steampowered.com/search/?term=${encodeURIComponent(query || "apps")}` },
            { name: "Snap Store", detail: "Linux apps and tools", href: `https://snapcraft.io/store?q=${encodeURIComponent(query || "apps")}` }
          ].map(store => <a key={store.name} href={store.href} target="_blank" rel="noreferrer" className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-soft">
            <div className="flex items-center justify-between gap-3"><h3 className="font-bold">{store.name}</h3><ExternalLink size={16} className="text-slate-300 group-hover:text-blue-600"/></div>
            <p className="mt-1 text-sm text-slate-500">{store.detail}</p>
            <p className="mt-3 text-xs font-semibold text-blue-700">Search {query.trim() ? `“${query.trim()}”` : "catalog"} ↗</p>
          </a>)}
        </div>
      </div>
    </section>
    <section id="catalog" className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-sm font-semibold text-blue-600">DISCOVER</p><h2 className="mt-2 text-3xl font-black tracking-tight">Explore apps</h2><p className="mt-2 text-slate-500">A curated collection of useful open-source software.</p></div>
        <div className="relative w-full md:max-w-sm"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search apps or projects..." className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></div>
      </div>
      <div className="mb-8 flex flex-wrap gap-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${category===c?"bg-slate-900 text-white":"border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>{c}</button>)}</div>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200"/>)}</div> :
        filtered.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filtered.map(appCard)}</div> :
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center"><p className="font-semibold">No apps found</p><p className="mt-1 text-sm text-slate-500">Try another search or category.</p></div>}
      <p className="mt-8 text-center text-xs text-slate-400">Downloads are hosted by upstream projects. Always review software before installing.</p>
    </section>
    <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 py-8 text-sm text-slate-500 md:flex-row"><span>© {new Date().getFullYear()} WoStore</span><span>Independent directory · Not affiliated with GitHub</span></div></footer>
    {selected && <div role="dialog" aria-modal="true" aria-label={`${selected.name} details`} onClick={()=>setSelected(null)} className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm md:items-center md:p-6">
      <div onClick={e=>e.stopPropagation()} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl md:rounded-3xl md:p-8">
        <div className="flex items-start gap-4"><img src={selected.avatar} alt="" className="h-16 w-16 rounded-2xl bg-slate-100"/><div className="min-w-0 flex-1"><h2 className="text-2xl font-black">{selected.name}</h2><p className="mt-1 text-sm text-slate-500">{selected.repo}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><Star size={13} className="text-amber-500"/> {fmt(selected.stars)} stars</span><span>{selected.license ?? "License not listed"}</span><span>{selected.latestVersion ?? "No release found"}</span></div></div><button onClick={()=>setSelected(null)} aria-label="Close" className="rounded-full p-2 hover:bg-slate-100"><X size={20}/></button></div>
        <p className="mt-6 leading-7 text-slate-600">{selected.description}</p>
        <div className="mt-6 flex flex-wrap gap-2">{selected.topics.slice(0,8).map(t=><span key={t} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{t}</span>)}</div>
        {selected.screenshots.length>0 && <div className="mt-7"><h3 className="mb-3 font-bold">From the project README</h3><div className="grid grid-cols-2 gap-3">{selected.screenshots.slice(0,4).map(url=><a key={url} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`${selected.name} project screenshot`} className="h-32 w-full rounded-xl border border-slate-200 object-cover"/></a>)}</div></div>}
        <div className="mt-8"><div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Latest downloads</h3><span className="text-xs text-slate-500">Detected: {platform}</span></div>
          {selected.assets.length ? <div className="space-y-2">{[...selected.assets].sort((a,b)=>(a.platform===platform?-1:0)-(b.platform===platform?-1:0)).map(asset=><a key={asset.downloadUrl} href={asset.downloadUrl} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><Download size={17}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{asset.name}</span><span className="text-xs text-slate-500">{asset.platform} · {size(asset.size)}</span></span><span className="text-xs font-semibold text-blue-700">Download</span></a>)}</div> : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No direct installer file was published in the latest GitHub release. WoStore will not substitute an unverified mirror; use the official release page below to check publisher-provided options.</p>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><a href={selected.releaseUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700">Official release page (not a direct download) <ExternalLink size={14} className="ml-1 inline"/></a><a href={`https://github.com/${selected.repo}`} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"><Github size={15} className="mr-2 inline"/>Source code</a></div>
      </div>
    </div>}
  </main>;
}
