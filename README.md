# The Voyage 🏔️ → 🌊

### Dibya Rani Saru Magar's portfolio: a scroll from the Himalaya to the North Atlantic

Most portfolios are a list. I wanted mine to be a **journey**.

I grew up in the shadow of the biggest mountains on Earth. I studied in Leeds and ended up in St. John's, Newfoundland, a rock in the North Atlantic with lighthouses, icebergs and, on a lucky night, the northern lights. That's **10,652 km** from where I started. So this website doesn't just *tell* you my story. You scroll through it, one fixed 3D world, from the summit to the sea.

<p align="center">
  <a href="docs/concept-sketch.svg"><img src="docs/concept-sketch.png" alt="Hand-drawn concept sketch of the portfolio: a route from Nepal through Leeds to St. John's, then four storyboard panels: a night ocean hero with aurora and a lighthouse, an Everest climb where every job is a camp, a base camp of project cards and a Tamagotchi, and a return to the sea with the blog, a contact form and a falling star." width="100%"></a>
  <br>
  <sub><i>The idea behind the site, sketched out: from the Himalaya to the North Atlantic.</i></sub>
</p>

---

## 🧭 The idea, in one breath

> **Every job is a camp on Everest. Every project is something I built at that camp. And at the end of the climb, you're back at the sea, where you can send me a signal.**

| Stop | What you see | What it really is |
|---|---|---|
| 🌌 **01 · The sea at night** | Aurora over the North Atlantic, icebergs, a lighthouse on a cliff. Tap the water and it ripples. | Hero |
| 🏔️ **02 · The climb** | A low-poly Himalaya. Base Camp → Camp I → … → Camp IV, each with an altitude and a story. | Experience (Cedar Gate → PortPro → Skill Squirrel → Angler → Global Maritime) |
| 🧰 **03 · Skills** | The gear I packed for the climb. | Skills |
| ⛺ **04 · Base camp** | Cards that open into full case studies, plus a Tamagotchi I'm building (still on the workbench). | Projects + side quests |
| 📮 **05 · Postcards from the trail** | Kind words from people who climbed with me. | Recommendations |
| 🎓 **06 · Learning** | Two degrees, two countries. | Education + certifications |
| 📜 **07 · Dispatches** | Notes from the trail, with hand-drawn sketches. | Blog |
| 🌠 **08 · Send a signal** | A contact form, then a falling star. Make a wish. | Contact |

---

## ✨ Things I'm unreasonably proud of

- **One world, no page breaks.** A single three.js scene sits behind the page and the content scrolls over it. Sea, mountains and sky blend into each other with a soft dissolve. No black screens. Ever.
- **Day *and* night.** Night has aurora, stars and a wish on a falling star at the very end. Day goes from noon to golden hour to sunset, and birds fly home at the bottom of the page.
- **Things react to you.** Water ripples where you touch it, the aurora shimmers, buttons make tiny sounds, and a compass in the corner can take you anywhere on the trip.
- **A sound world made in code.** Ocean, wind and touch sounds are synthesised live with the Web Audio API (no audio files). Switch to day and a song starts playing ☀️. There's also a little radio where visitors can play their own songs.
- **Projects are real case studies**, not just thumbnails: the problem, a step-by-step flow, architecture diagrams, the API, the trade-offs, what was hard, and a "what I learned" note at the end. Company work carries a 🔒 private badge.
- **A blog with sketchy figures.** Posts are Markdown with hand-drawn style SVG diagrams, a reading progress bar and a table of contents that follows you.
- **Findable.** Proper metadata, a sitemap and structured data, so searching my name finds *me*.

---

## 🛠️ Built with

| | |
|---|---|
| **Framework** | Next.js 16 (App Router) · React 19 · TypeScript |
| **The world** | three.js: custom water and sky shaders, low-poly terrain, render-target dissolves |
| **Scroll** | Lenis smooth scroll, driving the 3D camera |
| **Sound** | Web Audio API (synthesised ambience + effects), HTML audio for the radio |
| **Content** | Markdown + gray-matter + marked for the blog; one `lib/data.ts` for everything else |
| **Backend bits** | Route handlers for contact, subscribe and visit tracking · Resend / SMTP for email · Upstash Redis for data |
| **Fonts** | Instrument Serif + Geist |

---

## 🚀 Run it yourself

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm start   # production check
npm run lint                 # type check
```

Everything works locally with no setup at all. Email and analytics switch on when you add the environment variables below.

---

## 🗺️ Where things live

| Path | What's there |
|---|---|
| `lib/data.ts` | **All the words.** Camps (jobs), projects, skills, side quests, recommendations, education, the playlist. Anything in `[square brackets]` is a placeholder. |
| `content/blog/*.md` | Blog posts. Copy `content/POST_TEMPLATE.md` to start a new one. `draft: true` hides a post. |
| `components/world/` | The 3D world: `engine.ts` (scene, water, sky, birds, the wish), `shaders.ts`, `mountains.ts` |
| `lib/voyage.ts` | The route: which stop of the world matches which part of the page |
| `components/Sound.tsx` · `Radio.tsx` | Ambience + touch sounds, and the radio |
| `components/Climb.tsx` | The Everest climb, camp by camp |
| `app/projects/[slug]` · `app/experience/[slug]` · `app/side/[slug]` · `app/blog/[slug]` | The detail pages |
| `app/admin` | A private dashboard: visits, countries, referrers, messages, subscribers |
| `public/music/` | MP3s for the radio. Add `mood: 'day'` to a playlist entry to make it the day song. |
| `public/reports/` · `public/images/projects/` | Optional project reports and architecture diagrams |
| `docs/` | The concept sketch above (SVG + PNG) |

---

## 🔐 Environment variables (all optional)

Put these in `.env.local` locally, or in your Vercel project settings.

| Variable | What it does |
|---|---|
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Sends contact form messages to your inbox via Resend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | …or send them through any SMTP server instead |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Stores visits, messages and subscribers (without it, local dev uses `.data/db.json`) |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `ANALYTICS_SALT` | Any long random string, used to hash IPs (raw IPs are never stored) |
| `NEXT_PUBLIC_SITE_URL` | Your live URL, for SEO and the sitemap |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shows your email publicly on the site (leave empty to keep it hidden) |

**Privacy:** no raw IPs, bots are skipped, and browsers that send Do Not Track aren't counted.

---

## 🤝 Want a portfolio like this?

If you scrolled this far, hi 👋

I love building things like this. If you want **your own story** turned into a website, whether that's a mountain, an ocean, a city or something only you would think of, **let's talk.** Send me a message and tell me where *your* journey starts.

- 💼 **LinkedIn:** [dibyaranisarumagar](https://www.linkedin.com/in/dibyaranisarumagar)
- 🐙 **GitHub:** [dibyamgr](https://github.com/dibyamgr)
- 📡 Or use the **Send a signal** form at the bottom of the site

*Please don't copy my story wholesale: the mountain is mine 🏔️. But I'd be very happy to help you find yours.*

---

<p align="center"><sub>Bootstrapped with AI · ideas by Dibya</sub></p>
