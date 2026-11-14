"use client";

import { useId, useState } from "react";
import { PlusIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type FaqItem = {
  question: string;
  answer: string;
};

type FaqAccordionProps = {
  items: FaqItem[];
};

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const id = useId().replaceAll(":", "");

  return (
    <div className="border-t border-border">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const triggerId = `${id}-faq-trigger-${index}`;
        const panelId = `${id}-faq-panel-${index}`;

        return (
          <div key={item.question} className="border-b border-border">
            <h3>
              <button
                id={triggerId}
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 py-4 text-left text-base font-normal text-foreground transition-colors hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-lg"
              >
                {item.question}
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.22,
                    ease: "easeOut",
                  }}
                  className="shrink-0 text-muted-foreground"
                >
                  <HugeiconsIcon icon={PlusIcon} size={20} aria-hidden="true" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    height: {
                      duration: shouldReduceMotion ? 0 : 0.32,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: {
                      duration: shouldReduceMotion ? 0 : 0.2,
                    },
                  }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-5 pr-10 text-base leading-7 text-muted-foreground">
                    {item.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
