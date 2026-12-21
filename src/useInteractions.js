import { useLayoutEffect } from 'react'
import gsap from 'gsap'

// Keep pointer interactions separate from the scroll reveals, with full cleanup.
export default function useInteractions(root) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const cleanups = []
      root.current.querySelectorAll('.hero-work, .hero-cv a, .hero-theme, .work-chip, .work-live, .contact-form button').forEach(element => {
        const scale = gsap.quickTo(element, 'scale', { duration: 0.4, ease: 'power3.out' })
        let hovered = false
        let focused = false
        const update = () => scale(hovered || focused ? 1.035 : 1)
        const enter = () => { hovered = true; update() }
        const leave = () => { hovered = false; update() }
        const focus = () => { focused = true; update() }
        const blur = () => { focused = false; update() }
        const events = { pointerenter: enter, pointerleave: leave, focus, blur }
        Object.entries(events).forEach(([event, handler]) => element.addEventListener(event, handler))
        cleanups.push(() => Object.entries(events).forEach(([event, handler]) => element.removeEventListener(event, handler)))
      })
      return () => cleanups.forEach(cleanup => cleanup())
    }, root)
    return () => media.revert()
  }, [root])
}
