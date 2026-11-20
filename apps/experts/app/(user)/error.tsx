"use client";

import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="page-container">
      <EmptyState
        title="We couldn’t load this page"
        description="Your saved information is safe. Check your connection and try again."
        action={
          <div className="flex flex-wrap justify-center gap-4">
            <Button onClick={reset}>Try again</Button>
            <Link href="/home" className={buttonClass("secondary")}>
              Go to home
            </Link>
          </div>
        }
      />
    </div>
  );
}
