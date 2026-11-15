import type { Metadata } from "next";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";

export const metadata: Metadata = { title: "New opportunity" };

export default function NewOpportunityPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">New opportunity</h1>
        <p className="text-sm text-muted-foreground">
          Created as a draft — attach steps, then publish when ready.
        </p>
      </header>
      <OpportunityForm />
    </div>
  );
}
