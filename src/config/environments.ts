/**
 * The two places this site is built for, and everything that differs between them.
 *
 *   staging    → https://alphacrewdev.github.io/sybil-homepage/ (GitHub Pages, every push to master)
 *                talks to SDL staging (Firebase project sybil-digital-staging)
 *   production → https://sybildigitallearning.com (Firebase Hosting, project sybil-digital-learning-91744; not live yet)
 *                talks to the live SDL app
 *
 * Chosen at build time by PUBLIC_SITE_ENV (`staging` | `production`). When it is unset, the GitHub Pages build
 * (served under a subpath) is staging and any other build is production. A production build under the Pages
 * subpath is refused, and staging values never appear in a production build (see src/config/site-env.ts and
 * scripts/build.mjs).
 *
 * This file has no Astro/Vite dependencies so it can be unit-tested with `node --test`.
 */

export type SiteEnvName = "staging" | "production";

/** Product slug on this site → its SDL id (a Course id, or a bundle id for the bundle). Bank: no deep link. */
export type StorefrontIds = Record<string, string>;

export interface SiteEnvironment {
  name: SiteEnvName;
  /** The SDL app this site links into: login, catalog, cart, buy buttons, the public course-ratings feed. */
  appUrl: string;
  /** At most one analytics path is used; GTM wins (src/lib/analytics/gtm.ts). Both null: no analytics, no card. */
  analytics: { gtmContainerId: string | null; gaMeasurementId: string | null };
  /**
   * SDL ids for the buy buttons (/catalog?course=<id>, /catalog?bundle=<id>) and the star ratings, taken from
   * SDL Admin › Catalog of THIS environment's SDL project (staging and production ids differ). An empty id keeps
   * the product's "Ask about enrollment" route.
   */
  storefrontIds: StorefrontIds;
  /**
   * Whether this environment's SDL catalog sells the Quiz App (= Core Physics Practice Questions). When true, the
   * question bank's buy button opens /catalog?addon=quiz-app (the catalog scrolls to the Quiz App offer); when false
   * it keeps "Ask about enrollment".
   */
  quizAppInCatalog: boolean;
}

/** The products that can carry an SDL id. Both environments must list exactly these. */
export const STOREFRONT_SLUGS = [
  "radiography-physics",
  "mammography-physics",
  "fluoroscopy-physics",
  "ct-physics",
  "nuclear-medicine",
  "radiation-biology-safety-dose",
  "ultrasound-physics",
  "mri-basic-physics",
  "radiology-physics-course-bundle",
] as const;

const emptyIds = (): StorefrontIds => Object.fromEntries(STOREFRONT_SLUGS.map((s) => [s, ""]));

export const ENVIRONMENTS: Record<SiteEnvName, SiteEnvironment> = {
  staging: {
    name: "staging",
    appUrl: "https://sybil-digital-staging.web.app",
    // SDL staging's own GA4 property (same id as the platform's .env.staging). Never the production property.
    analytics: { gtmContainerId: null, gaMeasurementId: "G-G9FPSML9BH" },
    // SDL staging catalog (backfilled by SDL lane-4, 2026-12-03). The course ids match production; the bundle id was
    // created in staging with a fixed, readable id so production can reuse it. Staging prices are placeholders.
    storefrontIds: {
      "radiography-physics": "llms-course-269352",
      "mammography-physics": "llms-course-269705",
      "fluoroscopy-physics": "llms-course-269309",
      "ct-physics": "llms-course-269753",
      "nuclear-medicine": "llms-course-269895",
      "radiation-biology-safety-dose": "llms-course-269957",
      "ultrasound-physics": "llms-course-269979",
      "mri-basic-physics": "llms-course-270172",
      "radiology-physics-course-bundle": "radiology-physics-course-bundle",
    },
    quizAppInCatalog: true,
  },
  production: {
    name: "production",
    appUrl: "https://app.sybildigitallearning.com",
    // The PM's container; it carries the GA4 tag G-J8BGPNBPW3, so direct GA4 stays off (only one path loads).
    // Takes effect only when a production build is deployed (go-live): docs/GTM-ACTIVATION-CHECKLIST.md.
    analytics: { gtmContainerId: "GTM-N5B8B2ZC", gaMeasurementId: null },
    // TODO(go-live): fill from SDL production Admin › Catalog.
    storefrontIds: emptyIds(),
    // TODO(go-live): true once the production SDL catalog sells the Quiz App (after SDL's RC3 production release).
    quizAppInCatalog: false,
  },
};

/** Ids and hosts that belong to production only; a staging build must never contain them, and vice versa. */
export const PRODUCTION_ONLY = ["https://app.sybildigitallearning.com", "GTM-N5B8B2ZC", "G-J8BGPNBPW3"] as const;
export const STAGING_ONLY = ["https://sybil-digital-staging.web.app", "G-G9FPSML9BH"] as const;

/**
 * PURE: which environment a build is for. An explicit PUBLIC_SITE_ENV wins; otherwise the Pages build (preview,
 * served under a subpath) is staging and anything else is production. Throws on an unknown value, and on a
 * production build under the Pages subpath, so a misconfigured build fails instead of shipping.
 */
export function resolveSiteEnv(value: unknown, preview: boolean): SiteEnvName {
  if (value !== undefined && value !== null && typeof value !== "string") {
    throw new Error(`PUBLIC_SITE_ENV must be "staging" or "production", got "${String(value)}"`);
  }
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  let name: SiteEnvName;
  if (raw === "") name = preview ? "staging" : "production";
  else if (raw === "staging" || raw === "production") name = raw;
  else throw new Error(`PUBLIC_SITE_ENV must be "staging" or "production", got "${String(value)}"`);
  if (preview && name === "production") {
    throw new Error("A production build cannot be served from the GitHub Pages subpath (that site is staging).");
  }
  return name;
}
