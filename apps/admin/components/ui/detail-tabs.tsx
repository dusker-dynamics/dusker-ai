"use client";

import { Tabs } from "@base-ui/react/tabs";

export function DetailTabs({
  sections,
  label = "Opportunity sections",
}: {
  sections: { value: string; label: string; content: React.ReactNode }[];
  label?: string;
}) {
  return (
    <Tabs.Root
      defaultValue={sections[0]?.value}
      orientation="horizontal"
      className="flex min-w-0 flex-col gap-6"
    >
      <Tabs.List
        className="flex max-w-full gap-2 overflow-x-auto border-b border-border"
        aria-label={label}
      >
        {sections.map((section) => (
          <Tabs.Tab
            key={section.value}
            value={section.value}
            className="min-h-11 shrink-0 border-b-2 border-transparent px-4 text-sm text-muted-foreground hover:text-foreground data-[active]:border-foreground data-[active]:font-medium data-[active]:text-foreground"
          >
            {section.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {sections.map((section) => (
        <Tabs.Panel
          key={section.value}
          value={section.value}
          keepMounted
          className="min-w-0 outline-none data-[hidden]:hidden"
        >
          {section.content}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
