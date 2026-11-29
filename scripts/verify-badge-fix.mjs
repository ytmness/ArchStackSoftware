import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = "http://localhost:3052";
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts-dark-blue");

console.log("🔍 Verifying badge fix with static text...\n");

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE_URL}/es`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((resolve) => setTimeout(resolve, 5000));

// Verify badge text is visible
const badgeCheck = await page.evaluate(() => {
  const badge = document.querySelector('[class*="inline-flex"][class*="gap-2"][class*="rounded-full"]');
  const textSpan = badge?.querySelector('span:not(.sr-only)');
  const computed = textSpan ? window.getComputedStyle(textSpan) : null;
  
  return {
    text: textSpan?.textContent || null,
    color: computed?.color || null,
    opacity: computed?.opacity || null,
    filter: computed?.filter || null,
    visibility: computed?.visibility || null,
    hasGooeyText: !!badge?.querySelector('svg[aria-hidden="true"]')?.querySelector('filter'),
  };
});

console.log("Badge verification:");
console.log(JSON.stringify(badgeCheck, null, 2));

// Take zoomed screenshot of badge
await page.screenshot({
  path: path.join(__dirname, "../badge-zoom-fixed.png"),
  clip: { x: 580, y: 240, width: 300, height: 60 },
});
console.log("\n✅ Badge zoom saved to badge-zoom-fixed.png\n");

// Take full fold screenshots
console.log("📸 Taking fold screenshots...\n");

await page.screenshot({
  path: path.join(ARTIFACTS_DIR, "home-desktop-1440-fold.png"),
  fullPage: false,
});
console.log("  ✓ home-desktop-1440-fold.png");

await page.close();

// Mobile
const mobilePage = await browser.newPage();
await mobilePage.setViewport({ width: 390, height: 844 });
await mobilePage.goto(`${BASE_URL}/es`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((resolve) => setTimeout(resolve, 5000));

await mobilePage.screenshot({
  path: path.join(ARTIFACTS_DIR, "home-mobile-390-fold.png"),
  fullPage: false,
});
console.log("  ✓ home-mobile-390-fold.png");

await mobilePage.close();
await browser.close();

console.log("\n✅ Verification complete\n");
