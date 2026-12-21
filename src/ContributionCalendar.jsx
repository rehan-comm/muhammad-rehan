import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { githubUsername, githubProfileUrl } from './portfolioData'
import { buildCalendar } from './githubContributions'

gsap.registerPlugin(ScrollTrigger)

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})
const formatDate = date => dateFormatter.format(new Date(`${date}T00:00:00Z`))

export default function ContributionCalendar() {
  const root = useRef(null)
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState(githubUsername ? 'loading' : 'unconfigured')
  const [attempt, setAttempt] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setVisible(true)
      observer.disconnect()
    }, { rootMargin: '350px' })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!githubUsername || !visible) return
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    async function load() {
      setStatus('loading')
      try {
        // Public profile data only. Never put a GitHub access token in the browser.
        const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(githubUsername)}?y=last`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Contribution service unavailable')
        const data = await response.json()
        const calendar = buildCalendar(data.contributions)
        if (active) { setResult(calendar); setStatus('ready') }
      } catch {
        if (active) setStatus('error')
      } finally {
        window.clearTimeout(timeout)
      }
    }
    load()
    return () => { active = false; controller.abort(); window.clearTimeout(timeout) }
  }, [attempt, visible])

  useLayoutEffect(() => {
    const motion = gsap.matchMedia()
    if (status === 'ready') motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.current.querySelector('.contribution-scroll'), {
        opacity: 0, y: 16, duration: 0.55, ease: 'power2.out',
        scrollTrigger: { trigger: root.current, start: 'top 95%', toggleActions: 'play none none none' },
      })
    }, root)
    // The async calendar changes the height of the sections below it.
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => { cancelAnimationFrame(frame); motion.revert() }
  }, [status, result])

  return (
    <div ref={root} className="github-activity" aria-busy={status === 'loading'}>
      <div className="github-summary">
        <p aria-live="polite">{status === 'ready'
          ? <><strong>{result.total.toLocaleString('en')}</strong> contributions in the last year</>
          : status === 'loading' ? 'Loading GitHub contributions…'
          : status === 'error' ? 'GitHub activity is temporarily unavailable.'
          : 'GitHub activity will be available here soon.'}</p>
        {githubProfileUrl && <a href={githubProfileUrl} target="_blank" rel="noopener noreferrer">@{githubUsername} <span aria-hidden="true">↗</span></a>}
      </div>
      {status === 'error' && <button className="github-retry" type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>}
      {status === 'loading' && <div className="github-loading" aria-hidden="true" />}
      {status === 'ready' && <>
        <div className="contribution-scroll" data-native-scroll tabIndex={0} role="region" aria-label="GitHub contribution graph; scroll horizontally on small screens">
          <div className="contribution-calendar" style={{ '--week-count': result.weeks }} role="img" aria-label={`${result.total} GitHub contributions in the last year for ${githubUsername}. Darker cells indicate less activity; brighter cells indicate more activity.`}>
            <div className="contribution-months" aria-hidden="true">{result.months.map(month => <span key={month.key} style={{ gridColumn: `${month.column} / span 3` }}>{month.label}</span>)}</div>
            <div className="contribution-weekdays" aria-hidden="true"><span>Mon</span><span>Wed</span><span>Fri</span></div>
            <div className="contribution-grid" aria-hidden="true">
              {result.tiles.map((day, index) => day
                ? <i key={day.date} className={`contribution-tile level-${day.level}`} title={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatDate(day.date)}`} />
                : <i key={`pad-${index}`} className="contribution-tile contribution-padding" />)}
            </div>
            <div className="contribution-legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map(level => <i key={level} className={`contribution-tile level-${level}`} />)} More</div>
          </div>
        </div>
        <p className="github-note">Public GitHub profile activity · Updated periodically</p>
      </>}
    </div>
  )
}
