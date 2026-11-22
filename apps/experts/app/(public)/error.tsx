"use client";

import { Button } from "@/components/ui/button";

export default function PublicError({ reset }: { reset: () => void }) {
  return <div className="page-container py-16"><h1 className="page-heading">We couldn’t load this page</h1><p className="text-sm leading-6 text-muted-foreground">Please try again. Your search or the opportunity may still be available.</p><Button onClick={reset} className="self-start">Try again</Button></div>;
}
