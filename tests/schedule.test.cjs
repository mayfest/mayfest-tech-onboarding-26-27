const {test} = require('node:test');
const assert = require('node:assert/strict');
const shows = require('../mobile/schedule.json');
test('both apps teach from the same schedule', () => assert.deepEqual(shows, require('../web/schedule.json')));
test('each set has a unique route and a valid local start time', () => {
  assert.ok(shows.length); assert.equal(new Set(shows.map(s=>s.id)).size, shows.length);
  for (const s of shows) {assert.match(s.id,/^[a-z0-9-]+$/);assert.ok(s.artist && s.stage);assert.match(s.time,/^([01]\d|2[0-3]):[0-5]\d$/);}
});
