import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { HeroAscii } from "@/components/home/hero-ascii";
import { ServiceList } from "@/components/home/service-list";
import { ExploreBento } from "@/components/home/explore-bento";
import { PartnerBrands } from "@/components/company/partner-brands";
import { DatasetShowcase } from "@/components/home/dataset-showcase";
import { EvidenceBand } from "@/components/home/evidence-band";
import catalogStyles from "@/components/datasets/datasets.module.css";
import styles from "@/components/home/home.module.css";

export const metadata = createPageMetadata({ path: "/" });

const containerClass = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10";
const labelClass = "font-mono text-xs leading-5 text-muted-foreground";
const headingClass =
  "text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[36px]";
const actionClass =
  "action-button inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function HomePage() {
  return (
    <div
      className={`${catalogStyles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className={containerClass}>
        <header className="pb-16 pt-20 sm:pb-20 sm:pt-28 lg:pb-24">
          <p className={labelClass}>The evidence layer for enterprise AI</p>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
            <h1 className="max-w-2xl text-balance text-[40px] font-medium leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-[56px]">
              Agents, measured.
              <br />
              Data, verified.
            </h1>
            <div>
              <p className="max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Move beyond the demo. Build reliable AI with expert data,
                rigorous evaluation, and engineering that closes the gaps.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/talk-to-us" className={actionClass}>
                  Build with us{" "}
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </Link>
                <Link href="/datasets/explore" className={textLinkClass}>
                  Explore real tasks{" "}
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
              </div>
            </div>
          </div>
        </header>

        <figure
          className={`${styles.heroVisual} overflow-hidden rounded-panel text-background`}
        >
          <div className="relative h-[240px] overflow-hidden sm:h-[340px] lg:h-[400px]">
            <HeroAscii />
            <div
              className={`${styles.heroNote} pointer-events-none`}
              aria-hidden="true"
            >
              <span>
                <span className={styles.heroDot} />A clearer horizon for AI
              </span>
              <span>DSK / 001</span>
            </div>
          </div>
        </figure>

        <section
          aria-labelledby="partners-heading"
          className="pb-12 pt-8 sm:pb-16 sm:pt-10"
        >
          <div className="grid items-center gap-5 lg:grid-cols-[0.55fr_1.45fr] lg:gap-12">
            <h2 id="partners-heading" className={`${labelClass} max-w-[22ch]`}>
              Working alongside teams shaping AI
            </h2>
            <PartnerBrands />
          </div>
        </section>

        <section
          id="solutions"
          aria-labelledby="services-heading"
          className="scroll-mt-24 border-t border-border py-16 sm:py-24"
        >
          <div className="grid items-start gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <div className="lg:sticky lg:top-28">
              <p className={labelClass}>01 / From evaluation to production</p>
              <h2
                id="services-heading"
                className={`${headingClass} mt-4 max-w-sm`}
              >
                A stronger agent. At every stage.
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-7 text-muted-foreground">
                Start where you are. Connect the full lifecycle when you’re
                ready.
              </p>
              <Link href="/solutions" className={`${textLinkClass} mt-6`}>
                Explore all solutions{" "}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>
            <ServiceList />
          </div>
        </section>

        <EvidenceBand />

        <section aria-labelledby="datasets-heading" className="py-16 sm:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
            <div>
              <p className={labelClass}>03 / Expert-built. Ready to explore.</p>
              <h2 id="datasets-heading" className={`${headingClass} mt-4`}>
                Your next model starts here.
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">
                Expert-built tasks. Open samples. A closer look before you
                build.
              </p>
            </div>
            <Link
              href="/datasets"
              className="group inline-flex min-h-8 items-center gap-2 rounded-control border border-border-strong bg-background px-3 py-1.5 font-mono text-xs font-medium text-primary-ink transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
            >
              Explore more{" "}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={15}
                aria-hidden="true"
              />
            </Link>
          </div>
          <DatasetShowcase />
        </section>

        <section
          aria-labelledby="explore-heading"
          className="border-t border-border py-16 sm:py-24"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <p className={labelClass}>04 / Inside Dusker</p>
            <h2 id="explore-heading" className={`${headingClass} mt-4`}>
              More than a model.
              <br />
              An ecosystem behind it.
            </h2>
          </div>
          <ExploreBento />
        </section>

        <section
          aria-labelledby="contact-heading"
          className="border-t border-border pb-16 pt-16 sm:pt-20"
        >
          <div className="mx-auto max-w-3xl text-center">
            <div>
              <p className={labelClass}>Your next step</p>
              <h2
                id="contact-heading"
                className="mt-5 text-balance text-[36px] font-medium leading-[1.1] tracking-[-0.045em] sm:text-[48px]"
              >
                Bring the hard problem.
                <br />
                We’ll bring a way forward.
              </h2>
              <p className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-muted-foreground">
                Your agent, your data, or your hardest evaluation question.
                Let’s find the right starting point.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <Link href="/talk-to-us" className={actionClass}>
                Talk to our team{" "}
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={16}
                  aria-hidden="true"
                />
              </Link>
              <Link href="/company/about" className={textLinkClass}>
                Get to know Dusker{" "}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
