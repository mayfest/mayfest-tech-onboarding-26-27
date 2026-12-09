const { test } = require("node:test");
const assert = require("node:assert/strict");
const { filterByStage } = require("../web/lib/schedule.cjs");
const shows = Object.freeze([
  { id: "first", stage: "Lake Stage" },
  { id: "second", stage: "North Tent" },
  { id: "third", stage: "Lake Stage" },
]);
for (const [name, query, expected] of [
  ["no selection shows every set", undefined, ["first", "second", "third"]],
  ["blank selection resets the filter", "  ", ["first", "second", "third"]],
  [
    "a stage returns its sets in published order",
    "Lake Stage",
    ["first", "third"],
  ],
  ["case and surrounding spaces are ignored", "  north TENT  ", ["second"]],
  ["unknown stages never fall back to all sets", "Main", []],
  ["partial stage names do not match", "Lake", []],
])
  test(name, () =>
    assert.deepEqual(
      filterByStage(shows, query).map((s) => s.id),
      expected,
    ),
  );
test("an empty schedule stays empty", () =>
  assert.deepEqual(filterByStage([], "Lake Stage"), []));
