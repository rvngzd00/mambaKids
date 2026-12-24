import { chromium, webkit } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
const url = process.env.BASE || 'http://127.0.0.1:4173'
const results = []
mkdirSync('audit', { recursive: true })
async function run(browser, width, lang, mode) {
  const errors = []
  const ctx = await browser.newContext({
    viewport: { width, height: width > 900 ? 900 : 844 },
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
    hasTouch: width < 500,
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(6000)
  if (mode === 'fallback')
    await page.addInitScript(() => {
      const fn = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (n, ...args) {
        return n.startsWith('webgl') ? null : fn.call(this, n, ...args)
      }
    })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const check = async (state) => {
    const violations = (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target[0]).slice(0, 6),
    ])
    if (violations.length) console.log(width, state, violations)
    return violations
  }
  await page.goto(url + '/?lang=' + lang)
  const el = (sel) => page.locator(sel)
  const click = (sel) => el(sel).click()
  await el('.brand').waitFor()
  if (mode === 'webgl' || mode === 'reduce') await el('.stage.ready').waitFor()
  if (mode === 'reduce') assert.equal(await el('#home').getAttribute('class'), 'paused')
  if (mode === 'fallback') assert.equal(await el('canvas').count(), 0)
  const a11y = width === 1440 ? await check('main') : []
  await click('.dino')
  await click('.motion')
  await click('.motion')
  await click('.langToggle')
  const newLang = lang === 'lv' ? 'ru' : lang === 'en' ? 'lv' : 'en'
  await click('.langMenu [lang=' + newLang + ']')
  assert.equal(await el('html').getAttribute('lang'), newLang)
  await click('.langToggle')
  await click('.langMenu [lang=' + lang + ']')
  await page.evaluate(() => document.fonts.ready)
  if (width < 991) await click('.toggle')
  await click('nav a[href="#rooms"]')
  for (let i = 0; i < 4; i++) {
    await click('.tone' + i)
    await el('.areaDetail').waitFor()
    if (i === 3) {
      await click('.detailBody button')
      await el('.booking').waitFor()
    }
    await page.keyboard.press('Escape')
    await el('dialog').waitFor({ state: 'detached' })
  }
  await el('#prices').scrollIntoViewIfNeeded()
  if (mode !== 'fallback') {
    await click('.model button')
    const box = await el('.modelView canvas').boundingBox()
    await page.mouse.move(box.x + 80, box.y + 55)
    await page.mouse.down()
    await page.mouse.move(box.x + 220, box.y + 110, { steps: 5 })
    await page.mouse.up()
  } else await el('.modelView img').waitFor()
  for (const [idx, price] of [
    [1, 140],
    [2, 170],
  ]) {
    await click('article:nth-child(' + idx + ') .btn')
    assert.equal(await el('.quote strong').innerText(), price + ' €')
    await click('.month button:last-child')
    await click('.grid button:not([disabled]):nth-last-child(4)')
    await click('.slots button:last-child')
    await el('.summary input').check()
    const mail = decodeURIComponent(await el('.summary .btn').getAttribute('href'))
    assert.ok(
      mail.startsWith('mailto:rigamamba@gmail.com?subject=') &&
        mail.includes('18:00') &&
        mail.includes(await el('.summary label').innerText()),
    )
    assert.ok(await el('dialog').evaluate((n) => n.scrollWidth <= n.clientWidth))
    if (idx === 1 && width === 1440) {
      a11y.push(...(await check('modal')))
      await page.screenshot({ path: 'audit/calendar.png' })
    }
    await click('.close')
  }
  await click('details:first-of-type summary')
  assert.ok(await el('details:first-of-type p').isVisible())
  assert.equal(await el('.contacts a[href^="tel:"]').getAttribute('href'), 'tel:+37124848004')
  assert.equal(
    await el('.contacts a[href^="mailto:"]').getAttribute('href'),
    'mailto:rigamamba@gmail.com',
  )
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(errors, [])
  const result = { browser: browser.browserType().name(), width, lang, mode, errors, a11y }
  results.push(result)
  console.log('PASS', width, lang, mode)
  await ctx.close()
}
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {},
  )
  try {
    if (engine === chromium) {
      await run(browser, 1440, 'lv', 'webgl')
      await run(browser, 390, 'ru', 'reduce')
      await run(browser, 320, 'en', 'fallback')
    } else await run(browser, 430, 'lv', 'fallback')
  } finally {
    await browser.close()
  }
}
writeFileSync('audit/journeys.json', JSON.stringify(results, null, 2))
assert.deepEqual(
  results.flatMap((r) => r.a11y),
  [],
)
