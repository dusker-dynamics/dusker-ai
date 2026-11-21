"use client";

import { useEffect } from "react";
import localFont from "next/font/local";
import { LiquidPauseAnimation } from "@/components/pixel-perfect/liquid-pause-animation";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff2",
  variable: "--font-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff2",
  variable: "--font-mono",
});

type GlobalErrorProps = {
  error: unknown;
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-white text-[#242124] antialiased">
        <title>Something went wrong · Dusker AI</title>
        <main className="grid min-h-svh place-items-center px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="flex flex-col items-center">
            <h1 className="sr-only">500 — System error</h1>

            <div
              aria-hidden="true"
              className="flex items-center justify-center"
            >
              <span className="font-mono text-[clamp(7rem,13vw,12rem)] font-medium leading-none tracking-[-0.08em] sm:text-[clamp(10rem,16vw,16rem)]">
                5
              </span>
              <div className="-mx-5 size-[clamp(12rem,19vw,18rem)] sm:-mx-12 sm:size-[clamp(18rem,24vw,24rem)]">
                <LiquidPauseAnimation
                  className="scale-[1.28]"
                  primaryColor="#242124"
                  accentColor="#9ACBFF"
                />
              </div>
              <span className="font-mono text-[clamp(7rem,13vw,12rem)] font-medium leading-none tracking-[-0.08em] sm:text-[clamp(10rem,16vw,16rem)]">
                0
              </span>
            </div>

            <button
              type="button"
              onClick={reset}
              className="-mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-md bg-[#242124] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:-mt-5"
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
