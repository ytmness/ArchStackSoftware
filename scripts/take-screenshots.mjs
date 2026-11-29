import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = "http://localhost:3052";
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts-grayscale");

await import("fs/promises").then((fs) =>
  fs.mkdir(ARTIFACTS_DIR, { recursive: true })
);

const pages = [
  { path: "/es", name: "home" },
  { path: "/es/services", name: "services" },
];

console.log("🖼️  Taking screenshots...\n");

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
  await desktopPage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 3000));
  await desktopPage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-desktop-1440.png`),
    fullPage: false,
  });
  await desktopPage.close();

  // Mobile 390x844
  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 390, height: 844 });
  await mobilePage.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 3000));
  await mobilePage.screenshot({
    path: path.join(ARTIFACTS_DIR, `${page.name}-mobile-390.png`),
    fullPage: false,
  });
  await mobilePage.close();
}

await browser.close();
console.log("\n✅ Screenshots complete\n");
console.log(`📁 Saved to ${ARTIFACTS_DIR}\n`);
