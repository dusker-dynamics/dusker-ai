import type { Metadata } from "next";
import localFont from "next/font/local";
import { PlatformThemeProvider } from "@repo/ui/theme-select";
import { Toaster } from "@/components/toast/toaster";
import { siteConfig } from "@/config/site";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-svh">
        <PlatformThemeProvider>
          {children}
          <Toaster />
        </PlatformThemeProvider>
      </body>
    </html>
  );
}
