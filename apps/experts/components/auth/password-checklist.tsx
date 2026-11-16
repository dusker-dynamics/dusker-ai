"use client";

import { passwordChecks } from "@repo/experts-shared/schemas";

/**
 * Live password requirements, shown under the password input.
 * Items mirror passwordSchema exactly.
 */
export function PasswordChecklist({ password }: { password: string }) {
  const checks = passwordChecks(password);

  return (
    <ul className="flex flex-col gap-1.5" aria-live="polite">
      {checks.map((check) => {
        const state = check.ok
          ? "text-success"
          : password.length === 0
            ? "text-muted-foreground"
            : "text-warning";
        return (
          <li key={check.label} className={`flex items-center gap-1.5 text-[13px] ${state}`}>
            <span aria-hidden="true">{check.ok ? "✓" : "•"}</span>
            {check.label}
          </li>
        );
      })}
    </ul>
  );
}
