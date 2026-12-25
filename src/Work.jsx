import { useRef, useState } from 'react'
import { ArrowDown, BadgeCheck, MapPin } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects, socialProfiles } from './portfolioData'
import ToolIcon from './ToolIcon'
import useSectionEffect from './useSectionEffect'
import responsiveImages from './responsiveImages.json'

gsap.registerPlugin(ScrollTrigger)

const toolGroups = [
  { title: 'Tech Stacks', items: [
    ['HTML', 'html'], ['CSS', 'css'], ['JS', 'js'], ['React', 'react'],
    ['Next JS', 'next'], ['Tailwind CSS', 'tailwind'], ['Redux', 'redux'],
    ['Sass', 'sass'], ['React Router', 'router'], ['React Hook Form', 'form'],
    ['TypeScript', 'ts'], ['Three JS', 'three'],
  ] },
  { title: 'AI tools', items: [
    ['Codex', 'codex'], ['Cursor AI', 'cursor'], ['Google Antigravity', 'antigravity'], ['Copilot', 'copilot'],
  ] },
  { title: 'Version control', items: [['Git & GitHub', 'github'], ['Vercel', 'vercel']] },
  { title: 'Designing', items: [['Figma', 'figma'], ['Canva', 'canva']] },
]

function Heading({ children, id }) {
  return <h2 id={id} className="work-heading"><span>{children}</span><i aria-hidden="true" /></h2>
}

const aboutPhotos = ['./work/about-1.jpeg', './work/about-2.jpeg', './work/about-3.png']

function About() {
  const [photoIndex, setPhotoIndex] = useState(0)

  return (
    <section id="about" aria-labelledby="about-heading" className="work-section">
      <div className="work-inner">
        <Heading id="about-heading">About me</Heading>
        <div className="work-person" data-work-reveal>
          <div className="work-avatar-wrap">
            <span className="work-avatar-hint" aria-hidden="true">Click me<ArrowDown size={18} /></span>
            <button
              type="button"
              className="work-avatar-button"
              onClick={() => setPhotoIndex(index => (index + 1) % aboutPhotos.length)}
              aria-label={`Show next photo of Muhammad Rehan (photo ${photoIndex + 1} of ${aboutPhotos.length})`}
            >
              {aboutPhotos.map((photo, index) => (
                <img key={photo} className={`work-avatar${index === photoIndex ? ' is-active' : ''}`}
                  src={photo} width="134" height="135" alt={index === photoIndex ? 'Muhammad Rehan' : ''}
                  aria-hidden={index !== photoIndex} loading="lazy" decoding="async" />
              ))}
            </button>
          </div>
          <div>
            <h3>Muhammad Rehan <BadgeCheck aria-hidden="true" className="work-verified" /></h3>
            <p>Frontend Developer</p>
            <p className="work-location"><MapPin aria-hidden="true" size={15} /> Layyah, Punjab, Pakistan</p>
          </div>
        </div>
        <ul className="work-bio" data-work-reveal>
          <li>Crafting <strong>high-performance</strong> web experiences with <strong>modern</strong> frontend technologies</li>
          <li>Focused on <strong>scalable</strong> UI <strong>architecture</strong>, seamless <strong>animations</strong>, and <strong>exceptional</strong> user experiences.</li>
          <li>Based in <strong>Punjab, Pakistan.</strong></li>
        </ul>
        <p className="work-social-label" data-work-reveal>Here are my <strong>socials</strong></p>
        <ul className="work-socials" aria-label="Social profiles" data-work-reveal>
          {socialProfiles.map(({ name, icon, url }) => {
            const label = <><ToolIcon name={icon} />{name}</>
            return <li key={name}>{url
              ? <a href={url} target="_blank" rel="noopener noreferrer" className="work-chip">{label}</a>
              : <span className="work-chip">{label}</span>}
            </li>
          })}
        </ul>
      </div>
    </section>
  )
}

function Arsenal() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="work-section">
      <div className="work-inner">
        <Heading id="skills-heading">Technical arsenal</Heading>
        <p className="work-intro work-skills-intro" data-work-reveal>
          The languages, frameworks, AI tools, and technologies that power my development workflow and help me turn ideas into digital experiences.
        </p>
        {toolGroups.map(({ title, items }) =>
          <div key={title} className="work-tool-group" data-work-reveal>
            <h3>{title}</h3>
            <ul className="work-tools">
              {items.map(([name, icon]) =>
                <li className="work-chip" key={name}><ToolIcon name={icon} />{name}</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

function ProjectCard({ project, index }) {
  const { id, title, category, description, technologies, image, alt, liveUrl } = project
  const responsive = responsiveImages[image]
  return (
    <article className="work-card-shell" style={{ '--card-index': index }} aria-labelledby={id}>
      <div className="work-card">
        <p className="work-counter">{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
        <img className="work-project-image" src={image}
          srcSet={responsive ? `${responsive.src} ${responsive.width}w, ${image} ${responsive.largeWidth}w` : undefined}
          sizes="(max-width: 899px) calc(88vw - 28px), (min-width: 1660px) 860px, 54vw"
          alt={alt} width="603" height="422" loading="lazy" decoding="async" />
        <div className="work-details">
          <h3 id={id}>{title}</h3>
          <p className="work-category">{category}</p>
          <p className="work-description">{description}</p>
          {technologies.length > 0 && <ul className="work-tags">{technologies.map(tech => <li key={tech}>{tech}</li>)}</ul>}
          {liveUrl && <div className="work-live-wrap">
            <a className="work-live" href={liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${title} live (opens in a new tab)`}>View live</a>
          </div>}
        </div>
      </div>
    </article>
  )
}

function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="work-section work-projects">
      <div className="work-inner">
        <Heading id="projects-heading">Projects</Heading>
        <p className="work-intro" data-work-reveal>A showcase of my work, blending creativity, modern web technologies, and seamless user experiences.</p>
        <div className="work-stack">
          {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
        </div>
      </div>
    </section>
  )
}

export default function Work() {
  const root = useRef(null)

  useSectionEffect(root, () => {
    const shellElements = Array.from(root.current.querySelectorAll('.work-card-shell'))
    const updateStickyTop = () => {
      const heights = shellElements.map(shell => shell.offsetHeight)
      shellElements.forEach((shell, index) => {
        // A tall card can scroll all the way to its button on short screens.
        const ideal = window.innerWidth < 900 ? 12 + 4 * index : 24 + 8 * index
        const top = `${Math.min(ideal, window.innerHeight - heights[index] - 12)}px`
        if (shell.style.getPropertyValue('--stack-top') !== top) shell.style.setProperty('--stack-top', top)
      })
    }
    updateStickyTop()
    let frame = 0
    const scheduleStickyTop = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateStickyTop)
    }
    const observer = new ResizeObserver(scheduleStickyTop)
    shellElements.forEach(shell => observer.observe(shell))
    window.addEventListener('resize', scheduleStickyTop)
    ScrollTrigger.addEventListener('refreshInit', updateStickyTop)

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const scope = gsap.utils.selector(root)
      scope('.work-heading').forEach(heading => {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: heading, start: 'top 95%', toggleActions: 'play none none none' } })
        timeline.from(heading.querySelector('span'), { yPercent: 115, rotate: 1, duration: 0.7, ease: 'power3.out' })
          .from(heading.querySelector('i'), { scale: 0, duration: 0.45, ease: 'back.out(2)' }, 0.28)
      })
      scope('[data-work-reveal]').forEach(element => {
        const children = element.matches('.work-tool-group')
          ? element.querySelectorAll('h3, .work-chip')
          : element.matches('ul') ? element.children : [element]
        gsap.from(children, {
          y: 24, opacity: 0, duration: 0.75, stagger: 0.055, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 94%', toggleActions: 'play none none none' },
        })
      })
      shellElements.forEach(shell => {
        const timeline = gsap.timeline({
          defaults: { duration: 0.8, ease: 'power3.out' },
          scrollTrigger: { trigger: shell, start: 'top 94%', toggleActions: 'play none none none' },
        })
        // Animate the contents so the sticky card's scale stays independent.
        timeline.from(shell.querySelector('.work-project-image'), { opacity: 0, y: 24 })
          .from(shell.querySelectorAll('.work-counter, .work-details > :not(.work-tags)'), {
            y: 20, opacity: 0, stagger: 0.07,
          }, 0.12)
          .from(shell.querySelectorAll('.work-tags li'), { y: 12, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.35)
      })
    }, root)
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      shellElements.slice(0, -1).forEach((shell, index) => {
        const next = shellElements[index + 1]
        gsap.to(shell.firstElementChild, {
          scale: () => window.innerWidth < 900 ? 0.98 : 0.965,
          ease: 'none', transformOrigin: 'top center',
          scrollTrigger: {
            trigger: next,
            start: () => `top ${parseFloat(shell.style.getPropertyValue('--stack-top')) + shell.offsetHeight}px`,
            // Wait for the next card to reach its own sticky position, including
            // a negative top when its content is taller than the mobile viewport.
            end: () => `top ${parseFloat(next.style.getPropertyValue('--stack-top'))}px`,
            scrub: 0.65, invalidateOnRefresh: true,
          },
        })
      })
    }, root)
    return () => {
      motion.revert()
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', scheduleStickyTop)
      ScrollTrigger.removeEventListener('refreshInit', updateStickyTop)
    }
  })

  return <div className="portfolio-work" ref={root}><About /><Arsenal /><Projects /></div>
}
