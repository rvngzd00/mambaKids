import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
mkdirSync('audit', { recursive: true })
const page = await browser.newPage()
const base = process.env.BASE || 'http://127.0.0.1:4173'
page.setDefaultTimeout(7500)
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto(base)
    const get = (sel) => page.locator(sel)
    await get('.stage.ready').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await get('#prices').evaluate((n) => n.scrollIntoView({ behavior: 'instant' }))
    await get('.modelView.active').waitFor()
    await page.evaluate(() => Promise.all(Array.from(document.images).map((i) => i.decode())))
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    const file = width === 1440 ? 'desktop' : 'mobile'
    await page.screenshot({ path: 'audit/' + file + '.png' })
    await page.screenshot({ path: 'audit/' + file + '-full.png', fullPage: true })
    await get('.langToggle').focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    assert.ok(
      await get('.langMenu button')
        .first()
        .evaluate((n) => n === document.activeElement),
    )
    await page.keyboard.press('Escape')
    assert.ok(await get('.langToggle').evaluate((n) => n === document.activeElement))
    if (width < 800) {
      await get('.toggle').focus()
      await page.keyboard.press('Enter')
      await get('nav a:focus').waitFor()
      await page.keyboard.press('Escape')
    }
    await get('header .btn').focus()
    await page.keyboard.press('Enter')
    await get('dialog').waitFor()
    await page.keyboard.press('Escape')
    await get('header .btn:focus').waitFor()
    console.log('Keyboard checks passed', width)
  }
  const crop = async (name, w) =>
    sharp('audit/' + name + '.png')
      .resize(w)
      .png()
      .toBuffer()
  const [desktop, mobile] = await Promise.all([crop('desktop', 1220), crop('mobile', 352)])
  await sharp({ create: { width: 1700, height: 845, channels: 3, background: '#271850' } })
    .composite([
      { input: desktop, left: 42, top: 41 },
      { input: mobile, left: 1305, top: 41 },
    ])
    .png()
    .toFile('audit/Mamba.png')
} finally {
  await browser.close()
}
