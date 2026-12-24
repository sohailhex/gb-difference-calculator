const test = require('node:test');
const assert = require('node:assert');
const { forecast, gbToFree, parseGB, isDate } = require('./forecast.js');
const r = (...x) => x.map(([date, used]) => ({ date, used }));

test('change is new minus old (the original app showed -50.49)', () => {
  assert.strictEqual(forecast(r(['2026-01-01', 100], ['2026-01-11', 150]), 500).change, 50);
});
test('predicts the full date', () => {
  const f = forecast(r(['2026-01-01', 100], ['2026-01-11', 150]), 500);
  assert.strictEqual(f.perDay, 5);
  assert.strictEqual(f.daysLeft, 70);
  assert.strictEqual(f.fullDate, '2026-03-22');
  assert.strictEqual(f.status, 'soon');
});
test('order of entry does not matter', () => {
  assert.strictEqual(forecast(r(['2026-01-11', 150], ['2026-01-01', 100]), 500).perDay, 5);
});
test('a big clean-up does not hide normal growth', () => {
  const f = forecast(r(['2026-01-01', 300], ['2026-01-11', 350], ['2026-01-12', 150], ['2026-01-22', 200]), 500);
  assert.strictEqual(f.perDay, 5);
});
test('one reading, stable drive, full drive', () => {
  assert.strictEqual(forecast(r(['2026-01-01', 10]), 500).status, 'need-more');
  assert.strictEqual(forecast(r(['2026-01-01', 10], ['2026-02-01', 10]), 500).status, 'stable');
  assert.strictEqual(forecast(r(['2026-01-01', 500]), 500).status, 'full');
  assert.strictEqual(forecast([], 500).status, 'empty');
});
test('space to free', () => {
  assert.ok(Math.abs(gbToFree({ perDay: 1, free: 10 }, 6) - 172.64) < 1e-9);
});
test('rejects bad input', () => {
  for (const bad of ['', ' ', 'abc', '-5', '1e3', 'Infinity']) assert.strictEqual(parseGB(bad), null);
  assert.strictEqual(parseGB(' 12.5 '), 12.5);
  assert.ok(isDate('2026-12-24'));
  assert.ok(!isDate('2026-02-30'));
});
