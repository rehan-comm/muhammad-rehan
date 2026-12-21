import { useEffect } from 'react'

// Render every section immediately; initialize its effects when it becomes visible.
export default function useSectionEffect(root, setup) {
  useEffect(() => {
    let cleanup
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio === 0) return
      observer.disconnect()
      cleanup = setup()
    })
    observer.observe(root.current)
    return () => { observer.disconnect(); cleanup?.() }
  }, [root, setup])
}
