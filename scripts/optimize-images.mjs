import fs from 'node:fs/promises'
import path from 'node:path'
import { connect } from './browser-session.mjs'

// Run against the local Vite server and an isolated headless Chrome session.
// Keep source PNGs; generated WebP files are used by the website.
const browser = await connect()
const origin = process.env.PORTFOLIO_CHECK_URL || 'http://127.0.0.1:5173'
const clientsOnly = process.argv.includes('--clients')
try {
  await browser.send('Page.enable')
  await browser.send('Page.navigate', { url: `${origin}/` })
  await browser.evaluate(`new Promise(resolve => document.readyState === 'complete' ? resolve() : addEventListener('load', resolve, { once: true }))`)
  const paths = clientsOnly
    ? Array.from({ length: 5 }, (_, index) => `work/client-${index + 1}.png`)
    : (await fs.readdir('public/projectss')).filter(file => file.endsWith('.png')).map(file => `projectss/${file}`)
  if (!clientsOnly) paths.push('hero/portrait.png', 'closing/contact-shape.png')
  let before = 0, after = 0
  for (const imagePath of paths) {
    const sourcePath = path.join('public', imagePath)
    const data = await browser.evaluate(`(async () => {
      const image = new Image();
      image.src = ${JSON.stringify(`${origin}/${imagePath}`)};
      await image.decode();
      const ratio = Math.min(1, ${clientsOnly ? 128 : 1400} / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.naturalWidth * ratio);
      canvas.height = Math.round(image.naturalHeight * ratio);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/webp', 0.86);
    })()`)
    if (!data.startsWith('data:image/webp;base64,')) throw new Error('WebP encoding unavailable')
    const buffer = Buffer.from(data.split(',')[1], 'base64')
    await fs.writeFile(sourcePath.replace(/\.png$/, '.webp'), buffer)
    const originalSize = (await fs.stat(sourcePath)).size
    before += originalSize; after += buffer.length
    console.log(`${imagePath}: ${originalSize} -> ${buffer.length} bytes`)
  }
  console.log(`Total: ${before} -> ${after} bytes (${Math.round((1 - after / before) * 100)}% smaller)`)
} finally { browser.close() }
