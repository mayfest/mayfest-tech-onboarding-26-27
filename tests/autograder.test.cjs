const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { grade } = require("../web/lib/grader.cjs"),
  starter = require("../web/schedule.json");
const web = [
  ...starter,
  { id: "fern", artist: "Fern", stage: "North Tent", time: "17:30" },
];
const res = (data) => ({ status: 200, data });
const report = {
  format: "mayfest-check-1",
  web,
  mobile: web,
  api: {
    all: res(web),
    stage: res(web.filter((s) => s.stage === web[0].stage)),
    missing: res([]),
  },
  detail: { known: 200, unknown: 404 },
};
test("unchanged starter earns three of four", () =>
  assert.equal(grade(starter).filter((x) => x.pass).length, 3));
test("complete report earns ten", () =>
  assert.deepEqual(
    grade(report).map((x) => x.pass),
    Array(10).fill(true),
  ));
test("an unfiltered API fails the stage check", () =>
  assert.equal(
    grade({ ...report, api: { ...report.api, stage: res(web) } })[6].pass,
    false,
  ));
test("bad time and duplicate IDs receive feedback", () => {
  const rows = grade([...starter, { ...starter[0], time: "24:10" }]);
  assert.ok(!rows[1].pass && !rows[2].pass);
});
test("missing evidence earns no service points", () =>
  assert.ok(
    grade({ format: "mayfest-check-1", web })
      .slice(4)
      .every((x) => !x.pass),
  ));
test("unrecognized files are rejected", () =>
  assert.throws(() => grade({ score: 100 })));
