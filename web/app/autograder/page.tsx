"use client";
import Submission from "./Submission";
import Link from "next/link";
import { useState } from "react";
import { grade } from "../../lib/grader.cjs";
import starter from "../../schedule.json";
type Row = { group: string; title: string; pass: boolean; hint: string };
export default function Autograder() {
  const [rows, setRows] = useState<Row[]>([]),
    [label, setLabel] = useState(""),
    [error, setError] = useState("");
  function run(value: unknown, name: string) {
    setRows([]);
    setError("");
    setLabel(name);
    try {
      setRows(grade(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cannot read this submission.");
    }
  }
  return (
    <main className="demo">
      <Link href="/instructions/getting-started/design-and-testing">
        ← Course guide
      </Link>
      <h1>Workshop autograder</h1>
      <Submission />
      <details>
        <summary>Optional local diagnostics (unscored)</summary>
        <h2>1. Choose what to check</h2>
        <p>
          <strong>Schedule exercise · 4 checks.</strong> Select your edited{" "}
          <code>web/schedule.json</code>. To see how feedback works, try the
          unchanged starter first.
        </p>
        <button onClick={() => run(starter, "Example · unchanged starter")}>
          Try the starter example
        </button>
        <p>
          <strong>Schedule, API and detail routes · 10 checks.</strong> Start
          the web app in your student repository. Save{" "}
          <a download href="/workshop/check-mayfest.mjs">
            the report script
          </a>{" "}
          in the repository root, then run the command below there. Replace the
          port with the one printed by your dev server.
        </p>
        <pre className="example">
          <code>node check-mayfest.mjs http://127.0.0.1:3000</code>
        </pre>
        <h2>2. Grade your file</h2>
        <label>
          Schedule or report JSON{" "}
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 1024 * 1024)
                  throw Error("Choose a JSON file smaller than 1 MB.");
                run(JSON.parse(await file.text()), file.name);
              } catch (err) {
                setRows([]);
                setLabel("");
                setError(
                  err instanceof SyntaxError
                    ? "Invalid JSON. Check commas, quotes and brackets, then try again."
                    : String(err),
                );
              }
            }}
          />
        </label>
        <div aria-live="polite">
          {error && <p role="alert">{error}</p>}
          {rows.length > 0 && (
            <>
              <h2>
                {rows.filter((r) => r.pass).length} / {rows.length} checks
                passed
              </h2>
              <p>
                {label} · Fix a failing check, then select your updated file.
              </p>
            </>
          )}
        </div>
        {rows.length > 0 && (
          <ol>
            {rows.map((r) => (
              <li key={r.title}>
                <strong>{r.pass ? "Pass" : "Needs work"}</strong> · {r.group} ·{" "}
                {r.title}
                {!r.pass && <p>{r.hint}</p>}
              </li>
            ))}
          </ol>
        )}
      </details>
      <h2>What needs a teammate?</h2>
      <p>
        Use screenshots and a walkthrough for Figma fidelity, accessibility,
        iPhone behavior and code review. This is a practice score from
        student-supplied files, not a verified course grade.
      </p>
    </main>
  );
}
