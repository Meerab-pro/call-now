const test = require('node:test'), assert = require('node:assert'), V = require('../js/fever.js');
const at = (temp, o = {}) => V.verdict({ temp, daysSince: 9, ...o });
test('38.3 or more is always an emergency', () => { for (const t of [38.3, 38.9, 40, 41.5]) assert.equal(at(t).level, 'now', t); });
test('38.0 to 38.2 tells you to call, with or without the hour', () => { for (const t of [38.0, 38.1, 38.2]) { assert.equal(at(t).level, 'now', t); assert.equal(at(t, { held: true }).level, 'now', t); } });
test('37.5 to 37.9 is watch, never sleep on it', () => { for (const t of [37.5, 37.7, 37.9]) { const v = at(t); assert.equal(v.level, 'watch', t); assert(/again/.test(v.title)); } });
test('feeling unwell with no fever still says call', () => { assert.equal(at(36.8, { unwell: true }).level, 'call'); assert.equal(at(36.8).level, 'ok'); });
test('it never says someone is fine or safe', () => { for (const t of [35, 36.5, 37.4, 37.9, 38.1, 39]) { const v = at(t); assert(!/fine|safe|nothing to worry/i.test(v.title + v.why), t); } });
test('a silly reading asks you to measure again', () => { for (const t of [0, 12, 50, NaN]) assert.equal(at(t).level, 'ask', t); });
test('days 7 to 12 are the low days', () => { assert.equal(V.phase(3), 'early'); assert.equal(V.phase(7), 'low'); assert.equal(V.phase(12), 'low'); assert.equal(V.phase(20), 'later'); });
test('every emergency step warns about paracetamol and the 24 hour number', () => { const s = V.steps('now').map(x => x.text).join(' '); assert(/paracetamol/i.test(s) && /24 hour/.test(s) && /emergency department/.test(s)); });
test('the watch steps also warn about hiding the fever', () => assert(/hide the fever/.test(V.steps('watch').map(x => x.text).join(' '))));
test('every step says where it came from', () => { for (const L of ['ok', 'watch', 'now']) for (const s of V.steps(L)) assert(s.from && s.from.length > 3, L); });
test('fahrenheit and celsius agree', () => { assert(Math.abs(V.C(100.4) - 38.0) < .05); assert(Math.abs(V.C(101) - 38.3) < .06); assert(Math.abs(V.F(38) - 100.4) < .05); });
test('only calling the hospital is the good choice', () => { assert.equal(V.CHOICES.call.good, true); assert.equal(V.CHOICES.sleep.good, false); assert.equal(V.CHOICES.pill.good, false); });

test('a number typed in the wrong scale is spotted, not thrown away', () => {
  const a = V.readTemp(37.6, 'f'); assert(a.fixed && Math.abs(a.temp - 37.6) < .01 && a.used === 'c');
  const b = V.readTemp(101.2, 'c'); assert(b.fixed && Math.abs(b.temp - 38.44) < .05 && b.used === 'f');
  const c = V.readTemp(38.4, 'c'); assert(!c.fixed && Math.abs(c.temp - 38.4) < .01);
  const d = V.readTemp(100.4, 'f'); assert(!d.fixed && Math.abs(d.temp - 38) < .05);
  assert.equal(V.verdict({ temp: V.readTemp(38.4, 'f').temp, daysSince: 9 }).level, 'now');
});
