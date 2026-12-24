import test from 'node:test'
import assert from 'node:assert/strict'
import { nextDate, rigaToday, monthGrid, category, rates } from '../src/booking.js'
import { copy } from '../src/content.js'
test('Riga dates follow summer and winter offsets', () => {
  assert.equal(rigaToday(new Date('2026-07-01T21:30Z')), '2026-07-02')
  assert.equal(rigaToday(new Date('2026-12-01T21:30Z')), '2026-12-01')
})
test('booking categories handle year end, Sunday and Friday', () => {
  assert.equal(nextDate('2026-12-31', 0), '2027-01-04')
  assert.equal(nextDate('2026-12-31', 1), '2027-01-01')
  for (const d of ['2027-01-01', '2027-01-02', '2027-01-03'])
    assert.equal(rates[category(d)].price, 170)
  assert.equal(rates[category('2027-01-04')].price, 140)
})
test('Monday-first calendar covers leap years and month boundaries', () => {
  assert.equal(monthGrid('2028-02').at(-1), '2028-02-29')
  assert.equal(monthGrid('2026-02').at(-1), '2026-02-28')
  assert.equal(monthGrid('2026-06')[0], '2026-06-01')
  assert.equal(monthGrid('2026-11')[6], '2026-11-01')
})
test('same translation fields and four room and FAQ entries in each language', () => {
  for (const text of Object.values(copy)) {
    assert.deepEqual(Object.keys(text), Object.keys(copy.lv))
    assert.equal(text.areas.length, 4)
    assert.equal(text.questions.length, 4)
  }
})
