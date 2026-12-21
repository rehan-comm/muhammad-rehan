import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactEmail, contactWhatsAppNumber, socialProfiles } from "./portfolioData";
import ContributionCalendar from "./ContributionCalendar";
import { ArrowUp } from "lucide-react";
import useSectionEffect from "./useSectionEffect";

gsap.registerPlugin(ScrollTrigger);

const education = [
  {
    school: "Sheryians Coding School",
    location: "IT Company, Bhopal, India",
    logo: "./closing/sheryians.png",
    course: "Cohort 3.0",
    detail: "My learning journey at Sheryians Coding School (Cohort 3.0) has been an incredibly rewarding experience. I have successfully completed frontend development and am continuing my journey toward becoming a full-stack developer.",
    dates: "25-Aug-2026 to present",
  },
  {
    school: "THE SMART ORIENT SCHOOL",
    location: "Private School, Chowk Azam, Layyah, PK",
    logo: "./closing/smart-orient.png",
    course: "Matriculation",
    detail: "I completed my matriculation (Grades 9 and 10) at The Smart Orient School System, where I built a strong academic foundation and developed my interest in technology.",
    dates: "03-April-2025 to 01-March-2027",
  },
];

function Experience() {
  return (
    <section className="closing-section education-section" id="experience" aria-labelledby="experience-title">
      <div className="closing-inner">
        <h2 id="experience-title" className="closing-heading"><span className="education-title-wide">Education &amp; experience</span><span className="education-title-short">Education &amp; exp</span></h2>
        <p className="closing-intro">A glimpse into my educational journey, technical learning, and continuous growth as a frontend developer.</p>
        <div className="education-list">
          {education.map(entry => (
            <article className="education-card" key={entry.school}>
              <div className="education-school">
                <img src={entry.logo} alt="" width="76" height="76" loading="lazy" />
                <div><h3>{entry.school}</h3><p>{entry.location}</p></div>
              </div>
              <span className="education-badge">{entry.course}</span>
              <p className="education-detail">{entry.detail}</p>
              <p className="education-dates">{entry.dates}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [status, setStatus] = useState("");
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const message = data.get("message").trim();

    if (!name || !email || !message) {
      setStatus("Please fill in your name, email, and message.");
      form.elements.namedItem(!name ? "name" : !email ? "email" : "message").focus();
      return;
    }

    const text = [
      "*New Portfolio Inquiry*",
      "",
      `*Name:* ${name}`,
      `*Email:* ${email}`,
      "",
      "*Message:*",
      message,
    ].join("\n");
    const url = `https://wa.me/${contactWhatsAppNumber}?text=${encodeURIComponent(text)}`;
    setWhatsAppUrl(url);
    setStatus("Your message is ready. Tap Send in WhatsApp to deliver it. If WhatsApp didn't open, ");
    window.open(url, "_blank", "noopener,noreferrer");
  }
  return (
    <section className="closing-section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="closing-inner">
        <h2 className="closing-heading" id="contact-title">Get in touch</h2>
        <p className="closing-intro">Have a project in mind or an opportunity to collaborate? Let's connect and build something meaningful together.</p>
        <div className="contact-layout">
          <form className="contact-form flex min-w-0 flex-col" onSubmit={handleSubmit} onChange={() => { setStatus(""); setWhatsAppUrl(""); }}>
            <label htmlFor="contact-name">Enter your name</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Name" required />
            <label htmlFor="contact-email">Enter your email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="Email" required />
            <label htmlFor="contact-message">Enter your message</label>
            <textarea id="contact-message" name="message" placeholder="Message..." required />
            <button type="submit" disabled={!ready} aria-describedby="contact-whatsapp-note">Send via WhatsApp</button>
            <span className="contact-status" id="contact-whatsapp-note">Opens WhatsApp with your message. Tap Send there to complete.</span>
            <span className="contact-status" role="status">{status}{whatsAppUrl && <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer">open your WhatsApp message here.</a>}</span>
          </form>
          <aside className="contact-poster">
            <p>Your next website starts with <strong>one short message</strong></p>
            <img className="contact-orb" src="./closing/contact-shape.webp" alt="" width="261" height="255" loading="lazy" decoding="async" />
          </aside>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const wordRef = useRef(null);
  const containerRef = useRef(null);
  useEffect(() => {
    const word = wordRef.current;
    let frame = 0;
    let pointer;
    const paintGlow = () => {
      frame = 0;
      const bounds = word.getBoundingClientRect();
      word.style.setProperty("--glow-x", `${pointer.x - bounds.left}px`);
      word.style.setProperty("--glow-y", `${pointer.y - bounds.top}px`);
    };
    const moveGlow = event => {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paintGlow);
    };
    word.addEventListener("pointermove", moveGlow);
    return () => {
      word.removeEventListener("pointermove", moveGlow);
      cancelAnimationFrame(frame);
    };
  }, []);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const word = wordRef.current;
    let lastWidth = 0;
    let frame = 0;
    const fitWordmark = () => {
      if (!word.isConnected) return;
      const containerWidth = container.clientWidth;
      if (!containerWidth || containerWidth === lastWidth) return;
      lastWidth = containerWidth;
      word.style.fontSize = "100px";
      const width = word.getBoundingClientRect().width;
      if (width) word.style.fontSize = (100 * containerWidth / width) + "px";
    };
    const scheduleFit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitWordmark);
    };
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(container, { box: "border-box" });
    document.fonts.ready.then(scheduleFit);
    fitWordmark();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <footer className="portfolio-footer">
      <div className="closing-inner">
        <div className="footer-details">
          <div className="footer-contact">
            <p>Say Hello @</p>
            <a href={"mailto:" + contactEmail}>{contactEmail}</a>
            <span className="footer-available"><i aria-hidden="true" />Available for work</span>
          </div>
          <nav className="footer-links" aria-label="Page sections">
            <h3>Pages</h3>
            <a href="#about">About</a><a href="#contact">Contact</a><a href="#projects">Projects</a><a href="#experience">Experience</a>
          </nav>
          <div className="footer-links">
            <h3>Socials</h3>
            {socialProfiles.map(({ name, url }) => url
              ? <a key={name} href={url} rel="noreferrer" target="_blank">{name}</a>
              : <span key={name}>{name}</span>)}
          </div>
        </div>
        <div ref={containerRef} className="footer-signature">
          <span ref={wordRef} className="footer-word" data-word="REHAN">REHAN</span>
        </div>
        <div className="footer-bottom"><span>Designed &amp; built by Rehan</span><a href="#home" className="back-to-top">Back to top <ArrowUp size={17} aria-hidden="true" /></a></div>
      </div>
    </footer>
  );
}

export default function Closing() {
  const closingRef = useRef(null);
  useSectionEffect(closingRef, () => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(closingRef);
      select(".closing-heading, .closing-intro").forEach(element => {
        gsap.from(element, { y: 28, opacity: 0, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 94%", toggleActions: "play none none none" } });
      });
      select(".education-card").forEach(card => {
        gsap.timeline({ defaults: { duration: 0.75, ease: "power3.out" },
          scrollTrigger: { trigger: card, start: "top 93%", toggleActions: "play none none none" },
        }).from(card, { y: 36, opacity: 0 })
          .from(card.querySelectorAll(".education-school, .education-badge, .education-detail, .education-dates"), {
            y: 18, opacity: 0, stagger: 0.09,
          }, 0.15);
      });
      select(".contact-form, .contact-poster, .footer-contact, .footer-links").forEach(element => {
        gsap.from(element.children, { y: 24, opacity: 0, stagger: 0.075, duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 94%", toggleActions: "play none none none" } });
      });
      gsap.from(select(".contact-poster"), {
        y: 24, opacity: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: select(".contact-poster")[0], start: "top 94%", toggleActions: "play none none none" },
      });
      gsap.from(select(".footer-word"), {
        yPercent: 25, opacity: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: select(".footer-signature")[0], start: "top 98%", toggleActions: "play none none none" },
      });
    }, closingRef);
    motion.add("(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(closingRef);
      gsap.to(select(".contact-orb"), {
        yPercent: -8, rotation: 7, ease: "none",
        scrollTrigger: { trigger: select(".contact-poster")[0], start: "top bottom", end: "bottom top", scrub: 0.8 },
      });
    }, closingRef);
    return () => motion.revert();
  });
  return (
    <div className="portfolio-closing" ref={closingRef}>
      <Experience />
      <section className="closing-section github-section" id="github" aria-labelledby="github-title">
        <div className="closing-inner">
          <h2 className="closing-heading" id="github-title">GitHub contributions</h2>
          <p className="closing-intro">A visual overview of my GitHub contributions, reflecting my coding consistency, dedication, and continuous growth as a developer.</p>
          <ContributionCalendar />
        </div>
      </section>
      <Contact />
      <Footer />
    </div>
  );
}
