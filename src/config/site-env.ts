// The environment this build is for (Astro-only; the values and rules are in ./environments.ts).
import { base } from "../lib/base";
import { ENVIRONMENTS, resolveSiteEnv } from "./environments";

export const siteEnv = ENVIRONMENTS[resolveSiteEnv(import.meta.env.PUBLIC_SITE_ENV, base !== "/")];
