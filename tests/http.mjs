import { test } from "node:test";
import assert from "node:assert/strict";
const base = process.env.MAYFEST_BASE_URL || "http://127.0.0.1:3000";
const get = (path) => fetch(new URL(path, base));
test("the entry point leads to the course", async () => {
  const r = await get("/");
  assert.equal(r.status, 200);
  assert.equal(
    new URL(r.url).pathname,
    "/instructions/getting-started/prereqs",
  );
});
test("the design lesson is reachable and unknown lessons return 404", async () => {
  assert.equal(
    (await get("/instructions/getting-started/design-and-testing")).status,
    200,
  );
  assert.equal(
    (await get("/instructions/getting-started/unknown")).status,
    404,
  );
});
test("HTTP stage queries return filtered JSON", async () => {
  const r = await get("/api/schedule?stage=North%20Tent");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /application\/json/);
  assert.deepEqual(
    (await r.json()).map((s) => s.id),
    ["paper"],
  );
  assert.deepEqual(await (await get("/api/schedule?stage=Unknown")).json(), []);
});
test("known and missing set URLs have distinct outcomes", async () => {
  assert.equal((await get("/event/lake")).status, 200);
  assert.equal((await get("/event/unknown")).status, 404);
});

test('grading endpoint computes a mutation score without trusting client points', async () => {
  const res = await fetch(new URL('/api/grade', base), {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({kind:'tests',score:6,cases:[{shows:[{id:'a',stage:'Lake'},{id:'b',stage:'Tent'}],query:'Lake',expectedIds:['a']}]})
  });
  assert.equal(res.status,200);
  assert.equal((await res.json()).rows.reduce((n,r)=>n+r.earned,0),1);
});
test('HTTP grading of the actual unchanged demo earns zero implementation points', async () => {
  const {gradeApp}=await import('../web/lib/submission-grader.cjs');
  const rows=await gradeApp(base);
  assert.equal(rows.reduce((n,r)=>n+r.earned,0),0);
});
