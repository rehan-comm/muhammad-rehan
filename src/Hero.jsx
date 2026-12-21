import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, Moon, Sun } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const roles = [
  "React Developer",
  "Next.js Developer",
  "JavaScript Developer",
  "Redux Developer",
  "SaaS Developer",
  "Three.js Developer",
];
const skills = ["React", "Javascript", "Next JS", "Redux", "Tailwind", "System.Design", "GSAP", "Three JS"];

function readTheme() {
  try {
    return localStorage.getItem("rehan-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function RoleText() {
  const textRef = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ repeat: -1 });
      let visible = false;
      const syncPlayback = () => timeline.paused(!visible || document.hidden);
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPlayback(); });
      observer.observe(textRef.current.closest('.hero-role'));
      document.addEventListener('visibilitychange', syncPlayback);
      const render = (role, progress) => {
        const text = role.slice(0, Math.round(progress.count));
        if (textRef.current.textContent !== text) textRef.current.textContent = text;
      };
      roles.forEach((role, index) => {
        const next = roles[(index + 1) % roles.length];
        const deleting = { count: role.length };
        const typing = { count: 0 };
        timeline.to(deleting, {
          count: 0, duration: role.length * 0.034, ease: "none",
          onUpdate: () => render(role, deleting),
        }, "+=1.75");
        timeline.to(typing, {
          count: next.length, duration: next.length * 0.064, ease: "none",
          onUpdate: () => render(next, typing),
        }, "+=0.12");
      });
      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncPlayback);
        if (textRef.current) textRef.current.textContent = roles[0];
      };
    });
    return () => media.revert();
  }, []);
  return (
    <div className="hero-role">
      <span className="hero-sr-only">I’m a {roles[0]}</span>
      <span aria-hidden="true">I’m a <span ref={textRef}>{roles[0]}</span><i className="hero-caret" /></span>
    </div>
  );
}

function SkillTicker() {
  return (
    <div className="hero-ticker" aria-label={skills.join(", ")}>
      <div className="hero-ticker-track" aria-hidden="true">
        {[0, 1, 2].map(copy => (
          <div key={copy} className="hero-ticker-run">
            {skills.map(skill => <span key={skill}>{skill}<i className="hero-star" /></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const [theme, setTheme] = useState("dark");
  const rootRef = useRef(null);
  const themeIcon = useRef(null);
  useLayoutEffect(() => { setTheme(readTheme()); }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("rehan-theme", theme); } catch { /* Private browsing can block storage. */ }
  }, [theme]);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(rootRef);
    media.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const scene = rootRef.current.querySelector('.hero-scene');
      const portrait = scene.querySelector('.hero-tilt');
      gsap.set(portrait, { transformPerspective: 1100, transformOrigin: '50% 65%' });
      const rotateY = gsap.quickTo(portrait, 'rotationY', { duration: 0.85, ease: 'power3.out' });
      const rotateX = gsap.quickTo(portrait, 'rotationX', { duration: 0.85, ease: 'power3.out' });
      const moveX = gsap.quickTo(portrait, 'x', { duration: 0.9, ease: 'power3.out' });
      let bounds;
      const measure = () => { bounds = scene.getBoundingClientRect(); };
      const move = event => {
        if (event.pointerType === 'touch') return;
        if (!bounds) measure();
        const x = gsap.utils.clamp(-1, 1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
        const y = gsap.utils.clamp(-1, 1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
        rotateY(x * 7); rotateX(-y * 3); moveX(x * 9);
      };
      const reset = () => { rotateY(0); rotateX(0); moveX(0); };
      scene.addEventListener('pointermove', move);
      scene.addEventListener('pointerenter', measure);
      window.addEventListener('resize', measure);
      scene.addEventListener('pointerleave', reset);
      window.addEventListener('blur', reset);
      return () => {
        scene.removeEventListener('pointermove', move);
        scene.removeEventListener('pointerenter', measure);
        window.removeEventListener('resize', measure);
        scene.removeEventListener('pointerleave', reset);
        window.removeEventListener('blur', reset);
      };
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(themeIcon.current, { rotation: -70, scale: 0.65, opacity: 0 },
        { rotation: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.5)' });
    });
    return () => media.revert();
  }, [theme]);

  useLayoutEffect(() => {
    const media = gsap.matchMedia(rootRef);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.85 } });
      // Never hide server-rendered content when JavaScript finishes loading.
      intro.from(".hero-brand, .hero-theme", { y: -12, stagger: 0.1 }, 0)
        .from(".hero-intro > *", { y: 16, stagger: 0.08 }, 0.1)
        .from(".hero-cv", { y: 20, rotation: 2, duration: 0.75 }, 0.1)
        .from(".hero-cv h2, .hero-cv a", { y: 12, stagger: 0.08 }, 0.2);
      gsap.from(".hero-ticker", {
        opacity: 0, y: 16, duration: 0.8,
        scrollTrigger: { trigger: ".hero-ticker", start: "top 98%", toggleActions: "play none none none" },
      });
      const ticker = gsap.to(".hero-ticker-track", { xPercent: -100 / 3, duration: 31, ease: "none", repeat: -1, paused: true });
      const wave = gsap.to(".hero-cv-wave", { xPercent: -4, scaleX: 1.12, duration: 3.5, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true });
      let visible = false;
      const syncPlayback = () => {
        const paused = !visible || document.hidden;
        ticker.paused(paused);
        wave.paused(paused);
        rootRef.current.dataset.paused = String(paused);
      };
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPlayback(); });
      observer.observe(rootRef.current);
      document.addEventListener('visibilitychange', syncPlayback);
      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncPlayback);
        delete rootRef.current.dataset.paused;
      };
    });
    media.add("(min-width: 1100px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.to(".hero-depth", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: 0.8 },
      });
    });
    return () => media.revert();
  }, []);

  const switchTo = theme === "dark" ? "light" : "dark";
  return (
    <section ref={rootRef} className="rehan-hero" id="home" aria-labelledby="hero-title">
      <div className="hero-scene relative isolate overflow-hidden">
        <header className="hero-nav flex items-center justify-between">
          <a className="hero-brand inline-flex items-center" href="#home" aria-label="Rehan, home">
            <img src="./work/rehan.webp" alt="" width="50" height="50" /><span>Rehan</span>
          </a>
          <button type="button" className="hero-theme" aria-label={`Switch to ${switchTo} theme`}
            title={`Switch to ${switchTo} theme`} onClick={() => setTheme(switchTo)}>
            <span ref={themeIcon} className="hero-theme-icon">{theme === "dark" ? <Moon fill="currentColor" strokeWidth={0} /> : <Sun strokeWidth={2} />}</span>
          </button>
        </header>
        <h1 id="hero-title" className="hero-wordmark">REHAN</h1>
        <div className="hero-depth">
          <div className="hero-tilt">
            <img className="hero-portrait" src="./hero/portrait.webp" alt="Rehan wearing a black hoodie" width="598" height="577" fetchPriority="high" />
          </div>
        </div>
        <div className="hero-intro flex flex-col items-start">
          <RoleText />
          <div className="hero-actions">
            <a className="hero-work" href="#projects">View My Work <span><ArrowUpRight /></span></a>
            <a className="hero-contact" href="#contact">Get In Touch</a>
          </div>
          <p className="hero-availability flex items-center"><i />Available For Work</p>
          <div className="hero-proof">
            <div className="hero-client-photos" aria-hidden="true">
              {[1, 2, 3, 4, 5].map(client => <img key={client} src={`./work/client-${client}.webp`} alt="" width="40" height="40" decoding="async" />)}
            </div>
            <span>Trusted by<br />99.9% clients</span>
          </div>
        </div>
        <aside className="hero-cv" aria-label="Resume">
          <h2>Resume</h2>
          <a href="./hero/Rehan-CV.pdf" download="Rehan-CV.pdf"><Download strokeWidth={3} />Download CV</a>
          <svg className="hero-cv-wave" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#262122" d="M0 38 C96 6 162 88 250 73 S365 31 400 22 V100 H0Z" />
            <path fill="#1c191a" opacity=".43" d="M0 70 C93 29 161 103 270 82 S347 48 400 52 V100 H0Z" />
          </svg>
        </aside>
      </div>
      <SkillTicker />
    </section>
  );
}
