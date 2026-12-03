// This build's single analytics path, from its environment (Astro-only; the logic is in gtm.ts).
// Staging uses SDL staging's own GA4 property; production uses the PM's GTM container (src/config/environments.ts).
import { siteEnv } from "../../config/site-env";
import { resolveAnalytics } from "./gtm";

export const analyticsSetup = resolveAnalytics({
  gtmId: siteEnv.analytics.gtmContainerId,
  gaId: siteEnv.analytics.gaMeasurementId,
});
