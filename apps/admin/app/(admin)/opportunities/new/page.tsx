import type { Metadata } from "next";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { BackLink } from "@/components/ui/back-link";

export const metadata: Metadata = { title: "New opportunity" };

export default function NewOpportunityPage() {
  return (
    <div className="admin-page">
      <BackLink fallback="/opportunities" label="Back to opportunities" />
      <header>
        <h1 className="admin-page-title">New opportunity</h1>
        <p className="admin-page-description">
          Created as a draft — attach steps, then publish when ready.
        </p>
      </header>
      <div className="max-w-4xl rounded-panel border border-border bg-surface-raised p-4 sm:p-6"><OpportunityForm /></div>
    </div>
  );
}
