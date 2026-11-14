import Image from "next/image";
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
    <footer className="bg-white px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
      <div className="mx-auto w-full max-w-[1480px]">
        <div className="min-h-[460px] overflow-hidden rounded-2xl bg-[#101010] p-7 text-white sm:p-10 lg:p-12">
          <div className="grid min-h-[364px] gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
            <div className="flex flex-col justify-end">
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#101010]"
                aria-label={`${siteConfig.name} home`}
              >
                <Image
                  src="/brand/dusker-logo.png"
                  alt=""
                  width={34}
                  height={34}
                  className="brightness-0 invert"
                />
                <span className="font-wordmark text-xl font-semibold uppercase tracking-[0.12em]">
                  {siteConfig.name}
                </span>
              </Link>
            </div>

            <div className="flex flex-col justify-between gap-16">
              <nav
                aria-label="Footer navigation"
                className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3"
              >
                {siteConfig.footerNavigation.map((group) => (
                  <div key={group.title}>
                    <h2 className="text-sm font-medium text-white">
                      {group.title}
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="group/footer-link inline-flex w-fit items-center gap-2 font-mono text-xs tracking-[0.04em] text-white/48 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none"
                          >
                            <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover/footer-link:after:scale-x-100 group-focus-visible/footer-link:after:scale-x-100 motion-reduce:after:transition-none">
                              {link.label}
                            </span>
                            <HugeiconsIcon
                              icon={ArrowRight01Icon}
                              size={13}
                              aria-hidden="true"
                              className="-translate-x-1 opacity-0 transition-[transform,opacity] duration-200 group-hover/footer-link:translate-x-0 group-hover/footer-link:opacity-100 group-focus-visible/footer-link:translate-x-0 group-focus-visible/footer-link:opacity-100 motion-reduce:transition-none"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>

              <div>
                <div className="flex flex-wrap gap-x-5 gap-y-3">
                  {siteConfig.socialLinks.map((social) => {
                    const SocialIcon = socialIcons[social.id];

                    return (
                      <a
                        key={social.href}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group/social inline-flex items-center gap-2 font-mono text-xs tracking-[0.04em] text-white transition-colors hover:text-white/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#101010]"
                      >
                        <HugeiconsIcon
                          icon={SocialIcon}
                          size={17}
                          aria-hidden="true"
                        />
                        <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover/social:after:scale-x-100 group-focus-visible/social:after:scale-x-100 motion-reduce:after:transition-none">
                          {social.label}
                        </span>
                      </a>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-col gap-3 text-sm text-white/48 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
                  <a
                    href={siteConfig.contact.emailHref}
                    className="inline-flex w-fit items-center gap-2 hover:text-white focus-visible:text-white focus-visible:outline-none"
                  >
                    <HugeiconsIcon
                      icon={Mail01Icon}
                      size={16}
                      aria-hidden="true"
                    />
                    {siteConfig.contact.email}
                  </a>
                  <span className="inline-flex items-center gap-2">
                    <HugeiconsIcon
                      icon={Location01Icon}
                      size={16}
                      aria-hidden="true"
                    />
                    {siteConfig.contact.location}
                  </span>
                </div>

                <p className="mt-5 text-xs text-white/38">
                  © {new Date().getFullYear()} {siteConfig.name}. All rights
                  reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
