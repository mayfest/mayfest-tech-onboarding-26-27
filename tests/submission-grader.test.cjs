const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  gradeTests,
  gradeApp,
  originFor,
} = require("../web/lib/submission-grader.cjs");
const base = require("../web/schedule.json");
const points = (rows) => rows.reduce((n, r) => n + r.earned, 0);
const shows = [
  { id: "b", stage: "North Tent" },
  { id: "a", stage: "Lake" },
  { id: "c", stage: "North Tent" },
];
const suite = [
  ["  ", ["b", "a", "c"]],
  [" north TENT ", ["b", "c"]],
  ["Tent", []],
].map(([query, expectedIds]) => ({ shows, query, expectedIds }));
test("a small discriminating suite kills all six defects", () =>
  assert.equal(points(gradeTests(suite)), 6));
test("repetition cannot inflate a score", () =>
  assert.equal(
    points(gradeTests([suite[0], suite[0]])),
    points(gradeTests([suite[0]])),
  ));
test("incorrect oracle, forged scores and malformed input are rejected", () => {
  for (const x of [
    [{ ...suite[0], expectedIds: [] }],
    { earned: 6 },
    [],
    [null],
  ])
    assert.throws(() => gradeTests(x));
});
test("only HTTPS Vercel origins qualify", () => {
  assert.equal(
    originFor("https://training-123.vercel.app/demo"),
    "https://training-123.vercel.app",
  );
  for (const x of [
    "http://localhost",
    "https://example.org",
    "https://user@abc.vercel.app",
    "https://abc.vercel.app:444",
    "https://abc.vercel.app.example.com",
  ])
    assert.throws(() => originFor(x));
});
const complete = [
  ...base,
  { id: "fern", stage: "Lake Stage", artist: "Fern", time: "15:00" },
];
function handler(all, search = true) {
  return async (_, path) => {
    const q = new URL(path, "http://local").searchParams;
    return all.filter(
      (s) =>
        (!q.get("stage") || s.stage === q.get("stage")) &&
        (!search ||
          s.artist
            .toLowerCase()
            .includes((q.get("artist") || "").trim().toLowerCase())),
    );
  };
}
test("reference app passes the published rubric", async () =>
  assert.equal(points(await gradeApp("", handler(complete))), 10));
test("unchanged starter receives zero assignment points", async () =>
  assert.equal(points(await gradeApp("", handler(base, false))), 0));
test("a data-only change receives only fixture credit", async () =>
  assert.equal(points(await gradeApp("", handler(complete, false))), 2));
test("broken baseline is ungradable, not scored as student failure", async () =>
  await assert.rejects(
    gradeApp("", async () => [{ score: 10 }]),
    /baseline/,
  ));
test("a failing endpoint cannot earn points for returning no results", async () => {
  const read = handler(complete);
  const rows = await gradeApp("", (o, p) =>
    p.includes("no-such") ? Promise.reject(Error("HTTP 500")) : read(o, p),
  );
  assert.equal(points(rows), 9);
});
