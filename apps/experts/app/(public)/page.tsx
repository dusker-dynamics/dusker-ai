import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const profile = await getCurrentProfile();
  if (profile) redirect("/home");

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 px-5 py-20 text-center sm:px-8">
      <p className="font-wordmark text-wordmark tracking-wordmark">Dusker</p>
      <h1 className="max-w-2xl text-4xl font-medium tracking-[-0.03em] sm:text-5xl">
        One reusable profile. Apply once, work anywhere.
      </h1>
      <p className="max-w-xl text-muted-foreground">
        Dusker Experts connects India's best independent engineers, designers, and researchers
        with project-based and one-time work. Build your profile once — every application reuses
        it, so you can go from discovery to submitted in minutes.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/signup" className={buttonClass("primary", "lg")}>
          Create your profile
        </Link>
        <Link href="/explore" className={buttonClass("secondary", "lg")}>
          Browse opportunities
        </Link>
      </div>

      <ul className="mt-6 grid max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
        {[
          {
            title: "Reusable profile",
            body: "Resume, work history, availability, work authorization — saved once, reused everywhere.",
          },
          {
            title: "1-click apply",
            body: "Steps you've completed before carry over, so repeat applications take a single click.",
          },
          {
            title: "India-first",
            body: "+91 phone verification, INR or USD pay, remote and on-site projects.",
          },
        ].map((item) => (
          <li key={item.title} className="rounded-panel border border-border bg-surface-raised px-4 py-4">
            <p className="text-sm font-medium">{item.title}</p>
            <p className="mt-1 text-[13px] text-muted-foreground">{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
