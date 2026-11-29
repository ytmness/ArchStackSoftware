import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = "http://localhost:3052";
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts-dark-blue");

console.log("🖼️  Retaking /es fold screenshots (badge fix, 5s wait)...\n");

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const url = `${BASE_URL}/es`;

// Desktop 1440x900 - fold only
console.log(`  📸 home-desktop-1440-fold.png`);
const desktopFoldPage = await browser.newPage();
await desktopFoldPage.setViewport({ width: 1440, height: 900 });
await desktopFoldPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((resolve) => setTimeout(resolve, 5000));
await desktopFoldPage.screenshot({
  path: path.join(ARTIFACTS_DIR, "home-desktop-1440-fold.png"),
  fullPage: false,
});
await desktopFoldPage.close();

// Mobile 390x844 - fold only
console.log(`  📸 home-mobile-390-fold.png`);
const mobileFoldPage = await browser.newPage();
await mobileFoldPage.setViewport({ width: 390, height: 844 });
await mobileFoldPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((resolve) => setTimeout(resolve, 5000));
await mobileFoldPage.screenshot({
  path: path.join(ARTIFACTS_DIR, "home-mobile-390-fold.png"),
  fullPage: false,
});
await mobileFoldPage.close();

await browser.close();
console.log("\n✅ Badge fix screenshots complete\n");
