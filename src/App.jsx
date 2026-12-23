import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Hero from './Hero'
import Work from './Work'
import Closing from './Closing'
import useInteractions from './useInteractions'
import Loader from './Loader'

gsap.registerPlugin(ScrollTrigger)

function usePortfolioScroll() {
  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 900px) and (hover: hover) and (pointer: fine)')
    let scroll
    let active = true
    let configuration = 0
    const tick = (seconds) => scroll?.raf(seconds * 1000)

    async function configureMotion() {
      const currentConfiguration = ++configuration
      gsap.ticker.remove(tick)
      scroll?.destroy()
      scroll = null
      if (motion.matches) {
        const { default: Lenis } = await import('lenis')
        if (!active || currentConfiguration !== configuration) return
        scroll = new Lenis({
          duration: 0.8, smoothWheel: true, syncTouch: false,
          easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          prevent: node => node.matches?.('textarea, [data-native-scroll]'),
        })
        scroll.on('scroll', ScrollTrigger.update)
        gsap.ticker.add(tick)
      }
      ScrollTrigger.refresh()
    }

    function goToHash(hash, immediate = false) {
      const section = document.getElementById(hash.slice(1))
      if (!section) return false
      const focusSection = () => {
        if (!section.hasAttribute('tabindex')) section.tabIndex = -1
        section.focus({ preventScroll: true })
      }
      if (scroll && !immediate) scroll.scrollTo(section, { onComplete: focusSection })
      else {
        if (scroll) scroll.scrollTo(section, { immediate: true })
        else section.scrollIntoView()
        focusSection()
      }
      return true
    }

    function onLink(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const hash = event.target.closest?.('a[href^="#"]')?.getAttribute('href')
      if (!hash || !goToHash(hash)) return
      event.preventDefault()
      if (location.hash !== hash) history.pushState(null, '', hash)
    }

    function onReady() {
      if (!active) return
      ScrollTrigger.refresh()
      scroll?.resize()
    }
    const restoreHash = () => {
      if (location.hash) goToHash(location.hash, true)
    }
    configureMotion()
    document.fonts.ready.then(onReady)
    window.addEventListener('load', onReady)
    window.addEventListener('hashchange', restoreHash)
    motion.addEventListener('change', configureMotion)
    document.addEventListener('click', onLink)
    if (location.hash) document.fonts.ready.then(() => active && restoreHash())
    return () => {
      active = false
      document.removeEventListener('click', onLink)
      window.removeEventListener('hashchange', restoreHash)
      window.removeEventListener('load', onReady)
      motion.removeEventListener('change', configureMotion)
      gsap.ticker.remove(tick)
      scroll?.destroy()
    }
  }, [])
}

export default function App() {
  const root = useRef(null)
  const [loading, setLoading] = useState(false)
  usePortfolioScroll()
  useInteractions(root)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.scroll-progress', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.25 },
      })
    }, root)
    return () => media.revert()
  }, [])
  return (
    <>
      <Loader onLoadingChange={setLoading} />
      <a className="skip-link" href="#projects" inert={loading}>Skip to projects</a>
      <main ref={root} className="relative w-full" inert={loading}>
        <div className="scroll-progress" aria-hidden="true" />
        <Hero />
        <Work />
        <Closing />
      </main>
    </>
  )
}
