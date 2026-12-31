import Link from "next/link";
import { NEW_TAB, type FaqItem } from "@/data/content";

/** The answer, with the words named in `link` as a link. */
export function LinkedText({ answer, link }: Pick<FaqItem, "answer" | "link">) {
  if (!link) return answer;
  const [before, after] = answer.split(link.text);
  return (
    <>
      {before}
      {link.href.startsWith("/") ? (
        <Link href={link.href}>{link.text}</Link>
      ) : (
        <a href={link.href} target="_blank" rel="noopener noreferrer">
          {link.text}
          <span className="visually-hidden"> {NEW_TAB}</span>
        </a>
      )}
      {after}
    </>
  );
}
