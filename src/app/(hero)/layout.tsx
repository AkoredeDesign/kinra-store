import { SiteShell } from "@/components/shell/site-shell";

/** Pages that open with a bright photo under the light glass header. */
export default function HeroLayout({ children }: LayoutProps<"/">) {
  return <SiteShell tone="glass-light">{children}</SiteShell>;
}
