import Link from "next/link";
import iconButton from "@/components/ui/icon-button.module.css";
import { InstagramIcon, TikTokIcon, XIcon, YouTubeIcon } from "@/components/ui/icons";
import { footerColumns, PREFETCH_NAV } from "@/lib/navigation";
import { CONCEPT_NOTICE } from "@/lib/site";
import styles from "./footer.module.css";
import { Newsletter } from "./newsletter";

const socials = [
  { name: "Instagram", href: "https://www.instagram.com/ecomelevatehq", Icon: InstagramIcon },
  { name: "TikTok", href: "https://www.tiktok.com/@ecomelevate_hq", Icon: TikTokIcon },
  { name: "X", href: "https://x.com/ecom_elevate_", Icon: XIcon },
  { name: "YouTube", href: "https://youtube.com/@ecom_elevate", Icon: YouTubeIcon },
];

export function Footer() {
  return (
    <footer className={styles.footer} data-surface="dark">
      <div className={styles.inner}>
        <div className={styles.top}>
          <section className={styles.newsletter} aria-labelledby="newsletter-title">
            <h2 id="newsletter-title" className="title-1">
              Newsletter
            </h2>
            <p className={styles.muted}>A short note when new pieces arrive.</p>
            <Newsletter />
          </section>
          <nav aria-label="Footer" className={styles.columns}>
            {footerColumns.map(({ title, links }) => (
              <div key={title}>
                <h2 className={`label ${styles.muted}`}>{title}</h2>
                <ul className={styles.list}>
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link href={href} prefetch={PREFETCH_NAV} className={styles.link}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className={styles.bottom}>
          <p className={`body-sm ${styles.muted}`}>{CONCEPT_NOTICE}</p>
          <ul className={styles.socials}>
            {socials.map(({ name, href, Icon }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={iconButton.iconButton} aria-label={`Ecom Elevate on ${name} (opens in a new tab)`}>
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.giant} aria-hidden="true">
          <p className="wordmark-giant">KINRA</p>
        </div>
      </div>
    </footer>
  );
}
