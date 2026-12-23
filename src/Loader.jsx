import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './loader.css'

export default function Loader({ onLoadingChange }) {
  const [visible, setVisible] = useState(false)
  const root = useRef(null)

  useLayoutEffect(() => {
    // Keep the pre-rendered portfolio accessible without JavaScript.
    setVisible(true)
    onLoadingChange(true)
  }, [onLoadingChange])

  useLayoutEffect(() => {
    if (!visible) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const overlay = root.current
    const word = overlay.querySelector('.intro-loader-word')
    const wave = overlay.querySelector('[data-loader-wave]')
    const count = overlay.querySelector('[data-loader-count]')
    const caption = overlay.querySelector('.intro-loader-caption')
    const previousOverflow = document.documentElement.style.overflow
    const previousBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    const blockScroll = event => event.preventDefault()
    const blockScrollKeys = event => {
      if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) event.preventDefault()
    }
    window.addEventListener('wheel', blockScroll, { passive: false })
    window.addEventListener('touchmove', blockScroll, { passive: false })
    window.addEventListener('keydown', blockScrollKeys)

    let active = true
    let readinessTimer
    const portrait = document.querySelector('.hero-portrait')
    const assetsReady = Promise.race([
      Promise.allSettled([document.fonts.ready, portrait?.decode()]),
      new Promise(resolve => { readinessTimer = window.setTimeout(resolve, 4000) }),
    ])
    const progress = { value: 0 }
    const paintWave = () => {
      const baseline = 205 - progress.value * 2.4
      const phase = reducedMotion ? 0 : performance.now() / 340
      let path = `M 0 ${baseline}`
      for (let x = 0; x <= 600; x += 6) {
        const y = baseline + Math.sin(x / 58 + phase) * 9 + Math.sin(x / 103 - phase * 0.7) * 4
        path += ` L ${x} ${y}`
      }
      wave.setAttribute('d', `${path} L 600 220 L 0 220 Z`)
      count.textContent = Math.floor(progress.value)
    }
    gsap.ticker.add(paintWave)
    const exit = gsap.timeline({
      paused: true,
      onComplete: () => {
        if (!active) return
        setVisible(false)
        onLoadingChange(false)
      },
    })
      .to(progress, { value: 100, duration: 0.15, ease: 'none' })
      .to(caption, { opacity: 0, duration: 0.15 }, '+=0.3')
      .to(word, { scale: reducedMotion ? 1 : 2.8, opacity: 0, duration: reducedMotion ? 0.25 : 0.95, ease: 'power2.in' }, '<0.1')
      .to(overlay, { opacity: 0, duration: 0.25, ease: 'power1.out' })
    const fill = gsap.to(progress, {
      value: 95, duration: 2.85, ease: 'none',
      onComplete: () => { assetsReady.then(() => active && exit.play()) },
    })
    return () => {
      active = false
      clearTimeout(readinessTimer)
      fill.kill()
      exit.kill()
      gsap.ticker.remove(paintWave)
      document.documentElement.style.overflow = previousOverflow
      document.body.style.overflow = previousBodyOverflow
      window.removeEventListener('wheel', blockScroll)
      window.removeEventListener('touchmove', blockScroll)
      window.removeEventListener('keydown', blockScrollKeys)
    }
  }, [visible, onLoadingChange])

  if (!visible) return null
  return (
    <div ref={root} className="intro-loader" role="status" aria-label="Loading Rehan's portfolio">
      <div className="intro-loader-word" aria-hidden="true">
        <svg className="intro-loader-name" viewBox="0 0 600 190">
          <defs>
            <clipPath id="rehan-loader-letters">
              <text x="0" y="163" textLength="600" lengthAdjust="spacingAndGlyphs">Rehan</text>
            </clipPath>
          </defs>
          <text x="0" y="163" textLength="600" lengthAdjust="spacingAndGlyphs" fill="#383838">Rehan</text>
          <g clipPath="url(#rehan-loader-letters)">
            <path data-loader-wave="" fill="#fff" />
          </g>
        </svg>
        <div className="intro-loader-caption">loading... <span data-loader-count="">0</span> %</div>
      </div>
    </div>
  )
}
