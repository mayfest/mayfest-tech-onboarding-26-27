import Link from "next/link";
import { notFound } from "next/navigation";
import pages from "../../../course.json";
import { examples } from "../../../workshop-examples";
import CardLab from "../../../CardLab";
import Controls from "../../../Controls";
const url = (p: (typeof pages)[number]) =>
  "/instructions/" + p.group + "/" + p.id;
const group = (s: string) =>
  s === "getting-started"
    ? "Getting Started"
    : s === "design-tools"
      ? "Design and developer tools"
      : s === "mobile-workshop"
        ? "Mobile app workshop"
        : "Project Instructions";
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
function Inline({ s }: { s: string }) {
  return (
    <>
      {s.split(/(`[^`]+`|https?:\/\/[^\s]+[^\s.])/g).map((t, i) =>
        t.startsWith("`") ? (
          <code key={i}>{t.slice(1, -1)}</code>
        ) : t.startsWith("https://") ? (
          <a key={i} href={t}>
            {t}
          </a>
        ) : (
          t
        ),
      )}
    </>
  );
}
export default function Page({
  params,
}: {
  params: { group: string; lesson: string };
}) {
  const i = pages.findIndex(
    (p) => p.id === params.lesson && p.group === params.group,
  );
  if (i < 0) notFound();
  const p = pages[i];
  return (
    <>
      <a className="skip" href="#lesson">
        Skip to lesson
      </a>
      <header>
        <Link className="brand" href="/">
          Mayfest Learning App
        </Link>
        <nav>
          <Link href={url(pages[0])}>Instructions</Link>
          <Link
            href={url(
              pages.find((page) => page.group === "project-instructions")!,
            )}
          >
            Project Instructions
          </Link>
          <Link href="/autograder">Autograder</Link>
          <Link href="/demo">Project demo ↗</Link>
        </nav>
        <Controls />
      </header>
      <div className="shell">
        <aside>
          {[
            "getting-started",
            "design-tools",
            "mobile-workshop",
            "project-instructions",
          ].map((g) => (
            <details key={g} open>
              <summary>{group(g)}</summary>
              {pages
                .filter((x) => x.group === g)
                .map((x) => (
                  <Link
                    aria-current={x.id === p.id ? "page" : undefined}
                    key={x.id}
                    href={url(x)}
                  >
                    {x.label}
                  </Link>
                ))}
            </details>
          ))}
        </aside>
        <main id="lesson" tabIndex={-1}>
          <Link className="mobile-grader" href="/autograder">
            Open autograder →
          </Link>
          <div className="crumb">
            {group(p.group)}　›　{p.label}
          </div>
          <h1>{p.title}</h1>
          <p className="lead">{p.desc}</p>
          {p.sections.map(([h, first, ...rest]) => (
            <section id={slug(h)} key={h}>
              <h2>{h}</h2>
              <p>
                <Inline s={first} />
              </p>
              {rest.length > 0 && (
                <ol>
                  {rest.map((t) => (
                    <li key={t}>
                      <Inline s={t} />
                    </li>
                  ))}
                </ol>
              )}
              {p.id === "coding-assistants" &&
                h === "Set up your student copy" && (
                  <p>
                    <a download="AGENTS.md" href="/workshop/AGENTS.md">
                      Download AGENTS.md
                    </a>{" "}
                    ·{" "}
                    <a download="CLAUDE.md" href="/workshop/CLAUDE.md">
                      Download CLAUDE.md
                    </a>
                  </p>
                )}
              {examples[p.id]?.[h] && (
                <pre className="example">
                  <code>{examples[p.id][h]}</code>
                </pre>
              )}
              {p.id === "css" && h === "Read the box model" && <CardLab />}
            </section>
          ))}
          <footer>
            {i > 0 && (
              <Link href={url(pages[i - 1])}>← {pages[i - 1].label}</Link>
            )}
            {pages[i + 1] && (
              <Link href={url(pages[i + 1])}>{pages[i + 1].label} →</Link>
            )}
          </footer>
        </main>
        <aside className="toc">
          <strong>On this page</strong>
          {p.sections.map(([h]) => (
            <a key={h} href={"#" + slug(h)}>
              {h}
            </a>
          ))}
        </aside>
      </div>
    </>
  );
}
