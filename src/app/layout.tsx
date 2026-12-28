import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "WoStore — Open-source apps, one place",
  description: "Discover and download open-source apps directly from their official GitHub releases.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://wostore.com")
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
