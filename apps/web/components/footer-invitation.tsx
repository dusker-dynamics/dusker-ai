"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./site-footer.module.css";

// These pages already end with a tailored invitation or the brief itself.
const pagesWithContact = new Set(["/datasets", "/experts", "/company/contact"]);

export function FooterInvitation() {
  const path = usePathname();
  if (pagesWithContact.has(path)) return null;
  return (
    <div className={styles.invitation}>
      <h2>What does your agent<br />need to get right?</h2>
      <Link href="/company/contact" className={styles.action}>
        Talk to our team <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
