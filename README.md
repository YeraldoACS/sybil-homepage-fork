# Sybil Digital Learning — Public Website

Marketing site (homepage + secondary pages) for Sybil Digital Learning,
built by AlphaCrew Studio. This is **separate from the authenticated
platform** (React/Firebase, built elsewhere) — this repo is public,
mostly-static, and links out to the app for login.

## Stack

- [Astro](https://astro.build) (static output) — fast, SEO-forward, ships
  React only where actually interactive
- Tailwind CSS v4 (CSS-first config, see `src/styles/global.css`)
- React (`@astrojs/react`) — used only for the course catalog filter island
- `@astrojs/sitemap`

See `docs/Homepage-Build-Prompt.md` for the full design rationale (why
Astro, the visual system, page structure) and `docs/Sybil-Homepage-Questionnaire.html`
for the open content questions this build is waiting on from the client.

## Structure

```
src/
  layouts/BaseLayout.astro     nav + footer shell, meta/SEO, theme init
  components/                  Nav, Hero, TrustBar, Differentiators,
                                ModalityPath, CourseCatalog (React island),
                                AudienceSplit, InstructorBio, Footer,
                                BracketFrame (signature visual device),
                                PagePlaceholder (stub-page template)
  content/homepage.ts          all copy/data — single source, TODO(karen)
                                marks everything still pending real content
  pages/                       index, about, courses, program-directors,
                                contact
```

## Content status

Real content (hero copy, bios, testimonials, branding, imagery) is pending
from the client — see the questionnaire in `docs/`. Everything is wired
through `src/content/homepage.ts` so swapping in real copy/assets doesn't
require touching components. Grep the codebase for `TODO(karen)` to find
every pending item.

## Commands

| Command           | Action                                      |
| :----------------- | :------------------------------------------ |
| `npm install`       | Install dependencies                         |
| `npm run dev`       | Dev server at `localhost:4321`               |
| `npm run build`     | Production build to `./dist/`                |
| `npm run preview`   | Preview the production build locally         |
| `npm test`          | Unit tests (Node's built-in runner; Node ≥ 22.18) |

## Environments: staging and production

| | Staging | Production (not live yet) |
|---|---|---|
| URL | https://alphacrewdev.github.io/sybil-homepage/ | https://sybildigitallearning.com |
| Host | GitHub Pages, on every push to `master` | Firebase Hosting, project `sybil-digital-learning-91744` |
| SDL app | https://sybil-digital-staging.web.app | https://app.sybildigitallearning.com |
| Analytics | direct GA4, staging property `G-G9FPSML9BH` | GTM container `GTM-N5B8B2ZC` (carries GA4 `G-J8BGPNBPW3`) |
| Search engines | `noindex` | indexed |

Everything that differs lives in `src/config/environments.ts`: the SDL app address (login, catalog, cart,
buy buttons, the course-ratings feed), the SDL product ids (staging and production ids differ), and the
analytics ids. `PUBLIC_SITE_ENV` picks one (`.env.example`). `npm run build:staging` / `npm run build:prod`
build for one environment and fail if the output contains a value from the other one; a production build
under the Pages subpath is refused.

## Analytics (opt-in)

Each environment loads exactly one analytics path: GTM when it has a container id (the container already
carries the GA4 tag, so direct GA4 never loads alongside it), otherwise direct GA4 (a privacy-safe `page_view`
per page). A cookie card asks first and no Google script loads until the visitor clicks Accept; "Cookie
settings" in the footer changes the choice. Production activation: `docs/GTM-ACTIVATION-CHECKLIST.md`.

## Deploy

**Staging** deploys itself: every push to `master` runs `.github/workflows/deploy.yml` (GitHub Pages).

**Production** is configured but **not deployed** (`firebase.json`, `.firebaserc`): Firebase Hosting, a second
site in the app's project `sybil-digital-learning-91744`, hosting target `homepage` → site
`sybil-digital-learning-www`. Before the first deploy (operator, with access to that project):

1. Create the site once: `npx firebase-tools hosting:sites:create sybil-digital-learning-www --project production`
   (or pick another free site id and change it in `.firebaserc`).
2. Fill the production SDL product ids in `src/config/environments.ts`.
3. Deploy: `npx firebase-tools deploy --only hosting:homepage --project production`. The predeploy step runs
   `npm run build:prod`. The site is then reachable at `https://sybil-digital-learning-www.web.app` for review;
   sybildigitallearning.com keeps serving WordPress until the domain is connected (go-live, DNS at Namecheap).
