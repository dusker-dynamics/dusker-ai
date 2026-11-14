import type { Metadata } from "next";
import {
  CodeIcon,
  Database01Icon,
  Image01Icon,
  RefreshIcon,
  Robot01Icon,
  ShieldCheckIcon,
  TextFontIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CompanyMomentsCarousel,
  type CompanyMoment,
} from "@/components/company/company-moments-carousel";
import { EnterpriseCapabilities } from "@/components/company/enterprise-capabilities";
import { PartnerBrandsMarquee } from "@/components/company/partner-brands";
import DitherWaveBackground from "@/components/pixel-perfect/dither-wave-background";

export const metadata: Metadata = {
  title: "About",
  description:
    "Dusker AI provides expertly curated data for safe, responsible, and trustworthy AI development.",
};

const expertise = [
  {
    title: "Agentic skills",
    icon: Robot01Icon,
  },
  {
    title: "AI safety",
    icon: ShieldCheckIcon,
  },
  {
    title: "Coding skills",
    icon: CodeIcon,
  },
  {
    title: "Text generation and reasoning skills",
    icon: TextFontIcon,
  },
  {
    title: "Image, video, and audio generation",
    icon: Image01Icon,
  },
];

const dataPrinciples = [
  {
    title: "Data excellence",
    icon: Database01Icon,
  },
  {
    title: "Human + machine expertise",
    icon: UserMultiple02Icon,
  },
  {
    title: "Agile delivery",
    icon: RefreshIcon,
  },
];

// Add future people and event images to this array.
const companyMoments: CompanyMoment[] = [
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image of a team working together around a table",
  },
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image of a collaborative team session",
  },
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image from a company workshop",
  },
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image from a Dusker AI event",
  },
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image of people collaborating at work",
  },
  {
    src: "/about/company-moments-01.webp",
    alt: "Placeholder image of a team meeting",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <header className="border-b border-[#dedede] pb-16 sm:pb-24">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            About Dusker AI
          </p>
          <div className="mt-8 grid gap-8 lg:grid-cols-[0.3fr_1fr] lg:gap-20">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#746f71] lg:pt-3">
              Our mission
            </p>
            <h1 className="max-w-6xl text-balance text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-7xl lg:text-[5.35rem]">
              High-quality data for safe, responsible, and trustworthy AI.
            </h1>
          </div>
        </header>

        <section
          aria-label="Partner brands"
          className="border-b border-[#dedede] py-14 sm:py-16"
        >
          <div className="rounded-xl border border-[#2c2c2c] bg-[#151515] px-6 py-10 sm:px-10">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-white/50">
              Partner brands
            </p>
            <div className="mt-8 flex items-center">
              <PartnerBrandsMarquee />
            </div>
          </div>
        </section>

        <CompanyMomentsCarousel moments={companyMoments} />

        <section className="grid gap-12 border-b border-[#dedede] py-16 sm:py-24 lg:grid-cols-[0.58fr_1fr] lg:gap-24">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
              Our expertise
            </p>
            <h2 className="mt-6 text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl">
              Expert data for better models.
            </h2>
            <p className="mt-7 text-lg leading-8 text-[#686466]">
              We curate data for frontier and specialized models across five
              critical capabilities.
            </p>
          </div>

          <ol className="border-t border-[#dedede]">
            {expertise.map((item, index) => {
              const Icon = item.icon;

              return (
                <li
                  key={item.title}
                  className="grid min-h-24 grid-cols-[auto_1fr_auto] items-center gap-5 border-b border-[#dedede] py-5 sm:min-h-28 sm:gap-7"
                >
                  <span className="font-mono text-[11px] text-[#817b7e]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                    {item.title}
                  </span>
                  <HugeiconsIcon
                    icon={Icon}
                    size={24}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </li>
              );
            })}
          </ol>
        </section>

        <section className="py-16 sm:py-24">
          <DitherWaveBackground
            color="#242124"
            paperColor="#151515"
            density={0.56}
            speed={0.24}
            pixelSize={3.5}
            className="rounded-xl border border-[#2c2c2c]"
          >
            <div className="px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/50">
                Experience
              </p>
              <div className="mt-10 grid items-end gap-10 lg:grid-cols-[0.62fr_1fr] lg:gap-20">
                <div className="flex items-end gap-4">
                  <p className="text-[clamp(7rem,15vw,13rem)] font-medium leading-[0.72] tracking-[-0.08em] text-[#9acbff]">
                    3+
                  </p>
                  <p className="pb-1 font-mono text-xs uppercase tracking-[0.12em] text-white/50 sm:pb-3">
                    Years
                  </p>
                </div>
                <h2 className="max-w-3xl text-balance text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl">
                  Built for demanding AI programs.
                </h2>
              </div>

              <div className="mt-14 grid border-t border-white/18 lg:grid-cols-3">
                {dataPrinciples.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <article
                      key={item.title}
                      className="border-b border-white/18 py-7 last:border-b-0 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-white/42">
                          0{index + 1}
                        </span>
                        <HugeiconsIcon
                          icon={Icon}
                          size={21}
                          strokeWidth={1.5}
                          className="text-white/70"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-7 max-w-sm text-xl font-medium leading-7 tracking-[-0.02em]">
                        {item.title}
                      </h3>
                    </article>
                  );
                })}
              </div>
            </div>
          </DitherWaveBackground>
        </section>

        <section className="border-t border-[#dedede] pt-16 sm:pt-24">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1fr] lg:gap-24">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
                Global reach
              </p>
              <h2 className="mt-6 max-w-2xl text-balance text-4xl font-medium leading-tight tracking-[-0.04em] sm:text-6xl">
                Expert network. Global reach.
              </h2>
            </div>
            <p className="max-w-2xl self-end text-lg leading-8 text-[#686466]">
              Secure, scalable data operations for enterprise AI.
            </p>
          </div>

          <EnterpriseCapabilities />
        </section>
      </div>
    </div>
  );
}
