const starter = require("../schedule.json");
const ids = (a) => a.map((s) => s.id);
const equal = (a, b) =>
  Array.isArray(a) &&
  Array.isArray(b) &&
  a.length === b.length &&
  a.every((v, i) => v === b[i]);
const check = (title, points, pass, feedback) => ({
  title,
  points,
  earned: pass ? points : 0,
  feedback: pass ? "Passed" : feedback,
});
function originFor(value) {
  const u = new URL(value);
  if (
    u.protocol !== "https:" ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.vercel\.app$/.test(u.hostname) ||
    u.username ||
    u.password ||
    u.port ||
    u.search ||
    u.hash
  )
    throw Error(
      "Use the HTTPS address of your own Vercel preview, without credentials, ports or query parameters.",
    );
  return u.origin;
}
async function readApi(origin, path, signal) {
  const r = await fetch(origin + path, {
    redirect: "manual",
    cache: "no-store",
    signal,
    headers: { Accept: "application/json" },
  });
  if (
    r.status !== 200 ||
    !r.headers.get("content-type")?.includes("application/json")
  )
    throw Error(
      "Expected a public JSON response with status 200; received " +
        r.status +
        ". Check deployment access and /api/schedule.",
    );
  const reader = r.body.getReader();
  let bytes = 0;
  const chunks = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 65536) throw Error("Schedule response exceeds 64 KB.");
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
const valid = (s) =>
  s &&
  typeof s.id === "string" &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id) &&
  typeof s.artist === "string" &&
  s.artist.trim() &&
  typeof s.stage === "string" &&
  s.stage.trim() &&
  typeof s.time === "string" &&
  /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.time);
async function gradeApp(origin, read = readApi) {
  const signal = AbortSignal.timeout(15000),
    path = "/api/schedule";
  const all = await read(origin, path, signal);
  if (
    !Array.isArray(all) ||
    all.length > 150 ||
    !all.every(valid) ||
    new Set(ids(all)).size !== all.length
  )
    throw Error(
      "Cannot grade yet. The baseline must return an array of up to 150 valid sets with unique IDs, artist, stage and 24-hour time.",
    );
  if (
    !starter.every((s) =>
      all.some(
        (x) => x.id === s.id && x.artist === s.artist && x.stage === s.stage,
      ),
    )
  )
    throw Error(
      "Restore the three original artists and stages so the grader has stable acceptance examples.",
    );
  const extra = all.find((x) => !starter.some((s) => s.id === x.id));
  const target = extra || all.find((s) => s.id === "paper");
  const term = target.artist
    .trim()
    .slice(0, Math.max(1, Math.ceil(target.artist.trim().length / 2)))
    .toUpperCase();
  const eligible = all.filter((s) =>
    s.artist.toLowerCase().includes(term.toLowerCase()),
  );
  let missing = "no-such-artist";
  while (all.some((s) => s.artist.toLowerCase().includes(missing)))
    missing += "x";
  const scenarios = [
    ["Partial artist match ignores case", 2, { artist: term }, eligible],
    [
      "Both filters match the same set",
      2,
      { artist: "APER MO", stage: "North Tent" },
      all.filter(
        (s) =>
          s.stage === "North Tent" &&
          s.artist.toLowerCase().includes("aper mo"),
      ),
    ],
    [
      "A conflicting stage excludes the artist",
      2,
      { artist: "Paper Moons", stage: "Lake Stage" },
      all.filter(
        (s) =>
          s.stage === "Lake Stage" &&
          s.artist.toLowerCase().includes("paper moons"),
      ),
    ],
    ["No matching artist returns an empty list", 1, { artist: missing }, []],
    [
      "Whitespace resets search without reordering sets",
      1,
      { artist: "  " },
      all,
    ],
  ];
  const rows = [
    check(
      "A valid fourth set is present",
      2,
      !!extra,
      "Add a new set with its own ID and keep the three original sets.",
    ),
  ];
  for (const [title, points, query, expected] of scenarios) {
    const params = new URLSearchParams(query);
    let pass = false;
    let message;
    try {
      const data = await read(origin, path + "?" + params, signal);
      pass =
        Array.isArray(data) &&
        data.every(valid) &&
        equal(ids(data), ids(expected));
      message =
        "Expected [" + ids(expected).join(", ") + "] from ?" + params + ".";
    } catch (e) {
      if (signal.aborted)
        throw Error(
          "Deployment timed out. Retry after the preview has started.",
        );
      message = "Could not read this API response. " + e.message;
    }
    rows.push(check(title, points, pass, message));
  }
  // Reset alone is already implemented by an endpoint that ignores artist entirely.
  if (!rows.slice(1, 5).some((x) => x.earned)) {
    rows[5].earned = 0;
    rows[5].feedback = "Reset earns credit once artist filtering works.";
  }
  return rows;
}
const reference = (shows, q) =>
  shows.filter(
    (s) => !q.trim() || s.stage.toLowerCase() === q.trim().toLowerCase(),
  );
const faults = [
  ["Ignores the selected stage", (s, q) => s],
  [
    "Treats blank selection as no matches",
    (s, q) => (q.trim() ? reference(s, q) : []),
  ],
  [
    "Case-sensitive match",
    (s, q) => s.filter((x) => !q.trim() || x.stage === q.trim()),
  ],
  [
    "Uses substring matching",
    (s, q) =>
      s.filter(
        (x) =>
          !q.trim() || x.stage.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  ],
  ["Drops later matches", (s, q) => reference(s, q).slice(0, 1)],
  ["Reverses the published order", (s, q) => reference(s, q).slice().reverse()],
];
function gradeTests(cases) {
  if (!Array.isArray(cases) || !cases.length || cases.length > 30)
    throw Error("Submit 1–30 test cases as a JSON array.");
  for (const [i, c] of cases.entries()) {
    if (
      !c ||
      !Array.isArray(c.shows) ||
      c.shows.length > 30 ||
      !c.shows.every(
        (s) =>
          s &&
          typeof s.id === "string" &&
          s.id.length &&
          typeof s.stage === "string" &&
          s.stage.trim(),
      ) ||
      new Set(ids(c.shows)).size !== c.shows.length ||
      typeof c.query !== "string" ||
      !Array.isArray(c.expectedIds) ||
      !c.expectedIds.every((x) => typeof x === "string")
    )
      throw Error(
        "Invalid test case " +
          (i + 1) +
          ". Use unique show IDs, stage names, a query string and expectedIds.",
      );
    const expected = ids(reference(c.shows, c.query));
    if (!equal(expected, c.expectedIds))
      throw Error(
        "Test " +
          (i + 1) +
          " rejects the correct implementation. Expected IDs in published order: " +
          JSON.stringify(expected) +
          ". Fix the expectation before scoring.",
      );
  }
  return faults.map(([title, fn]) =>
    check(
      title,
      1,
      cases.some((c) => !equal(ids(fn(c.shows, c.query)), c.expectedIds)),
      "This defect survived every submitted test. Add a case whose expected IDs distinguish it from the correct result.",
    ),
  );
}
module.exports = { originFor, gradeApp, gradeTests };
