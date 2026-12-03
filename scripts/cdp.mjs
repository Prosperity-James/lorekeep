// Minimal Chrome DevTools Protocol driver for headless Edge / Chrome.
// No dependencies: Node 22+ (global fetch + WebSocket). Used by scripts/e2e-accounts.mjs.

import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

export { sleep }

const EDGE = process.env.BROWSER ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

export async function launch({ port = 9333, profile, width = 1600, height = 800 } = {}) {
  mkdirSync(profile, { recursive: true })
  const proc = spawn(
    EDGE,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  let list
  for (let i = 0; i < 60; i++) {
    try {
      list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      if (list.some((t) => t.type === 'page')) break
    } catch {
      /* not up yet */
    }
    await sleep(250)
  }
  const page = list.find((t) => t.type === 'page')
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((res, rej) => {
    ws.onopen = res
    ws.onerror = rej
  })
  let id = 0
  const pending = new Map()
  const listeners = []
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)
    } else if (msg.method) listeners.forEach((l) => l(msg))
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id
      pending.set(n, { resolve, reject })
      ws.send(JSON.stringify({ id: n, method, params }))
    })

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')

  const b = {
    send,
    on: (fn) => listeners.push(fn),
    async close() {
      try {
        await send('Browser.close')
      } catch {
        /* already gone */
      }
      proc.kill()
    },
    async viewport(w, h, mobile = false) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile })
    },
    async goto(url, settle = 2200) {
      await send('Page.navigate', { url })
      await sleep(settle)
    },
    async hash(h, settle = 1900) {
      await b.eval(`location.hash = ${JSON.stringify(h)}`)
      await sleep(settle)
    },
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text))
      return r.result.value
    },
    async waitFor(expr, timeout = 8000) {
      const end = Date.now() + timeout
      while (Date.now() < end) {
        if (await b.eval(`Boolean(${expr})`)) return true
        await sleep(120)
      }
      throw new Error('timed out waiting for: ' + expr)
    },
    /** Real mouse click at the centre of the first element matching a CSS selector (optionally with text). */
    async click(selector, text) {
      const pt = await b.eval(`(() => {
        const els = [...document.querySelectorAll(${JSON.stringify(selector)})]
        const el = ${text ? `els.find(e => e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(text)}))` : 'els[0]'}
        if (!el) return null
        el.scrollIntoView({ block: 'center' })
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })()`)
      if (!pt) throw new Error(`no element: ${selector} ${text ?? ''}`)
      await sleep(120)
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 })
      }
      await sleep(150)
    },
    /** Focus a field by its label text, clear it, and type into it like a user. */
    async fill(label, value) {
      const ok = await b.eval(`(() => {
        const l = [...document.querySelectorAll('label')].find(x => x.textContent.trim() === ${JSON.stringify(label)})
        const el = l && document.getElementById(l.htmlFor)
        if (!el) return false
        el.scrollIntoView({ block: 'center' }); el.focus(); el.select?.()
        return true
      })()`)
      if (!ok) throw new Error('no field labelled ' + label)
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 })
      await send('Input.insertText', { text: value })
      await sleep(60)
    },
    async key(key, code = key, vk = 0, text) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, ...(text ? { text } : {}) })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk })
      await sleep(120)
    },
    async shot(file, full = false) {
      const params = { format: 'png' }
      if (full) {
        // Scroll through once so scroll-triggered reveals have played
        await b.eval(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)) } })()`)
        await sleep(1200)
        await b.eval('scrollTo(0, 0)')
        await sleep(300)
        const { cssContentSize } = await send('Page.getLayoutMetrics')
        params.captureBeyondViewport = true
        params.clip = { x: 0, y: 0, width: cssContentSize.width, height: Math.min(cssContentSize.height, 6000), scale: 1 }
      }
      const { data } = await send('Page.captureScreenshot', params)
      writeFileSync(file, Buffer.from(data, 'base64'))
    },
    /** Page text, lower-cased (CSS text-transform makes innerText unreliable for matching). */
    text: () => b.eval('document.body.textContent.replace(/\\s+/g, " ").toLowerCase()'),
  }
  return b
}
