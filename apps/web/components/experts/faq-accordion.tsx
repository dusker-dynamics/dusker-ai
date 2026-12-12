import { MinusSignIcon, PlusIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export type FaqItem = { question: string; answer: string };

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-t border-border">
      {items.map(({ question, answer }) => (
        <details key={question} name="expert-questions" className="group border-b border-border">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium transition-colors hover:text-primary-ink focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            {question}
            <HugeiconsIcon icon={PlusIcon} size={18} aria-hidden="true" className="shrink-0 group-open:hidden" />
            <HugeiconsIcon icon={MinusSignIcon} size={18} aria-hidden="true" className="hidden shrink-0 group-open:block" />
          </summary>
          <p className="max-w-prose pb-5 text-base leading-7 text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  );
}
