"use client";
import { useState } from "react";
type Row = { title: string; points: number; earned: number; feedback: string };
export default function Submission() {
  const [kind, setKind] = useState("tests"),
    [url, setUrl] = useState(""),
    [cases, setCases] = useState(
      '[{"shows":[{"id":"a","stage":"Lake"},{"id":"b","stage":"Tent"}],"query":"Lake","expectedIds":["a"]}]',
    ),
    [rows, setRows] = useState<Row[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    setError("");
    setRows([]);
    try {
      const payload =
        kind === "app" ? { kind, url } : { kind, cases: JSON.parse(cases) };
      const response = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      setRows(data.rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to grade.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>Grade an assignment</h2>
      <p>
        The course server runs the rubric against your submission. Uploading a
        self-reported score earns no credit. Results apply only to the selected
        milestone.
      </p>
      <label>
        Assignment{" "}
        <select
          disabled={busy}
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setRows([]);
            setError("");
          }}
        >
          <option value="tests">Test design · 6 points</option>
          <option value="app">
            Schedule and API implementation · 10 points
          </option>
        </select>
      </label>
      {kind === "tests" ? (
        <>
          <h3>Submit your own test cases</h3>
          <p>
            Specify the shows, stage query, and expected IDs. Blank means all
            stages; other queries match a whole stage, ignoring case and outer
            spaces. Preserve published order. Your tests must accept the correct
            implementation. Earn a point for each distinct defect they catch,
            even if several tests catch the same defect.
          </p>
          <label>
            Test cases (JSON)
            <textarea
              rows={7}
              style={{ width: "100%" }}
              disabled={busy}
              value={cases}
              onChange={(e) => {
                setCases(e.target.value);
                setRows([]);
                setError("");
              }}
            />
          </label>
        </>
      ) : (
        <>
          <h3>Submit your running implementation</h3>
          <p>
            Enter your own accessible Vercel preview origin, preferably a
            commit-specific deployment. Submit fictional training data only. The
            grader requests your actual schedule API with independent queries.
            It never needs your GitHub credentials. If preview protection blocks
            the grader, use a separate accessible training deployment.
          </p>
          <label>
            Preview URL{" "}
            <input
              type="url"
              disabled={busy}
              value={url}
              placeholder="https://your-preview.vercel.app"
              onChange={(e) => {
                setUrl(e.target.value);
                setRows([]);
                setError("");
              }}
            />
          </label>
          <p>
            Rubric: new set (2), partial case-insensitive artist search (2),
            combined filters (2), conflicting filters (2), missing artist (1),
            and reset with stable ordering (1). Reset requires working search.
          </p>
        </>
      )}
      <p>
        <button disabled={busy} onClick={submit}>
          {busy ? "Running course tests…" : "Grade submission"}
        </button>
      </p>
      <div aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {rows.length > 0 && (
          <>
            <h3>
              {rows.reduce((a, r) => a + r.earned, 0)} /{" "}
              {rows.reduce((a, r) => a + r.points, 0)} points
            </h3>
            <ul>
              {rows.map((r) => (
                <li key={r.title}>
                  <strong>
                    {r.earned}/{r.points} · {r.title}
                  </strong>
                  <br />
                  {r.feedback}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <p>
        Scores are computed on demand. For review, submit the same preview URL
        or test file in your PR so a reviewer can rerun it. There is no roster
        or stored gradebook.
      </p>
    </section>
  );
}
