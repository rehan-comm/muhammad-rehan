import assert from 'node:assert/strict'
import { connect } from './browser-session.mjs'

const browser = await connect()
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))
try {
  await browser.send('Page.enable')
  await browser.send('Runtime.enable')
  await browser.send('Network.enable')
  await browser.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
  await browser.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  for (const origin of ['http://localhost:5173', 'http://127.0.0.1:4173']) {
    await browser.send('Emulation.setScriptExecutionDisabled', { value: true })
    await browser.send('Page.navigate', { url: `${origin}/` })
    await wait(1200)
    await browser.evaluate(`document.querySelector('.hero-portrait').decode()`)
    const initial = await browser.evaluate(`({
      heading:document.querySelector('h1').textContent,
      cards:document.querySelectorAll('.work-card').length,
      portraitVisible:getComputedStyle(document.querySelector('.hero-portrait')).opacity,
      font:getComputedStyle(document.querySelector('h1')).fontFamily,
      submitDisabled:document.querySelector('.contact-form button').disabled,
    })`)
    assert.equal(initial.heading, 'REHAN')
    assert.equal(initial.cards, 6)
    assert.equal(initial.portraitVisible, '1')
    assert.match(initial.font, /Archivo Black/)
    assert.equal(initial.submitDisabled, true)
    await browser.send('Emulation.setScriptExecutionDisabled', { value: false })
    await browser.send('Page.navigate', { url: `${origin}/` })
    let hydrated = false
    for (let attempt = 0; attempt < 100; attempt++) {
      await wait(100)
      hydrated = await browser.evaluate(`!!document.querySelector('.contact-form button:enabled')`)
      if (hydrated) break
    }
    assert.equal(hydrated, true, `Hydration failed for ${origin}`)
    console.log(`${origin}: styled hero and all projects visible without JavaScript; hydration passed.`)
  }
  const failures = browser.events.filter(event => event.method === 'Runtime.exceptionThrown'
    || event.method === 'Runtime.consoleAPICalled' && event.params.type === 'error')
  assert.deepEqual(failures, [], 'No hydration or rendering errors')
} finally {
  await browser.send('Emulation.setScriptExecutionDisabled', { value: false })
  browser.close()
}
