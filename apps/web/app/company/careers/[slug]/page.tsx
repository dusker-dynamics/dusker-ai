import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  Clock01Icon,
  Location01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ApplyDialog } from "@/components/careers/apply-dialog";
import {
  careerPositions,
  getCareerCategory,
  getCareerDescription,
  getCareerPosition,
} from "@/lib/careers";

type CareerPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return careerPositions.map((position) => ({ slug: position.slug }));
}

export async function generateMetadata({
  params,
}: CareerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const position = getCareerPosition(slug);

  if (!position) return {};

  return {
    title: `${position.title} — Careers`,
    description: `Apply for the ${position.title} role at Dusker AI in ${position.location}.`,
  };
}

export default async function CareerPositionPage({ params }: CareerPageProps) {
  const { slug } = await params;
  const position = getCareerPosition(slug);

  if (!position) notFound();

  const category = getCareerCategory(position.categoryId);
  const Description = getCareerDescription(position.mdxFile);

  if (!category || !Description) notFound();

  const postedAt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(position.postedAt));

  return (
    <article className="bg-white text-[#242124]">
      <header className="mx-auto w-full max-w-[1480px] px-5 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-24 lg:px-10">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#686466]">
          <Link href="/company/careers" className="hover:text-[#242124]">
            Careers
          </Link>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={13}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{category.label}</span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#746f71]">
              {position.id}
            </p>
            <h1 className="mt-4 max-w-5xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-7xl lg:text-[5.25rem]">
              {position.title}
            </h1>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#625d60]">
              <span className="inline-flex items-center gap-2">
                <HugeiconsIcon
                  icon={Briefcase01Icon}
                  size={17}
                  aria-hidden="true"
                />
                {position.department}
              </span>
              <span className="inline-flex items-center gap-2">
                <HugeiconsIcon
                  icon={Location01Icon}
                  size={17}
                  aria-hidden="true"
                />
                {position.location}
              </span>
              <span className="inline-flex items-center gap-2">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  size={17}
                  aria-hidden="true"
                />
                {position.employmentType}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#817b7e]">
                Posted {postedAt}
              </span>
            </div>
          </div>
          <ApplyDialog
            positionTitle={position.title}
            positionId={position.id}
            email={position.applyEmail}
          />
        </div>
      </header>

      <div className="border-t border-[#dedede]">
        <div className="mx-auto grid w-full max-w-[1480px] gap-14 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,52rem)_18rem] lg:justify-between lg:gap-16 lg:px-10">
          <div className="prose max-w-none prose-headings:tracking-[-0.025em] prose-p:text-[#514c4f] prose-li:text-[#514c4f]">
            <Description />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-xl border border-[#e2e2dc] bg-[#fbfbf8] p-6">
              <h2 className="text-xl font-medium tracking-[-0.02em]">
                Role overview
              </h2>
              <dl className="mt-5 divide-y divide-[#e4e4e0] text-sm">
                <div className="py-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#817b7e]">
                    Workplace
                  </dt>
                  <dd className="mt-1.5">{position.workplaceType}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#817b7e]">
                    Experience
                  </dt>
                  <dd className="mt-1.5">{position.experience}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#817b7e]">
                    Team
                  </dt>
                  <dd className="mt-1.5 inline-flex items-center gap-2">
                    <HugeiconsIcon
                      icon={UserMultiple02Icon}
                      size={16}
                      aria-hidden="true"
                    />
                    {position.department}
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#817b7e]">
                    Employment
                  </dt>
                  <dd className="mt-1.5">{position.employmentType}</dd>
                </div>
              </dl>

              <div className="mt-6">
                <ApplyDialog
                  positionTitle={position.title}
                  positionId={position.id}
                  email={position.applyEmail}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="border-t border-[#dedede]">
        <div className="mx-auto w-full max-w-[1480px] px-5 py-10 sm:px-8 lg:px-10">
          <Link
            href="/company/careers"
            className="group inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#686466] hover:text-[#242124]"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={15}
              className="transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
            Back to all roles
          </Link>
        </div>
      </div>
    </article>
  );
}
