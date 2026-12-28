import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import { getApps } from "@/lib/github";

export const revalidate = 900;
export async function GET() {
  try {
    const apps = await getApps(catalog);
    return NextResponse.json({ apps, updatedAt: new Date().toISOString() }, {
      headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" }
    });
  } catch {
    return NextResponse.json({ error: "Unable to load the app catalog right now." }, { status: 502 });
  }
}
