import { SiteShell } from "@/components/shell/site-shell";

/** Pages that open with a dark panel under the glass header. */
export default function HeroLayout({ children }: LayoutProps<"/">) {
  return <SiteShell tone="dark">{children}</SiteShell>;
}
