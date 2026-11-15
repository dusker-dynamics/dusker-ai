import type { Metadata } from "next";
import Link from "next/link";
import { LiquidPauseAnimation } from "@/components/pixel-perfect/liquid-pause-animation";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested page could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="grid min-h-[64svh] place-items-center bg-white px-5 py-16 text-[#242124] sm:px-8 sm:py-20 lg:px-10">
      <div className="flex flex-col items-center">
        <h1 className="sr-only">404 — Page not found</h1>

        <div aria-hidden="true" className="flex items-center justify-center">
          <span className="font-mono text-[clamp(7rem,13vw,12rem)] font-medium leading-none tracking-[-0.08em] sm:text-[clamp(10rem,16vw,16rem)]">
            4
          </span>
          <div className="-mx-5 size-[clamp(12rem,19vw,18rem)] sm:-mx-12 sm:size-[clamp(18rem,24vw,24rem)]">
            <LiquidPauseAnimation
              className="scale-[1.28]"
              primaryColor="#242124"
              accentColor="#9ACBFF"
            />
          </div>
          <span className="font-mono text-[clamp(7rem,13vw,12rem)] font-medium leading-none tracking-[-0.08em] sm:text-[clamp(10rem,16vw,16rem)]">
            4
          </span>
        </div>

        <Link
          href="/"
          className="-mt-2 inline-flex min-h-11 items-center rounded-md bg-[#242124] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:-mt-5"
        >
          Go home
        </Link>
      </div>
    </section>
  );
}
