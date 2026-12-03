// Build the site for one environment and check the output belongs to it.
//
//   npm run build:staging      → SDL staging, staging GA4 property (served at the site root, for local review)
//   npm run build:prod         → sybildigitallearning.com, live SDL app, the PM's GTM container
//
// The GitHub Pages staging site is built by .github/workflows/deploy.yml (`npm run build` with PUBLIC_SITE_ENV=staging).
// The production build is what Firebase Hosting deploys (firebase.json predeploy). After building, the output is
// scanned so a production build can never ship a staging host or id, and a staging build never a production one.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2];
if (target !== "staging" && target !== "production") {
  console.error('Usage: node scripts/build.mjs <staging|production>');
  process.exit(1);
}

const env = { ...process.env, PUBLIC_SITE_ENV: target };
// The production build is always the real-domain build (site sybildigitallearning.com, base "/").
if (target === "production") delete env.GITHUB_ACTIONS;

// One command string (no user input in it): Windows needs a shell to run npx.
const build = spawnSync("npx astro build", { stdio: "inherit", env, shell: true });
if (build.status !== 0) process.exit(build.status ?? 1);

// Same lists as src/config/environments.ts (PRODUCTION_ONLY / STAGING_ONLY); environments.test.ts keeps the config honest.
const forbidden =
  target === "production"
    ? ["https://sybil-digital-staging.web.app", "G-G9FPSML9BH"]
    : ["https://app.sybildigitallearning.com", "GTM-N5B8B2ZC", "G-J8BGPNBPW3"];

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(html|js|json|xml|txt)$/.test(name)) files.push(path);
  }
})("dist");

const leaks = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const value of forbidden) if (text.includes(value)) leaks.push(`${file}: ${value}`);
}
if (leaks.length) {
  console.error(`\n✗ ${target} build contains values from the other environment:\n  ${leaks.join("\n  ")}`);
  process.exit(1);
}
console.log(`\n✓ ${target} build checked: ${files.length} files, no values from the other environment.`);
