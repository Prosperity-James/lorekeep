// End-to-end click-through of the accounts features in headless Edge.
//
//   node scripts/e2e-accounts.mjs reader     # sign up → card → badge → save → read marks → resume → sign out → sign in ?next
//   node scripts/e2e-accounts.mjs author     # needs api/config.local.php author_email = author.test@example.com (temporarily!)
//   node scripts/e2e-accounts.mjs offline    # the static portfolio copy on :5173 shows the offline notice
//
// Uses throwaway *.test@example.com accounts. Delete them afterwards (see README → Testing).
// Screenshots go to screenshots/accounts/.

import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const APP = process.env.APP_URL ?? 'http://localhost/lorekeep/index.html'
const OFFLINE = process.env.OFFLINE_URL ?? 'http://localhost:5173/projects/lorekeep/index.html'
const OUT = resolve(import.meta.dirname, '../screenshots/accounts')
const mode = process.argv[2] ?? 'reader'

let passed = 0
let failed = 0
const check = (name, ok, detail = '') => {
  if (ok) passed++
  else failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : '  — ' + detail}`)
}

const b = await launch({ profile: join(tmpdir(), `lk-e2e-${mode}-${Date.now()}`) })
const errors = []
b.on((m) => {
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
})
const shot = (name, full = false) => b.shot(join(OUT, name + '.png'), full)

try {
  await b.viewport(1600, 800)

  if (mode === 'reader') {
    const pw = 'Reader-E2E-' + Math.floor(Math.random() * 1e6) + '!'
    await b.goto(APP + '#/signup', 3000)
    check('signup page renders form', await b.eval(`!!document.querySelector('form') && document.body.textContent.includes('Agent registration')`))
    await shot('01-signup-1600')

    // Inline validation
    await b.click('button[type=submit]')
    await sleep(500)
    const invalid = await b.eval(`document.querySelectorAll('[aria-invalid=true]').length`)
    check('empty submit flags fields inline', invalid >= 3, `${invalid} invalid`)
    check('focus moves to first invalid field', await b.eval(`document.activeElement?.getAttribute('aria-invalid') === 'true'`))
    await shot('02-signup-errors-1600')

    await b.fill('Agent name', 'Field Tester')
    await b.fill('Email', 'browser.reader@example.com')
    await b.fill('Password', pw)
    await b.fill('Confirm password', pw)
    await sleep(300)
    check('strength meter rates the password', /strength — (strong|very strong)/.test(await b.text()))
    await shot('03-signup-filled-1600')
    await b.click('button[type=submit]')
    await b.waitFor(`document.body.textContent.includes('Welcome,')`)
    await sleep(1800)
    const card = await b.text()
    check('agent card shows code + clearance', /lk-agt-\d{4}/.test(card) && card.includes('level 1 — field reader'))
    await b.click('button', 'Stay on this card')
    await b.eval('scrollTo(0, 0)')
    await sleep(300)
    await shot('04-agent-card-1600')
    check('header badge shows agent name', await b.eval(`document.querySelector('header [aria-controls=agent-menu]')?.textContent.includes('Field Tester')`))

    // Keyboard: open and close the account menu
    await b.eval(`document.querySelector('header [aria-controls=agent-menu]').focus()`)
    await b.key('Enter', 'Enter', 13, '\r')
    await sleep(400)
    check('menu opens from keyboard', await b.eval(`!!document.getElementById('agent-menu')`))
    const items = await b.eval(`[...document.querySelectorAll('#agent-menu a, #agent-menu button')].map(e => e.textContent.trim())`)
    check('reader menu: Agent file + Sign out, no Author mode', items.includes('Agent file') && items.includes('Sign out') && !items.includes('Author mode'), items.join('|'))
    await shot('05-header-menu-1600')
    await b.key('Escape', 'Escape', 27)
    await sleep(400)
    check('Escape closes menu, focus back on badge', await b.eval(`!document.getElementById('agent-menu') && document.activeElement?.getAttribute('aria-controls') === 'agent-menu'`))

    // Bookmark + reads
    await b.hash('#/character/madz', 2600)
    await b.click('button[aria-pressed]', 'Save file')
    await b.waitFor(`[...document.querySelectorAll('button[aria-pressed=true]')].some(e => e.textContent.includes('Saved'))`)
    check('bookmark toggles to Saved', true)
    await shot('06-character-saved-1600')
    await b.hash('#/universe/haven', 2200)
    await b.hash('#/story/sure-odds', 2200)
    await b.hash('#/character/oros', 2200)
    await b.hash('#/characters', 2600)
    const marks = await b.eval(`[...document.querySelectorAll('a[href^="#/character/"]')].filter(a => /Read/.test(a.textContent)).map(a => a.getAttribute('href'))`)
    check('read marks on the two opened character cards', marks.includes('#/character/madz') && marks.includes('#/character/oros') && marks.length === 2, marks.join(','))
    await shot('07-characters-read-marks-1600')

    // Reader is refused author mode
    await b.hash('#/author', 2200)
    check('reader sees Clearance insufficient', (await b.text()).includes('insufficient') && (await b.text()).includes('error 403'))
    await shot('08-author-denied-1600')

    await b.hash('#/agent', 2600)
    const agent = await b.text()
    check('agent file: 2 of 12 character files read', /2\s*of 12 character files read/i.test(agent), agent.match(/\d+\s*of \d+ character files read/i)?.[0])
    check('agent file: saved Madz', agent.includes('saved') && agent.includes('madz'))
    check('agent file: resume link → Character files', agent.includes('continue where you left off') && agent.includes('character files'))
    await shot('09-agent-file-1600')
    await shot('09-agent-file-1600-full', true)

    await b.hash('#/', 2600)
    check('home shows resume link', /Continue where you left off/i.test(await b.text()))
    await shot('10-home-resume-1600')

    // Sign out from the header menu
    await b.click('header [aria-controls=agent-menu]')
    await sleep(400)
    await b.click('#agent-menu button', 'Sign out')
    await b.waitFor(`[...document.querySelectorAll('header a')].some(a => a.getAttribute('aria-label') === 'Sign in')`)
    check('signed out: header shows Sign in', true)
    const me = await b.eval(`fetch('api/session.php',{cache:'no-store'}).then(r => r.json()).then(j => j.user)`)
    check('server session has no user after sign-out', me === null)

    // Sign in with ?next
    await b.hash('#/login?next=%2Fcharacter%2Fmadz', 2600)
    await shot('11-login-1600')
    await b.fill('Email', 'browser.reader@example.com')
    await b.fill('Password', 'definitely-wrong-pw')
    await b.click('button[type=submit]')
    await b.waitFor(`document.querySelector('[role=alert]')?.textContent.includes('incorrect')`)
    check('wrong password: generic error announced (role=alert)', true)
    await shot('12-login-error-1600')
    await b.click('button[aria-pressed]', '') // show/hide toggle
    check('show/hide password toggles input type', await b.eval(`[...document.querySelectorAll('input')].some(i => i.name === 'password' && i.type === 'text')`))
    await b.fill('Password', pw)
    await b.click('button[type=submit]')
    await b.waitFor(`location.hash === '#/character/madz'`)
    await sleep(2200)
    check('sign-in redirects to ?next (#/character/madz)', true)
    check('bookmark persisted across sessions', await b.eval(`[...document.querySelectorAll('button[aria-pressed=true]')].some(e => e.textContent.includes('Saved'))`))

    // Mobile 390
    await b.viewport(390, 844, true)
    await b.hash('#/agent', 2600)
    await shot('13-agent-file-390')
    await shot('13-agent-file-390-full', true)
    const overflow = await b.eval(`document.documentElement.scrollWidth > window.innerWidth`)
    check('no horizontal overflow at 390 (agent)', !overflow)
    await b.click('header [aria-controls=agent-menu]')
    await sleep(500)
    await b.click('#agent-menu button', 'Sign out')
    await sleep(800)
    await b.hash('#/signup', 2600)
    check('no horizontal overflow at 390 (signup)', !(await b.eval(`document.documentElement.scrollWidth > window.innerWidth`)))
    await shot('14-signup-390', true)
    await b.viewport(768, 1024)
    await b.hash('#/login', 2400)
    check('no horizontal overflow at 768 (login)', !(await b.eval(`document.documentElement.scrollWidth > window.innerWidth`)))
    check('header fits at 768', await b.eval(`(() => { const h = document.querySelector('header > div'); return h.scrollWidth <= h.clientWidth })()`))
    await shot('15-login-768')
    await b.viewport(360, 740, true)
    await b.hash('#/login', 2400)
    check('no horizontal overflow at 360 (login)', !(await b.eval(`document.documentElement.scrollWidth > window.innerWidth`)))
    check('header fits at 360', await b.eval(`(() => { const h = document.querySelector('header > div'); return h.scrollWidth <= h.clientWidth })()`))
    await shot('16-login-360')
  }

  if (mode === 'author') {
    const cfg = readFileSync('C:/xampp/htdocs/lorekeep/api/config.local.php', 'utf8')
    if (!cfg.includes("'author_email' => 'author.test@example.com'")) throw new Error('Switch api/config.local.php author_email to author.test@example.com first')
    const key = cfg.match(/'author_signup_key' => '([^']+)'/)[1]
    const pw = 'Archivist-E2E-' + Math.floor(Math.random() * 1e6) + '#'
    await b.goto(APP + '#/signup?next=%2Fauthor', 3000)
    await b.fill('Agent name', 'Test Archivist')
    await b.fill('Email', 'author.test@example.com')
    await b.fill('Password', pw)
    await b.fill('Confirm password', pw)
    await b.click('button[type=submit]')
    await b.waitFor(`[...document.querySelectorAll('label')].some(l => l.textContent.trim() === 'Archivist key')`)
    check('author email asks for the archivist key', true)
    await shot('20-signup-archivist-key-1600')
    await b.fill('Archivist key', key)
    await b.click('button[type=submit]')
    await b.waitFor(`document.body.textContent.includes('Welcome,')`)
    await sleep(1800)
    check('author card shows Level 5 — Archivist', (await b.text()).includes('level 5 — archivist'))
    await b.click('button', 'Stay on this card')
    await b.eval('scrollTo(0, 0)')
    await sleep(300)
    await shot('21-author-card-1600')
    await b.click('a', 'Continue')
    await b.waitFor(`location.hash === '#/author'`)
    await sleep(2400)
    const t = await b.text()
    check('author mode lists classified fields', t.includes('author mode') && t.includes('lk-hvn-002'))
    await shot('22-author-mode-1600')

    // Declassify Remi's alias through the UI
    const row = `[...document.querySelectorAll('li')].find(li => li.closest('section[aria-labelledby="g-remi"]') && li.textContent.startsWith('Alias'))`
    await b.eval(`${row}.querySelector('button').click()`)
    await sleep(400)
    check('editor opens with focus in the field', await b.eval(`document.activeElement?.tagName === 'TEXTAREA'`))
    await b.send('Input.insertText', { text: 'E2E Test Alias' })
    await shot('23-author-editing-1600')
    await b.eval(`${row}.querySelector('button[type=submit]').click()`)
    await b.waitFor(`${row}.textContent.includes('Declassified')`)
    check('field saved and shown as declassified', true)
    await shot('24-author-saved-1600')

    // Validation: empty value is refused client-side
    const row2 = `[...document.querySelectorAll('li')].find(li => li.closest('section[aria-labelledby="g-remi"]') && li.textContent.startsWith('Occupation'))`
    await b.eval(`${row2}.querySelector('button').click()`)
    await sleep(300)
    await b.eval(`${row2}.querySelector('button[type=submit]').click()`)
    await sleep(300)
    check('empty value refused with a message', await b.eval(`${row2}.textContent.includes('Enter a value')`))
    await b.eval(`[...${row2}.querySelectorAll('button')].find(x => x.textContent.trim() === 'Cancel').click()`)

    // Public view picks it up
    await b.hash('#/character/remi', 2800)
    const remi = await b.text()
    check('public file shows released alias', remi.includes('e2e test alias'))
    check('fields-released meter updated (1 of 11)', /1\s*of 11 fields released/i.test(remi), remi.match(/\d+\s*of \d+ fields released/i)?.[0])
    await shot('25-remi-declassified-1600')

    await b.hash('#/declassified', 2600)
    check('declassified log lists it', (await b.text()).includes('e2e test alias'))
    await shot('26-declassified-log-1600')

    // Re-classify
    await b.hash('#/author', 2600)
    await b.eval(`[...${row}.querySelectorAll('button')].find(x => x.textContent.includes('Re-classify')).click()`)
    await sleep(250)
    await b.eval(`[...${row}.querySelectorAll('button')].find(x => x.textContent.includes('Confirm re-classify')).click()`)
    await b.waitFor(`!${row}.textContent.includes('Declassified ')`)
    check('re-classify removes the override', true)
    await b.viewport(390, 844, true)
    await b.hash('#/author', 2600)
    check('no horizontal overflow at 390 (author)', !(await b.eval(`document.documentElement.scrollWidth > window.innerWidth`)))
    await shot('27-author-mode-390')
  }

  if (mode === 'offline') {
    await b.goto(OFFLINE + '#/login', 3500)
    const t = await b.text()
    check('offline notice on #/login', t.includes('offline here'))
    await shot('30-offline-login-1600')
    await b.hash('#/signup', 2400)
    check('offline notice on #/signup', (await b.text()).includes('offline here'))
    await b.hash('#/character/madz', 2600)
    const f = await b.text()
    check('archive still works offline (Madz file)', f.includes('amadi eze'))
    check('no bookmark / sign-in prompt offline', !(await b.eval(`[...document.querySelectorAll('button,a')].some(e => /Save file|Sign in to save/.test(e.textContent))`)))
    await shot('31-offline-character-1600')
    await b.viewport(390, 844, true)
    await b.hash('#/login', 2400)
    await shot('32-offline-login-390')
  }
} catch (e) {
  failed++
  console.log('FAIL  ' + e.message)
  await shot(`zz-failure-${mode}`).catch(() => {})
} finally {
  const real = errors.filter((e) => !/Failed to load resource/.test(e))
  check('no uncaught page errors', real.length === 0, real.join(' | '))
  console.log(`\n${passed} passed, ${failed} failed`)
  await b.close()
  process.exit(failed ? 1 : 0)
}
