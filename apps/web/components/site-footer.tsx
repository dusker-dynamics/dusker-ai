import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { siteConfig } from "@/config/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.frame}>
        <div className={styles.invitation}>
          <h2>
            What does your agent
            <br />
            need to get right?
          </h2>
          <Link href="/company/contact" className={styles.action}>
            Talk to our team <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className={styles.navigation}>
          <div className={styles.identity}>
            <BrandLogo />
            <a href={siteConfig.contact.emailHref}>
              {siteConfig.contact.email}
            </a>
            <span>{siteConfig.contact.location}</span>
          </div>
          <nav aria-label="Footer navigation" className={styles.groups}>
            <div>
              <h3>Solutions</h3>
              <ul>
                {[
                  ["Agent evaluation", "evaluation"],
                  ["Enterprise agents", "enterprise-agents"],
                  ["Fine-tuning", "fine-tuning"],
                  ["Monitoring", "monitoring"],
                ].map(([label, id]) => (
                  <li key={id}>
                    <Link href={`/solutions#${id}`}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            {siteConfig.footerNavigation.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className={styles.wordmark} aria-hidden="true">
          Dusker AI
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Dusker AI</span>
          <nav aria-label="Social links">
            {siteConfig.socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noreferrer"
              >
                {social.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
          <nav aria-label="Legal">
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms-of-service">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
