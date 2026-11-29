import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import puppeteer from "puppeteer";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = "http://localhost:3052";
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts");
const LIGHTHOUSE_DIR = path.join(__dirname, "../lighthouse-results");

// Ensure directories exist
await fs.mkdir(ARTIFACTS_DIR, { recursive: true });
await fs.mkdir(LIGHTHOUSE_DIR, { recursive: true });

// Pages to test
const pages = [
  { path: "/es", name: "home" },
  { path: "/es/services", name: "services" },
  { path: "/es/projects", name: "projects" },
];

// Screenshot function
async function takeScreenshots() {
  console.log("🖼️  Taking screenshots...");
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  for (const page of pages) {
    const url = `${BASE_URL}${page.path}`;
    console.log(`  📸 ${page.name} (${url})`);

    // Desktop 1440x900
    const desktopPage = await browser.newPage();
    await desktopPage.setViewport({ width: 1440, height: 900 });
    await desktopPage.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await desktopPage.screenshot({
      path: path.join(ARTIFACTS_DIR, `${page.name}-desktop-1440.png`),
      fullPage: false,
    });
    await desktopPage.close();

    // Mobile 390x844
    const mobilePage = await browser.newPage();
    await mobilePage.setViewport({ width: 390, height: 844 });
    await mobilePage.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await mobilePage.screenshot({
      path: path.join(ARTIFACTS_DIR, `${page.name}-mobile-390.png`),
      fullPage: false,
    });
    await mobilePage.close();
  }

  await browser.close();
  console.log("✅ Screenshots complete\n");
}

// Lighthouse function
async function runLighthouse(url, formFactor, name) {
  console.log(`  🔍 Running Lighthouse ${formFactor} on ${name}...`);

  const chrome = await chromeLauncher.launch({
    chromeFlags: ["--headless", "--no-sandbox", "--disable-setuid-sandbox"],
  });

  const options = {
    logLevel: "error",
    output: ["json", "html"],
    onlyCategories: ["performance"],
    port: chrome.port,
    formFactor,
    screenEmulation: {
      mobile: formFactor === "mobile",
      width: formFactor === "mobile" ? 390 : 1440,
      height: formFactor === "mobile" ? 844 : 900,
      deviceScaleFactor: formFactor === "mobile" ? 2 : 1,
    },
    throttling:
      formFactor === "mobile"
        ? {
            rttMs: 150,
            throughputKbps: 1638.4,
            cpuSlowdownMultiplier: 4,
          }
        : {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1,
          },
  };

  const runnerResult = await lighthouse(url, options);

  await chrome.kill();

  // Save reports
  const baseName = `${name}-${formFactor}`;
  await fs.writeFile(
    path.join(LIGHTHOUSE_DIR, `${baseName}.json`),
    runnerResult.report[0]
  );
  await fs.writeFile(
    path.join(LIGHTHOUSE_DIR, `${baseName}.html`),
    runnerResult.report[1]
  );

  // Extract key metrics
  const { lhr } = runnerResult;
  const perf = lhr.categories.performance.score * 100;
  const metrics = lhr.audits;
  const fcp = metrics["first-contentful-paint"].numericValue;
  const lcp = metrics["largest-contentful-paint"].numericValue;
  const tbt = metrics["total-blocking-time"].numericValue;
  const cls = metrics["cumulative-layout-shift"].numericValue;
  const si = metrics["speed-index"].numericValue;

  // Page weight
  const networkRequests = metrics["network-requests"].details.items || [];
  const transferSize = networkRequests.reduce(
    (sum, req) => sum + (req.transferSize || 0),
    0
  );

  return {
    name,
    formFactor,
    perf: Math.round(perf),
    fcp: Math.round(fcp),
    lcp: Math.round(lcp),
    tbt: Math.round(tbt),
    cls: cls.toFixed(3),
    si: Math.round(si),
    weight: Math.round(transferSize / 1024),
    requests: networkRequests.length,
  };
}

// Main execution
(async () => {
  console.log("🚀 Starting Lighthouse and screenshots...\n");

  await takeScreenshots();

  console.log("⚡ Running Lighthouse tests...\n");

  const results = [];

  for (const page of pages.slice(0, 2)) {
    // Only /es and /es/services
    const url = `${BASE_URL}${page.path}`;

    const mobileResult = await runLighthouse(url, "mobile", page.name);
    results.push(mobileResult);

    const desktopResult = await runLighthouse(url, "desktop", page.name);
    results.push(desktopResult);
  }

  // Print results table
  console.log("\n📊 Lighthouse Results:\n");
  console.log(
    "| Page | Form Factor | Perf | FCP | LCP | TBT | CLS | SI | Weight (KB) | Requests |"
  );
  console.log(
    "|------|-------------|------|-----|-----|-----|-----|-------|-------------|----------|"
  );

  for (const r of results) {
    console.log(
      `| ${r.name.padEnd(8)} | ${r.formFactor.padEnd(11)} | ${r.perf} | ${r.fcp} | ${r.lcp} | ${r.tbt} | ${r.cls} | ${r.si} | ${r.weight} | ${r.requests} |`
    );
  }

  console.log(
    "\n✅ All tests complete. Reports saved to lighthouse-results/"
  );
  console.log(`📁 Screenshots saved to artifacts/\n`);

  // Check success criteria
  const failures = results.filter((r) => {
    if (r.formFactor === "mobile") {
      return r.perf < 90 || parseFloat(r.cls) >= 0.1;
    }
    return false;
  });

  if (failures.length > 0) {
    console.log("⚠️  Some mobile pages did not meet criteria:");
    failures.forEach((f) => {
      console.log(
        `  - ${f.name}: Perf=${f.perf} (need ≥90), CLS=${f.cls} (need <0.1)`
      );
    });
    process.exit(1);
  } else {
    console.log("🎉 All pages meet success criteria!\n");
  }
})();
