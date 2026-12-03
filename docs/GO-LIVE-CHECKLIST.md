# Go-live checklist: the new homepage on sybildigitallearning.com

Today `sybildigitallearning.com` is still the WordPress site (Sucuri firewall → Namecheap hosting, DNS at
Namecheap). This repo's `master` deploys only the **staging** site, https://alphacrewdev.github.io/sybil-homepage/
(README › Environments). Production is configured (`firebase.json`, `.firebaserc`, `src/config/environments.ts`)
but has never been deployed.

★ = needs the client / PM (Ricky). Nothing below has been done yet.

## 1. Decide who owns production hosting ★
- Host: Firebase Hosting, a second site in the SDL app's project `sybil-digital-learning-91744` (configured).
- Decide who holds access to that project and runs production deploys.

## 2. Create the Firebase site (operator with project access)
- `npx firebase-tools hosting:sites:create sybil-digital-learning-www --project production`
- If that site id is taken, choose another and change it in `.firebaserc`.

## 3. Fill the production SDL product ids
- `src/config/environments.ts` → `production.storefrontIds`.
- The course ids are the same as in staging (SDL lane-4, 2026-12-03).
- The bundle: after SDL's next production release, the client creates bundles themselves in Admin › Catalog
  (requested: "All Courses Bundle", $640 for 6 months, Quiz App included). Use the id **they** create; it may
  differ from staging's `radiology-physics-course-bundle`. ★
- Without ids, the buy buttons keep "Ask about enrollment" and no stars show.

## 4. Settle analytics and privacy ★ (`docs/GTM-ACTIVATION-CHECKLIST.md`)
- [x] Google Ads link: **none** (checked in GA4 Admin → Product links, 2026-12-03), and Google signals is off. The
      cookie card stays on option A (analytics only). Re-check if anyone links Google Ads later.
- [ ] Privacy policy (client's legal text): section 4 refers to a "Cookie Notice" that doesn't exist. A replacement
      sentence (Google Analytics cookies, "Cookie settings" link) is ready on branch `docs/privacy-cookie-sentence`,
      waiting for the client to approve it or review it first. Asked 2026-12-03.
- [ ] The GTM container holds analytics tags only. Any ad tag needs new card wording first.

## 5. Deploy production and review it before the domain moves
- `npx firebase-tools deploy --only hosting:homepage --project production`
  (the predeploy step runs `npm run build:prod`, which refuses staging values).
- Review at `https://sybil-digital-learning-www.web.app`:
  - [ ] pages, buy buttons → `app.sybildigitallearning.com/catalog`, ratings;
  - [ ] the cookie card; nothing loads from Google before Accept;
  - [ ] GTM Preview / Tag Assistant on that URL: one `gtm.js?id=GTM-N5B8B2ZC` after Accept, page views in GA4
        DebugView.

## 6. Check what WordPress does today that the new site doesn't ★
- **WooCommerce:** it still sells. Stop sales and handle open orders and customer accounts first. (The 6 legacy
  self-pay buyers were already moved to SDL production on 2026-12-03.)
- **Quiz App logins:** the legacy Quiz users enter the Quiz App through WordPress links, and Quiz Admin login goes
  through WordPress. A replacement way in must exist before the switch (Quiz/SDL sessions).
- **Email:** WordPress sends WooCommerce emails, contact-form mail and the Quiz "Report an issue" mail through its
  mailer (likely SendGrid). Those stop with WordPress; SendGrid can be cancelled only after the Quiz App sends
  through Resend and WordPress no longer sends.
- **Old links:** `/contact-us/`, `/login/`, `/my-account/` and the old course URLs have stand-in pages here. Check
  every other WordPress page that the Quiz app, emails or other sites link to; add redirects for the ones that
  matter.
- **Contact form:** WordPress form submissions stop. The new form opens the visitor's email app.
- Anything else WordPress serves (downloads, blog posts) needs a new home or a redirect.

## 7. Connect the domain ★ (Namecheap, whoever controls DNS and Sucuri)
- A day before: lower the TTL of the apex and `www` records.
- Firebase console → Hosting → the homepage site → Add custom domain `sybildigitallearning.com` (and `www`).
  Add the verification and A records Firebase gives, replacing the Sucuri / Namecheap ones.
- **Do not change** MX (email), `app.` (SDL app) or any other record.
- Decide what happens to the Sucuri subscription.

## 8. Stop WordPress tracking at the same moment ★
- Remove its GTM and direct gtag, or take WordPress offline, so visits aren't counted twice.

## 9. Check after the switch
- [ ] `https://sybildigitallearning.com` and `www` serve the new site over HTTPS.
- [ ] The cookie card and GTM work (as in step 5); old URLs redirect.
- [ ] Search Console: submit `https://sybildigitallearning.com/sitemap-index.xml`.

## 10. Rollback
- Keep WordPress running, unchanged, for a few weeks.
- If something breaks, put the old DNS records back. With the low TTL from step 7 the change takes minutes.
- Retire WordPress only after that period.
