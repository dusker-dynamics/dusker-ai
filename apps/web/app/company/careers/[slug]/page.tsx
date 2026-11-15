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
import { BreadcrumbStructuredData } from "@/components/seo/structured-data";
import { createPageMetadata } from "@/lib/seo";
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

  if (!position) notFound();

  return createPageMetadata({
    path: `/company/careers/${position.slug}`,
    title: `${position.title} — Careers`,
    description: `Apply for the ${position.title} role at Dusker AI in ${position.location}.`,
  });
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
    <article className="bg-background text-foreground">
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "Careers", path: "/company/careers" },
          {
            name: position.title,
            path: `/company/careers/${position.slug}`,
          },
        ]}
      />
      <header className="mx-auto w-full max-w-[1200px] px-5 pb-10 pt-12 sm:px-8 sm:pb-14 sm:pt-16 lg:px-10">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          <Link href="/company/careers" className="inline-flex min-h-11 items-center rounded-sm hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink">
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

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
              {position.id}
            </p>
            <h1 className="mt-4 max-w-3xl text-balance text-[44px] font-medium leading-[1.1] tracking-[-0.04em] sm:text-[52px]">
              {position.title}
            </h1>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm leading-6 text-muted-foreground">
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
              <span className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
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

      <div className="border-t border-border">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,45rem)_18rem] lg:justify-between lg:gap-12 lg:px-10">
          <div className="prose w-full max-w-[45rem] text-base leading-7 prose-headings:font-medium prose-headings:tracking-[-0.025em] prose-headings:text-foreground prose-h2:text-[30px] prose-h3:text-[22px] prose-p:text-muted-foreground prose-a:text-primary-ink prose-strong:text-foreground prose-li:text-muted-foreground">
            <Description />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg border border-border bg-surface-raised p-6">
              <h2 className="text-xl font-medium tracking-[-0.02em]">
                Role overview
              </h2>
              <dl className="mt-5 divide-y divide-border text-sm leading-6">
                <div className="py-4">
                  <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Workplace
                  </dt>
                  <dd className="mt-1.5">{position.workplaceType}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Experience
                  </dt>
                  <dd className="mt-1.5">{position.experience}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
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
                  <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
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

      <div className="border-t border-border">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-6 sm:px-8 lg:px-10">
          <Link
            href="/company/careers"
            className="inline-flex min-h-12 items-center gap-2 rounded-sm font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={15}
              aria-hidden="true"
            />
            Back to all roles
          </Link>
        </div>
      </div>
    </article>
  );
}
