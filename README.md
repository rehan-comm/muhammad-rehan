# Rehan Portfolio

React, Tailwind CSS aur GSAP mein recordings se banaya gaya responsive portfolio. Default theme dark hai. Navbar ka moon ya sun button preference browser mein save karta hai.

## Chalane ka tareeqa

Node.js 22 LTS ya newer aur npm ke saath project folder mein ye commands chalao.

```sh
npm install
npm run dev
```

Terminal jo local address de, use browser mein kholo. Production build aur uska local preview in commands se milta hai.

```sh
npm run build
npm run preview
```

`dist/` mein ready-to-host build hai. Static host par is folder ka content upload kar sakte ho. Saath di gayi `Rehan-Portfolio.html` browser mein seedha khulti hai.

Dev server aur production build dono initial portfolio HTML render karte hain, taake hero aur text JavaScript download hone se pehle visible hon. React usi markup ko hydrate karke theme, form aur animations active karta hai. Production ke liye runtime Node server zaroori nahi; `npm run build` static HTML generate karta hai.

## Apna content edit karo

| Cheez | Kahan edit karni hai |
| --- | --- |
| Projects aur View Live | `src/portfolioData.js` ke `projects` array mein har entry ka apna `liveUrl` hai. Apna URL `about:blank` ki jagah lagao. Har entry par title, image, description aur technologies bhi badal sakte ho. |
| Project images | Screenshots `public/projectss/` mein hain. Website compressed `.webp` versions use karti hai; originals `.png` mein preserved hain. Paths `./projectss/filename.webp` format mein rakho, `./public/` prefix ke baghair. |
| Portrait aur CV | Website `public/hero/portrait.webp` aur `public/hero/Rehan-CV.pdf` use karti hai. Portrait badalne par optimized WebP bhi update karo. |
| Animated roles | `src/Hero.jsx` ki `roles` list badlo. “I’m a” alag fixed span mein hai. |
| Social accounts aur footer email | `src/portfolioData.js` mein `socialProfiles` aur `contactEmail` edit karo. URL bharne par About aur footer dono mein link active ho jata hai. |
| Contributions | `src/ContributionCalendar.jsx` public contribution service se `githubUsername` ki activity load karta hai. Service unavailable ho to retry button milta hai. |
| Contact form | `src/Closing.jsx` naam, email aur message ko format karke `contactWhatsAppNumber` ki WhatsApp chat kholta hai. Visitor ko WhatsApp mein Send dabana hota hai. Number digits-only international format mein `src/portfolioData.js` mein hai. |

Source changes ke baad hosted version update karne ke liye dobara `npm run build` chalao. Single-file HTML preview delivered version ki offline copy hai.

## Performance aur browser checks

Touch devices par native scrolling aur stacked project cards use hote hain. Desktop par smooth scrolling aur stacked cards hain. Hero ki repeating animations offscreen ya hidden tab mein pause hoti hain; reduced-motion preference par static content milta hai.

`scripts/check-portfolio.mjs` five viewport sizes, broken images, theme persistence, footer reloads, WhatsApp form encoding, reduced motion, touch navigation aur contribution retry verify karta hai. Iske liye local Vite server aur port `9223` par separate headless Chrome debugging session chahiye. `node scripts/check-portfolio.mjs` dev server use karta hai; production preview check ke liye `PORTFOLIO_CHECK_URL=http://127.0.0.1:4173` set karo. Test messages send nahi karta aur repeatable calendar data use karta hai.

`node scripts/optimize-images.mjs` isi local browser session se source PNGs ki optimized WebP copies generate karta hai. Original images preserved rehti hain.

Client photos replace karne ke baad `node scripts/optimize-images.mjs --clients` chalao. `public/work/client-1.png` se `client-5.png` ki 128px WebP thumbnails banti hain, jinhein hero use karta hai. PNG originals retained rehte hain.

`node scripts/optimize-responsive-images.mjs` screenshots ke 640px mobile variants aur compressed profile photo generate karta hai. `src/responsiveImages.json` browser ko original aur mobile image ka sahi size select karne deta hai; desktop ke full-size screenshots preserved hain. CSS direct HTML se load hoti hai aur image entrances existing content ko hydration ke waqt hide nahi karti.

Lighthouse performance **production build** par check karo: pehle `npm run build`, phir `npm run preview`, aur `http://localhost:4173/` audit karo. `localhost:5173` development server hai; uske development modules aur tooling ki wajah se audit production performance represent nahi karta. Hero image aur primary fonts preloaded hain, desktop smooth-scrolling code mobile par download nahi hota, aur contribution API request graph ke viewport ke paas aane par hoti hai.

## Packages

| Kaam | Packages |
| --- | --- |
| Components aur rendering | `react`, `react-dom` |
| Animation aur scroll | `gsap` (ScrollTrigger included), `lenis` |
| Icons aur bundled fonts | `lucide-react`, `@fontsource/lato`, `@fontsource/archivo-black` |
| Build aur CSS | `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite` |

Project ka package manifest Rollup ka WebAssembly build select karta hai, taake native Rollup module block karne wale Windows setups par bhi Vite chal sake. `npm install` saari dependencies install kar deta hai.
