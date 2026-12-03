#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence output directory.}"

run_timed() {
  printf '+ '
  printf '%q ' "$@"
  printf '\n'
  /usr/bin/time -p "$@"
}

run_timed mkdir -p "$CAPTURE_DIR"
run_timed node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'

const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
let browser
let exitCode = 0
const infrastructure = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })
const defect = message => Object.assign(new Error(message), { exitCode: 1 })
try {
  let parsed
  try { parsed = new URL(url) } catch { throw defect(`Invalid CAPTURE_URL: ${url}`) }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw defect('CAPTURE_URL must use HTTP or HTTPS.')
  const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
  const require = createRequire(join(runtime, 'package.json'))
  const { chromium } = require('playwright')
  const configPath = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
  const config = JSON.parse(readFileSync(configPath, 'utf8'))
  if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
  try { browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }) }
  catch (error) { throw infrastructure(error) }

  for (const [name, width, height] of [['desktop', 1280, 900], ['mobile', 390, 844]]) {
    let page
    try { page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }) }
    catch (error) { throw infrastructure(error) }
    const pageErrors = []
    const badResponses = []
    page.on('pageerror', error => pageErrors.push(error.message))
    page.on('response', response => {
      try {
        if (new URL(response.url()).origin === parsed.origin && response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`)
      } catch {}
    })
    let response
    try { response = await page.goto(url, { waitUntil: 'load', timeout: 45000 }) }
    catch (error) { await page.close().catch(() => {}); throw infrastructure(error) }
    if (!response) { await page.close(); throw infrastructure(new Error(`No response from ${url}`)) }
    if (response.status() >= 500) { await page.close(); throw infrastructure(new Error(`Preview returned HTTP ${response.status()}`)) }
    if (response.status() >= 400) { await page.close(); throw defect(`Preview returned HTTP ${response.status()} at ${url}`) }

    try {
      await page.waitForFunction(() => {
        const body = document.body
        if (!body || !body.getClientRects().length) return false
        const text = (body.innerText || '').trim()
        const media = [...body.querySelectorAll('canvas,svg,img,video')].some(el => {
          const box = el.getBoundingClientRect()
          return box.width > 0 && box.height > 0
        })
        return text.length > 0 || media
      }, { timeout: 20000 })
      await page.evaluate(() => document.fonts?.ready)
      await page.waitForTimeout(900)
    } catch (error) {
      await page.close().catch(() => {})
      throw defect(`Rendered content did not become visible (${name}): ${error.message}`)
    }
    if (pageErrors.length) {
      await page.close().catch(() => {})
      throw defect(`Browser rendering error (${name}): ${pageErrors.join('; ')}`)
    }
    if (badResponses.length) {
      const serverFailure = badResponses.some(item => /^5\d\d /.test(item))
      await page.close().catch(() => {})
      const error = new Error(`Failed same-origin resources (${name}): ${badResponses.join('; ')}`)
      throw serverFailure ? infrastructure(error) : defect(error.message)
    }
    try { await page.screenshot({ path: join(output, `final-${name}.png`), fullPage: false, animations: 'disabled', timeout: 30000 }) }
    catch (error) {
      await page.close().catch(() => {})
      throw error.name === 'TimeoutError' || !browser.isConnected() ? infrastructure(error) : defect(`Screenshot failed (${name}): ${error.message}`)
    }
    console.log(`Captured ${name} (${width}x${height}) -> ${join(output, `final-${name}.png`)}`)
    await page.close()
  }
} catch (error) {
  console.error(error)
  exitCode = error.exitCode || 1
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) { console.error(error); if (!exitCode) exitCode = 75 }
  }
}
process.exitCode = exitCode
NODE
