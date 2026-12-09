// Run from the student repository root with Node 20+ and the local web app running.
import { readFile, writeFile } from "node:fs/promises";
try {
  const origin = new URL(process.argv[2] || "http://127.0.0.1:3000");
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) ||
    !["http:", "https:"].includes(origin.protocol)
  )
    throw Error(
      "Use the localhost address printed by your Next.js dev server.",
    );
  const fixture = async (p) => JSON.parse(await readFile(p, "utf8"));
  const [mobile, web] = await Promise.all([
    fixture("mobile/schedule.json"),
    fixture("web/schedule.json"),
  ]);
  if (!Array.isArray(web)) throw Error("web/schedule.json must be an array.");
  let missing = "missing-training-set";
  while (web.some((x) => x?.stage === missing || x?.id === missing))
    missing += "-x";
  const request = (path) =>
    fetch(new URL(path, origin.origin), {
      redirect: "manual",
      signal: AbortSignal.timeout(30000),
    });
  const api = async (path) => {
    const r = await request(path);
    return { status: r.status, data: await r.json().catch(() => null) };
  };
  const [all, stage, absent, known, unknown] = await Promise.all([
    api("/api/schedule"),
    api("/api/schedule?stage=" + encodeURIComponent(web[0]?.stage ?? "")),
    api("/api/schedule?stage=" + missing),
    request("/event/" + encodeURIComponent(web[0]?.id ?? missing)),
    request("/event/" + missing),
  ]);
  await writeFile(
    "mayfest-report.json",
    JSON.stringify(
      {
        format: "mayfest-check-1",
        mobile,
        web,
        api: { all, stage, missing: absent },
        detail: { known: known.status, unknown: unknown.status },
      },
      null,
      2,
    ),
  );
  console.log("Ready: choose mayfest-report.json in the course autograder.");
} catch (e) {
  console.error(
    "No report generated. Run from your student repo root with the web app running.",
    e.message,
  );
  process.exitCode = 1;
}
