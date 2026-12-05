import type { Metadata } from "next";
import localFont from "next/font/local";
import { RootProvider } from "fumadocs-ui/provider/next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteStructuredData } from "@/components/seo/structured-data";
import { createPageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import { DevelopmentFeedback } from "@/components/development-feedback";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff2",
  variable: "--font-geist",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff2",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  ...createPageMetadata(),
  metadataBase: new URL(getSiteUrl()),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <SiteStructuredData />
        <RootProvider search={{ enabled: false }} theme={{ enabled: false }}>
          <div className="site-shell flex min-h-svh flex-col">
            <SiteHeader />
            <main className="site-main flex-1">{children}</main>
            <SiteFooter />
          </div>
          {process.env.NODE_ENV === "development" && <DevelopmentFeedback />}
        </RootProvider>
      </body>
    </html>
  );
}
