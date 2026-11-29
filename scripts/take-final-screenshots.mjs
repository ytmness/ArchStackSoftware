import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = "http://localhost:3052";
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts-grayscale-final");

await fs.mkdir(ARTIFACTS_DIR, { recursive: true });

const pages = [
  { path: "/es", name: "home" },
  { path: "/es/services", name: "services" },
];

console.log("🖼️  Taking FINAL screenshots (waiting for animations to settle)...\n");

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

for (const page of pages) {
  const url = `${BASE_URL}${page.path}`;
  console.log(`  📸 ${page.name} (${url})`);

  // Desktop 1440x900 - fold
  const desktopFoldPage = await browser.newPage();
  await desktopFoldPage.setViewport({ width: 1440, height: 900 });
  await desktopFoldPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5s for animations
  await desktopFoldPage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-desktop-1440-fold.png`),
    fullPage: false,
  });
  await desktopFoldPage.close();

  // Desktop 1440 - full page
  const desktopFullPage = await browser.newPage();
  await desktopFullPage.setViewport({ width: 1440, height: 900 });
  await desktopFullPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 5000));
  await desktopFullPage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-desktop-1440-full.png`),
    fullPage: true,
  });
  await desktopFullPage.close();

  // Mobile 390x844 - fold
  const mobileFoldPage = await browser.newPage();
  await mobileFoldPage.setViewport({ width: 390, height: 844 });
  await mobileFoldPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 5000));
  await mobileFoldPage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-mobile-390-fold.png`),
    fullPage: false,
  });
  await mobileFoldPage.close();

  // Mobile 390 - full page
  const mobileFullPage = await browser.newPage();
  await mobileFullPage.setViewport({ width: 390, height: 844 });
  await mobileFullPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 5000));
  await mobileFullPage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-mobile-390-full.png`),
    fullPage: true,
  });
  await mobileFullPage.close();
}

await browser.close();
console.log("\n✅ Final screenshots complete\n");
console.log(`📁 Saved to ${ARTIFACTS_DIR}\n`);

// List files
const files = await fs.readdir(ARTIFACTS_DIR);
console.log("Files created:");
files.forEach((f) => console.log(`  - ${f}`));
