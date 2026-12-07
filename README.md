# Shinkafan Nupe 2027 — website

React + TypeScript + Vite + Tailwind CSS v4 front end for the campaign of **Alhaji Idris Usman Makanta
(Shinkafan Nupe)**, ADP governorship candidate, Niger State. Works with the Django API in
[`shinkafannupe2027-api`](../shinkafannupe2027-api). Same architecture as the NCM website.

## Run locally

```bash
npm install
cp .env.example .env.local   # points at the API, default http://localhost:8000/api
npm run dev                  # http://localhost:5173
```

Start the API too (see its README) so registration, login and the forms work.
`npm run build` type-checks and builds to `dist/`. `npm run lint` runs oxlint.

## Pages

| Path | Page |
| --- | --- |
| `/` | Home: hero (with the launch countdown until 18 Dec 2026), values, candidate, agenda, supporter card, live supporter numbers, tour, news |
| `/about` | About the candidate |
| `/agenda` | The six-priority agenda (`?p=<slug>` opens one) |
| `/tour` | Campaign tour; signed-in supporters can RSVP |
| `/news`, `/news/:slug` | Newsroom |
| `/gallery` | Photo gallery with lightbox |
| `/get-involved` | Volunteer form + "Be the first to know" sign-up (`/notify` and `#updates` jump to it) |
| `/contact` | Contact form and channels |
| `/join` | 3-step registration with a live card preview, then download / share the card |
| `/login`, `/dashboard` | Supporter login; dashboard with card, details, picture uploads, password |
| `/verify/:id` | Check a membership number |

## How content works

Agenda and news load from the API (edited in the secretariat). If the API can't be reached the site
falls back to the built-in copies in `src/data/content.ts`, so it never renders empty. Tour stops and
gallery photos only come from the API, and show a friendly empty state until the team adds them.

Site-wide details (phone, email, slogan, launch date) live in `src/config.ts`.

**Before launch:** the biography (`src/pages/AboutPage.tsx`) and agenda wording are a starting draft
built only from confirmed facts — replace them with the campaign's own text.

## Structure

- `src/index.css` — ADP design tokens (colours, fonts) and shared component classes
- `src/components/ui.tsx` — page hero, section heading, chips, icons
- `src/components/SupporterCard.tsx` — the 540×340 card exported to PNG
- `src/services/api.ts` — API client (JWT with silent refresh)
- `src/lib/useContent.ts` — live content with built-in fallback
- `src/lib/auth.tsx` — signed-in supporter state
- `src/lib/analytics.ts` — cookie-free first-party analytics sent to the API

## Deploying (Vercel)

`vercel.json` serves the single-page app and sets security headers. Its Content-Security-Policy
allows the API at `https://api.shinkafannupe2027.ng` — change it there if the API lives elsewhere,
along with `VITE_API_URL` in `.env.production`.

The launch page (`shinkafannupe2027-lunch`) stays live on the main domain until you switch the
domain to this project.
