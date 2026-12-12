"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";
import { ComputerIcon, Moon02Icon, Sun01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const modes = [
  { value: "system", label: "Use system theme", icon: ComputerIcon },
  { value: "light", label: "Light theme", icon: Sun01Icon },
  { value: "dark", label: "Dark theme", icon: Moon02Icon },
] as const;

// Keep the server and hydration snapshots identical until storage is available.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function PlatformThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" storageKey="dusker-platform-theme">
      {children}
    </ThemeProvider>
  );
}

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return (
    <ToggleGroup
      aria-label="Color theme"
      size="sm"
      spacing={1}
      className="shrink-0 rounded-full border border-border bg-surface p-0.5 data-[size=sm]:rounded-full"
      value={[mounted ? theme ?? "system" : "system"]}
      onValueChange={([value]) => {
        if (value) setTheme(value);
      }}
    >
      {modes.map(({ value, label, icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          title={label}
          className="aspect-square rounded-full px-0 text-muted-foreground aria-pressed:bg-surface-raised aria-pressed:text-foreground aria-pressed:ring-1 aria-pressed:ring-border-strong dark:aria-pressed:bg-surface-hover"
        >
          <HugeiconsIcon icon={icon} strokeWidth={1.7} aria-hidden="true" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
