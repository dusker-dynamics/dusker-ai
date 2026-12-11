"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "@/components/ui/button";

export default function ApplicationDetailError() {
  const path = usePathname();
  return <section role="alert" className="admin-page">
    <h1 className="admin-page-title">Could not load the application</h1>
    <p className="admin-page-description">Reload the record before making a review decision.</p>
    <div className="flex flex-wrap gap-2">
      <a className={buttonClass()} href={path}>Reload application</a>
      <Link className={buttonClass("secondary")} href="/applications">Back to applications</Link>
    </div>
  </section>;
}
