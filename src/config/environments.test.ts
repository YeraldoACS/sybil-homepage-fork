// Run with `npm test` (Node's built-in test runner; Node >= 22.18 strips the TypeScript types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ENVIRONMENTS, PRODUCTION_ONLY, STAGING_ONLY, STOREFRONT_SLUGS, resolveSiteEnv } from "./environments.ts";
import { resolveAnalytics } from "../lib/analytics/gtm.ts";

test("the Pages build is staging and every other build is production, unless PUBLIC_SITE_ENV says otherwise", () => {
  assert.equal(resolveSiteEnv(undefined, true), "staging");
  assert.equal(resolveSiteEnv("", false), "production");
  assert.equal(resolveSiteEnv(" Staging ", false), "staging", "a local build can target SDL staging");
  assert.equal(resolveSiteEnv("production", false), "production");
});

test("a production build under the Pages subpath, or an unknown environment, fails the build", () => {
  assert.throws(() => resolveSiteEnv("production", true), /GitHub Pages/);
  for (const bad of ["prod", "dev", "live", 1]) assert.throws(() => resolveSiteEnv(bad, false), /PUBLIC_SITE_ENV/);
});

test("staging never carries a production id or host, and production never a staging one", () => {
  const staging = JSON.stringify(ENVIRONMENTS.staging);
  const production = JSON.stringify(ENVIRONMENTS.production);
  for (const v of PRODUCTION_ONLY) assert.ok(!staging.includes(v), `staging contains ${v}`);
  for (const v of STAGING_ONLY) assert.ok(!production.includes(v), `production contains ${v}`);
});

test("each environment loads exactly one analytics path", () => {
  assert.deepEqual(resolveAnalytics({ gtmId: ENVIRONMENTS.staging.analytics.gtmContainerId, gaId: ENVIRONMENTS.staging.analytics.gaMeasurementId }), {
    provider: "ga4",
    id: "G-G9FPSML9BH",
  });
  assert.deepEqual(
    resolveAnalytics({ gtmId: ENVIRONMENTS.production.analytics.gtmContainerId, gaId: ENVIRONMENTS.production.analytics.gaMeasurementId }),
    { provider: "gtm", id: "GTM-N5B8B2ZC" },
  );
});

test("both environments list the same products, with empty or well-formed SDL ids", () => {
  for (const env of Object.values(ENVIRONMENTS)) {
    assert.deepEqual(Object.keys(env.storefrontIds).sort(), [...STOREFRONT_SLUGS].sort(), env.name);
    for (const [slug, id] of Object.entries(env.storefrontIds)) {
      assert.ok(id === "" || /^[A-Za-z0-9_-]{1,128}$/.test(id), `${env.name} ${slug}: ${id}`);
    }
    assert.match(env.appUrl, /^https:\/\/[a-z0-9.-]+$/);
    assert.equal(typeof env.quizAppInCatalog, "boolean", env.name);
  }
});
