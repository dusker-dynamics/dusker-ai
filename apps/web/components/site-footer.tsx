import { BrandLogo } from "@/components/brand-logo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  GithubIcon,
  Linkedin01Icon,
  Location01Icon,
  Mail01Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { siteConfig } from "@/config/site";

const socialIcons = {
  x: NewTwitterIcon,
  github: GithubIcon,
  linkedin: Linkedin01Icon,
} as const;

export function SiteFooter() {
  return (
    <footer className="py-8 sm:py-12 lg:py-16">
      <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10">
        <div className="min-h-[460px] overflow-hidden rounded-2xl bg-foreground p-7 text-background sm:p-10 lg:p-12">
          <div className="grid min-h-[364px] gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
            <div className="flex flex-col justify-end">
              <BrandLogo inverse />
            </div>

            <div className="flex flex-col justify-between gap-12">
              <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
                {siteConfig.footerNavigation.map((group) => (
                  <div key={group.title}>
                    <h2 className="text-sm font-medium">{group.title}</h2>
                    <ul className="mt-4 space-y-1">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="group inline-flex min-h-11 items-center gap-2 rounded-control text-[13px] text-background/70 underline-offset-4 transition-colors hover:text-background hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
                          >
                            {link.label}
                            <HugeiconsIcon icon={ArrowRight01Icon} size={13} aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>

              <div>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {siteConfig.socialLinks.map((social) => {
                    const SocialIcon = socialIcons[social.id];
                    return (
                      <a
                        key={social.href}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-control text-xs text-background/85 transition-colors hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
                      >
                        <HugeiconsIcon icon={SocialIcon} size={17} aria-hidden="true" />
                        {social.label}
                      </a>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-col gap-1 text-sm text-background/70 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
                  <a
                    href={siteConfig.contact.emailHref}
                    className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control transition-colors hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
                  >
                    <HugeiconsIcon icon={Mail01Icon} size={16} aria-hidden="true" />
                    {siteConfig.contact.email}
                  </a>
                  <span className="inline-flex min-h-11 items-center gap-2">
                    <HugeiconsIcon icon={Location01Icon} size={16} aria-hidden="true" />
                    {siteConfig.contact.location}
                  </span>
                </div>
                <p className="mt-5 text-xs leading-6 text-background/60">
                  © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
                </p>
                <nav aria-label="Legal" className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                  <Link href="/privacy-policy" className="inline-flex min-h-11 items-center rounded-control text-xs text-background/70 underline-offset-4 hover:text-background hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background">
                    Privacy policy
                  </Link>
                  <Link href="/terms-of-service" className="inline-flex min-h-11 items-center rounded-control text-xs text-background/70 underline-offset-4 hover:text-background hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background">
                    Terms of service
                  </Link>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
