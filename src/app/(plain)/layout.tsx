import { SiteShell } from "@/components/shell/site-shell";

/** Pages on white, with the solid header. */
export default function PlainLayout({ children }: LayoutProps<"/">) {
  return <SiteShell tone="light">{children}</SiteShell>;
}
