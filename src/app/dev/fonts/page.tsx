import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { bodies, headlines, wordmarks, type Candidate, type WordmarkCandidate } from "./candidates";
import styles from "./fonts.module.css";

/* TEMPORARY, development only: the Phase 1 font samples. Delete this folder
   once the owner has picked. */
export const metadata: Metadata = { title: "Font samples" };

const HEADLINE = "Move beautifully.";
const PARAGRAPH =
  "A high-waist legging with a smooth waistband and a close, full-length fit. Cut plainly, with fine seams and no visible branding.";
const TRACKINGS = [0.12, 0.3];
const HEADLINE_GROUPS = [
  { title: "Headlines 1 to 3", group: headlines.slice(0, 3) },
  { title: "Headlines 4 to 6", group: headlines.slice(3, 6) },
  { title: "Headlines 7 to 11 (round 2)", group: headlines.slice(6) },
];

function Hero({ headline }: { headline: Candidate }) {
  return (
    <div className={styles.hero}>
      <p className={styles.headline} style={headline.style} data-sample={headline.id}>
        {HEADLINE}
      </p>
    </div>
  );
}

function ProductCard() {
  return (
    <div className={styles.card}>
      <div className={styles.image} />
      <p>Mira high-waist legging</p>
      <p>$98</p>
      <div className={styles.dots}>
        <span className={styles.dotBlack} />
        <span className={styles.dotIvory} />
      </div>
    </div>
  );
}

function Wordmark({ mark, tracking, size }: { mark: WordmarkCandidate; tracking: number; size: "nav" | "display" | "giant" }) {
  // Four gaps between five letters, plus the space after the last one.
  const style = { ...mark.style, letterSpacing: `${tracking}em`, "--em": mark.em + tracking * 5 } as CSSProperties;
  return (
    <p className={styles[size]} style={style} data-sample={mark.id}>
      KINRA
    </p>
  );
}

function CandidateTitle({ candidate }: { candidate: Candidate }) {
  return (
    <h3 className={styles.title}>
      {candidate.name} <span className={styles.note}>
        {candidate.note}. {candidate.facts}.
      </span>
    </h3>
  );
}

function HeadlineSample({ headline }: { headline: Candidate }) {
  return (
    <article className={styles.sample}>
      <CandidateTitle candidate={headline} />
      <div className={styles.split}>
        <Hero headline={headline} />
        <ProductCard />
      </div>
      <p className={styles.paragraph}>{PARAGRAPH}</p>
    </article>
  );
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function Preview({ searchParams }: Pick<PageProps<"/dev/fonts">, "searchParams">) {
  const query = await searchParams;
  const headline = headlines.find((c) => c.id === first(query.h)) ?? headlines[0]!;
  const mark = wordmarks.find((c) => c.id === first(query.w)) ?? wordmarks[0]!;
  const body = bodies.find((c) => c.id === first(query.b)) ?? bodies[0]!;
  const chosen = { h: headline.id, w: mark.id, b: body.id };
  const groups = [
    { key: "h", label: "Headline", options: headlines },
    { key: "w", label: "Wordmark", options: wordmarks },
    { key: "b", label: "Body", options: bodies },
  ] as const;

  return (
    <div className={styles.preview} style={body.style}>
      {groups.map(({ key, label, options }) => (
        <nav key={key} aria-label={`${label} font`} className={styles.options}>
          <span className={styles.note}>{label}</span>
          {options.map(({ id, name }) => (
            <Link
              key={id}
              href={`/dev/fonts?${new URLSearchParams({ ...chosen, [key]: id })}#preview`}
              aria-current={chosen[key] === id ? "true" : undefined}
              className={styles.option}
            >
              {name}
            </Link>
          ))}
        </nav>
      ))}
      <div className={styles.heroWithNav}>
        <div className={styles.pill}>
          <Wordmark mark={mark} tracking={TRACKINGS[0]!} size="nav" />
          <span className={styles.pillLinks}>
            <span>Shop</span>
            <span>Leggings</span>
            <span>Sets</span>
            <span>About</span>
          </span>
          <span>Bag</span>
        </div>
        <Hero headline={headline} />
      </div>
      <div className={styles.cardRow}>
        <ProductCard />
        <p className={styles.paragraph}>{PARAGRAPH}</p>
      </div>
      <div className={styles.dark}>
        <Wordmark mark={mark} tracking={TRACKINGS[0]!} size="giant" />
      </div>
    </div>
  );
}

export default function FontSamplesPage({ searchParams }: PageProps<"/dev/fonts">) {
  // Before anything reads the request, so the production build prerenders a real 404.
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className={styles.page}>
      <h1 className={styles.pageTitle}>Font samples</h1>

      {HEADLINE_GROUPS.map(({ title, group }, i) => (
        <section key={i} id={`headlines-${i + 1}`} className={styles.section}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {group.map((headline) => (
            <HeadlineSample key={headline.id} headline={headline} />
          ))}
        </section>
      ))}

      <section id="hero-scale" className={styles.section}>
        <h2 className={styles.sectionTitle}>Hero scale</h2>
        <p className={styles.note}>clamp(64px, 9vw, 140px), line height 0.95, letter-spacing -0.01em.</p>
        {headlines.map((headline) => (
          <article key={headline.id} className={styles.sample}>
            <CandidateTitle candidate={headline} />
            <div className={styles.heroScale}>
              <p className={styles.heroScaleText} style={headline.style} data-hero={headline.id}>
                {HEADLINE}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section id="illume" className={styles.section}>
        <h2 className={styles.sectionTitle}>Condensed test and section heading</h2>
        <p className={styles.note}>&ldquo;Illume&rdquo; at 160 px and &ldquo;The essentials&rdquo; at 56 px, both smaller on phones, to fit.</p>
        <div className={styles.tests}>
          {headlines.map((headline) => (
            <article key={headline.id} className={styles.test}>
              <h3 className={styles.title}>{headline.name}</h3>
              <p className={styles.testWord} style={headline.style} data-illume={headline.id}>
                Illume
              </p>
              <p className={styles.testHeading} style={headline.style}>
                The essentials
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="wordmarks" className={styles.section}>
        <h2 className={styles.sectionTitle}>Wordmarks</h2>
        <p className={styles.note}>20 px, 96 px and 20vw. The two large sizes shrink where the word would not fit the panel.</p>
        {wordmarks.map((mark) => (
          <article key={mark.id} className={styles.sample}>
            <CandidateTitle candidate={mark} />
            <div className={styles.marks}>
              {TRACKINGS.flatMap((tracking) =>
                [styles.dark, styles.light].map((surface) => (
                  <div key={`${tracking}${surface}`} className={surface}>
                    <p className={styles.markNote}>{tracking}em</p>
                    <Wordmark mark={mark} tracking={tracking} size="nav" />
                    <Wordmark mark={mark} tracking={tracking} size="display" />
                    <Wordmark mark={mark} tracking={tracking} size="giant" />
                  </div>
                )),
              )}
            </div>
          </article>
        ))}
      </section>

      <section id="bodies" className={styles.section}>
        <h2 className={styles.sectionTitle}>Body</h2>
        <div className={styles.bodies}>
          {bodies.map((body) => (
            <article key={body.id} className={styles.sample}>
              <CandidateTitle candidate={body} />
              <div className={styles.bodySample} style={body.style} data-sample={body.id}>
                <p>{PARAGRAPH}</p>
                <p className={styles.prices}>
                  <span>$98</span>
                  <span>$104</span>
                  <span>$158</span>
                  <span>0123456789</span>
                </p>
                <p className={styles.labels}>
                  <span>New in</span>
                  <span>High waist</span>
                  <span>Size guide</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="preview" className={styles.section}>
        <h2 className={styles.sectionTitle}>Preview</h2>
        <Suspense>
          <Preview searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
