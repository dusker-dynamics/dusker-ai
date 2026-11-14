import type { Metadata } from "next";
import { Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContactForm } from "@/components/contact/contact-form";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Tell Dusker AI about your evaluation, data, research, or agent engineering project.",
};

export default function ContactPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <header className="grid gap-8 border-b border-[#dedede] pb-14 sm:pb-20 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
              Contact
            </p>
            <h1 className="mt-6 max-w-4xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-7xl lg:text-[5.5rem]">
              Tell us what you&apos;re building.
            </h1>
          </div>
          <p className="max-w-xl text-lg leading-8 text-[#686466]">
            Share the goal, the constraints, and where your AI system needs to
            become more reliable. We&apos;ll start with the details that matter.
          </p>
        </header>

        <div className="grid gap-14 pt-14 sm:pt-20 lg:grid-cols-[0.42fr_1fr] lg:gap-20 xl:gap-28">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-2xl font-medium tracking-[-0.025em]">
              Contact details
            </h2>
            <p className="mt-4 max-w-sm leading-7 text-[#686466]">
              Prefer a direct channel? Reach us by email, and include enough
              context for us to route the conversation.
            </p>
            <div className="mt-8 space-y-4 border-t border-[#e4e4e0] pt-6 text-sm">
              <a
                href={siteConfig.contact.emailHref}
                className="group inline-flex items-center gap-3 text-[#3f3a3c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="grid size-10 place-items-center rounded-full border border-[#dedede]">
                  <HugeiconsIcon
                    icon={Mail01Icon}
                    size={18}
                    aria-hidden="true"
                  />
                </span>
                <span className="underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                  {siteConfig.contact.email}
                </span>
              </a>
              <div className="flex items-center gap-3 text-[#3f3a3c]">
                <span className="grid size-10 place-items-center rounded-full border border-[#dedede]">
                  <HugeiconsIcon
                    icon={Location01Icon}
                    size={18}
                    aria-hidden="true"
                  />
                </span>
                <span>{siteConfig.contact.location}</span>
              </div>
            </div>
          </aside>

          <ContactForm />
        </div>
      </div>
    </div>
  );
}
