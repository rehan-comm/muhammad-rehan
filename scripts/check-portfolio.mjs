import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { connect } from './browser-session.mjs'

const browser = await connect()
const origin = process.env.PORTFOLIO_CHECK_URL || 'http://127.0.0.1:5173'
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))
const waitForApp = async () => {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await browser.evaluate(`!!document.querySelector('.contact-form button:enabled')`)) return
    await wait(100)
  }
  throw new Error('Portfolio did not render within eight seconds')
}
const results = []
await fs.mkdir('.checks', { recursive: true })
try {
  await browser.send('Page.enable')
  await browser.send('Page.navigate', { url: 'about:blank' })
  await wait(100)
  await browser.send('Runtime.enable')
  await browser.send('Network.enable')
  await browser.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await browser.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
  // Use repeatable contribution data; the third-party service may be offline.
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__errors = [];
    window.addEventListener('error', event => window.__errors.push(event.message));
    window.addEventListener('unhandledrejection', event => window.__errors.push(String(event.reason)));
    window.__longTasks = [];
    new PerformanceObserver(list => window.__longTasks.push(...list.getEntries().map(e => e.duration))).observe({type:'longtask',buffered:true});
    const originalFetch = window.fetch;
    window.fetch = (...args) => {
      if (String(args[0]).includes('github-contributions-api')) {
        window.__contributionRequests = (window.__contributionRequests || 0) + 1;
        if (window.__failContributions) return Promise.reject(new Error('Test offline'));
        const start = Date.UTC(2025,11,21);
        return Promise.resolve(new Response(JSON.stringify({ contributions: Array.from({length:365}, (_,index) => ({date:new Date(start+index*86400000).toISOString().slice(0,10),count:index%5,level:index%5})) }), {status:200}));
      }
      return originalFetch(...args);
    };
    window.__opened = [];
    window.open = (...args) => { window.__opened.push(args); return null; };
  ` })
  for (const width of [320, 390, 768, 1024, 1440]) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
    await browser.send('Page.navigate', { url: `${origin}/` })
    await wait(1800)
    await waitForApp()
    await browser.evaluate(`Promise.allSettled([...document.images].map(image => { image.loading = 'eager'; return image.decode(); }))`)
    const layout = await browser.evaluate(`({
      width: innerWidth, contentWidth: document.documentElement.scrollWidth,
      broken: [...document.images].filter(image => !image.naturalWidth).map(image => image.src),
      errors: window.__errors, cards: document.querySelectorAll('.work-card').length,
      cardPosition: getComputedStyle(document.querySelector('.work-card-shell')).position,
      calendarCells: document.querySelectorAll('.contribution-grid i').length,
      lenis: document.documentElement.classList.contains('lenis'),
      title: document.title,
    })`)
    assert.ok(layout.contentWidth <= width, `Horizontal overflow at ${width}: ${layout.contentWidth}`)
    assert.deepEqual(layout.broken, [], `Broken images at ${width}`)
    assert.deepEqual(layout.errors, [], `Runtime errors at ${width}`)
    assert.equal(layout.cards, 6)
    assert.equal(layout.calendarCells, 0, 'Below-fold calendar should wait until it approaches the viewport')
    assert.equal(await browser.evaluate('window.__contributionRequests || 0'), 0)
    assert.equal(layout.cardPosition, 'sticky')
    if (width < 900) assert.equal(layout.lenis, false)
    if (width === 390 || width === 1440) {
      const image = await browser.send('Page.captureScreenshot', { format: 'png' })
      await fs.writeFile(`.checks/hero-${width}.png`, Buffer.from(image.data, 'base64'))
    }
    await browser.evaluate(`document.querySelector('#github').scrollIntoView()`)
    await wait(500)
    assert.ok(await browser.evaluate(`document.querySelectorAll('.contribution-grid i').length >= 365`))
    if (width === 390) {
      await browser.evaluate('window.scrollTo(0, 0)')
      await wait(800)
      const overlapScroll = await browser.evaluate(`(() => {
        const [first, next] = document.querySelectorAll('.work-card-shell');
        const firstTop = parseFloat(getComputedStyle(first).top);
        const nextTop = parseFloat(getComputedStyle(next).top);
        return next.getBoundingClientRect().top + scrollY - (firstTop + first.offsetHeight + nextTop) / 2;
      })()`)
      await browser.evaluate(`window.scrollTo(0, ${overlapScroll})`)
      await wait(800)
      assert.ok(await browser.evaluate(`new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.work-card')).transform).a < 0.999`), 'Mobile cards must scale as the next card overlaps')
    }
    // Exercise scroll triggers, then confirm offscreen animations stop.
    for (let step = 1; step <= 8; step++) {
      await browser.evaluate(`window.scrollTo(0, (document.documentElement.scrollHeight-innerHeight)*${step}/8)`)
      await wait(120)
    }
    await wait(1400)
    assert.equal(await browser.evaluate(`document.querySelector('.rehan-hero').dataset.paused`), 'true')
    assert.deepEqual(await browser.evaluate('window.__errors'), [])
    if (width === 390) {
      const image = await browser.send('Page.captureScreenshot', { format: 'png' })
      await fs.writeFile('.checks/footer-mobile.png', Buffer.from(image.data, 'base64'))
    }
    results.push({ width, images: 'passed', overflow: 'none', cards: layout.cardPosition,
      longTasksDuringLoadAndScroll: await browser.evaluate('window.__longTasks.length') })
  }
  // Theme selection survives a page reload.
  const previousTheme = await browser.evaluate('document.documentElement.dataset.theme')
  await browser.evaluate(`document.querySelector('.hero-theme').click()`)
  assert.notEqual(await browser.evaluate('document.documentElement.dataset.theme'), previousTheme)
  for (let repeat = 0; repeat < 3; repeat++) {
    await browser.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
    await browser.send('Page.reload')
    await wait(1600)
    await waitForApp()
    assert.equal(await browser.evaluate(`!!document.querySelector('.contact-form')`), true, 'Reload near the footer must not crash')
    assert.deepEqual(await browser.evaluate('window.__errors'), [])
  }
  await browser.send('Page.reload')
  await wait(1500)
  await waitForApp()
  assert.notEqual(await browser.evaluate('document.documentElement.dataset.theme'), previousTheme)
  // Exercise form validation and WhatsApp encoding without sending anything.
  assert.equal(await browser.evaluate(`document.querySelector('.contact-form').checkValidity()`), false)
  await browser.evaluate(`(() => {
    const form = document.querySelector('.contact-form');
    form.elements.name.value = '  Ali  ';
    form.elements.email.value = 'ali@example.com';
    form.elements.message.value = 'Salam & hello? 50% — اردو\\nSecond line';
    form.requestSubmit();
  })()`)
  const [link, target, features] = await browser.evaluate('window.__opened[0]')
  const url = new URL(link)
  assert.equal(url.pathname, '/923426271198')
  assert.equal(target, '_blank')
  assert.equal(features, 'noopener,noreferrer')
  assert.match(url.searchParams.get('text'), /\*Name:\* Ali/)
  assert.match(url.searchParams.get('text'), /Salam & hello\? 50% — اردو/)
  assert.equal(await browser.evaluate(`document.querySelector('.contact-status a').href`), link)
  await browser.evaluate(`document.querySelector('#contact-name').value = '   '; document.querySelector('.contact-form').requestSubmit()`)
  assert.equal(await browser.evaluate('window.__opened.length'), 1)
  assert.equal(await browser.evaluate('document.activeElement.id'), 'contact-name')
  // Reduced motion leaves content readable, with native scrolling.
  await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await wait(200)
  assert.equal(await browser.evaluate(`document.documentElement.classList.contains('lenis')`), false)
  assert.equal(await browser.evaluate(`getComputedStyle(document.querySelector('.hero-wordmark')).opacity`), '1')
  assert.equal(await browser.evaluate(`getComputedStyle(document.querySelector('.work-card-shell')).position`), 'relative')
  assert.equal(await browser.evaluate(`getComputedStyle(document.querySelector('.hero-caret')).animationName`), 'none')
  // Error and retry states reflow the calendar without breaking later sections.
  await browser.evaluate('window.__failContributions = true')
  // Reload the component by navigating, with failure set before its initial fetch.
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__failContributions = true' })
  await browser.send('Page.reload')
  await wait(1000)
  await waitForApp()
  await browser.evaluate(`document.querySelector('#github').scrollIntoView()`)
  await wait(400)
  assert.equal(await browser.evaluate(`!!document.querySelector('.github-retry')`), true)
  await browser.evaluate(`window.__failContributions = false; document.querySelector('.github-retry').click()`)
  await wait(500)
  assert.ok(await browser.evaluate(`document.querySelectorAll('.contribution-grid i').length >= 365`))
  assert.deepEqual(await browser.evaluate('window.__errors'), [])
  await browser.send('Emulation.setEmulatedMedia', { features: [] })
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await browser.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  await browser.send('Page.navigate', { url: `${origin}/#contact` })
  await wait(1800)
  await waitForApp()
  assert.equal(await browser.evaluate(`document.documentElement.classList.contains('lenis')`), false)
  assert.equal(await browser.evaluate(`document.documentElement.scrollWidth <= innerWidth`), true)
  assert.equal(await browser.evaluate(`document.activeElement.id`), 'contact')
  assert.deepEqual(await browser.evaluate('window.__errors'), [])
  const failedAssets = browser.events.filter(event => event.method === 'Network.responseReceived'
    && event.params.response.url.startsWith(origin) && event.params.response.status >= 400)
  assert.deepEqual(failedAssets, [])
  console.log(JSON.stringify({ layouts: results, theme: 'passed', reloadAtFooter: 'passed (3 reloads)', contact: 'passed; no messages sent', reducedMotion: 'passed', touchAndDirectHash: 'passed', calendarErrorAndRetry: 'passed' }, null, 2))
  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown')
  assert.deepEqual(exceptions, [])
  const consoleErrors = browser.events.filter(event => event.method === 'Runtime.consoleAPICalled' && event.params.type === 'error')
  assert.deepEqual(consoleErrors, [], 'No hydration or client-rendering errors should be logged')
} finally {
  await browser.send('Emulation.setEmulatedMedia', { features: [] })
  await browser.send('Emulation.setTouchEmulationEnabled', { enabled: false })
  browser.close()
}
