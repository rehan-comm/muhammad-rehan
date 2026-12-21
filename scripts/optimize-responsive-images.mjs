import fs from 'node:fs/promises'
import { connect } from './browser-session.mjs'

const origin = process.env.PORTFOLIO_CHECK_URL || 'http://127.0.0.1:4173'
const browser = await connect()
const variants = {}
try {
  await browser.send('Page.enable')
  await browser.send('Page.navigate', { url: `${origin}/` })
  const projects = (await fs.readdir('public/projectss')).filter(file => file.endsWith('.png'))
  let before = 0, after = 0
  for (const file of [...projects.map(file => `projectss/${file}`), 'work/rehan.png']) {
    const avatar = file === 'work/rehan.png'
    const result = await browser.evaluate(`(async () => {
      const image = new Image();
      image.src = ${JSON.stringify(`${origin}/${file}`)};
      await image.decode();
      const canvas = document.createElement('canvas');
      const ratio = Math.min(1, ${avatar ? 192 : 640} / image.naturalWidth);
      canvas.width = Math.round(image.naturalWidth * ratio);
      canvas.height = Math.round(image.naturalHeight * ratio);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      return {data:canvas.toDataURL('image/webp', 0.82), width:canvas.width, originalWidth:image.naturalWidth};
    })()`)
    if (!result.data.startsWith('data:image/webp;base64,')) throw new Error('WebP encoding unavailable')
    const output = file.replace(/\.png$/, avatar ? '.webp' : '-640.webp')
    const bytes = Buffer.from(result.data.split(',')[1], 'base64')
    await fs.writeFile(`public/${output}`, bytes)
    if (!avatar) variants[`./${file.replace(/\.png$/, '.webp')}`] = { src: `./${output}`, width: result.width, largeWidth: result.originalWidth }
    const previousBytes = (await fs.stat(`public/${file.replace(/\.png$/, avatar ? '.png' : '.webp')}`)).size
    before += previousBytes; after += bytes.length
    console.log(`${output}: ${previousBytes} -> ${bytes.length} bytes (${result.width}px)`)
  }
  await fs.writeFile('src/responsiveImages.json', `${JSON.stringify(variants, null, 2)}\n`)
  console.log(`Mobile image variants: ${before} -> ${after} bytes`)
} finally { browser.close() }
