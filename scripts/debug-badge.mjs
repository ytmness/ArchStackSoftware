import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3052";

console.log("🔍 Debugging badge pill on /es...\n");

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE_URL}/es`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((resolve) => setTimeout(resolve, 5000));

// Debug badge element
const badgeDebug = await page.evaluate(() => {
  // Find badge container
  const badge = document.querySelector('[class*="inline-flex"][class*="gap-2"][class*="rounded-full"]');
  
  if (!badge) {
    return { error: "Badge container not found" };
  }

  // Find text container inside badge
  const textContainer = badge.querySelector('div[class*="overflow-hidden"]');
  const srOnly = badge.querySelector('.sr-only');
  
  // Try to find the actual text element (span or gooey text)
  const textSpan = textContainer?.querySelector('span:not(.sr-only)');
  const gooeyContainer = textContainer?.querySelector('[class*="gooey"], svg');
  
  const computed = textSpan ? window.getComputedStyle(textSpan) : null;
  
  return {
    badge: {
      innerHTML: badge.innerHTML,
      classList: Array.from(badge.classList),
    },
    textContainer: {
      exists: !!textContainer,
      innerHTML: textContainer?.innerHTML || null,
      classList: textContainer ? Array.from(textContainer.classList) : null,
    },
    srOnly: {
      exists: !!srOnly,
      text: srOnly?.textContent || null,
    },
    textSpan: {
      exists: !!textSpan,
      innerText: textSpan?.innerText || null,
      textContent: textSpan?.textContent || null,
      classList: textSpan ? Array.from(textSpan.classList) : null,
    },
    computed: computed ? {
      color: computed.color,
      opacity: computed.opacity,
      fontSize: computed.fontSize,
      width: computed.width,
      filter: computed.filter,
      display: computed.display,
      visibility: computed.visibility,
    } : null,
    gooeyContainer: {
      exists: !!gooeyContainer,
      tagName: gooeyContainer?.tagName || null,
    },
  };
});

console.log("Badge Debug Output:");
console.log(JSON.stringify(badgeDebug, null, 2));

// Take a zoomed screenshot of the badge area
await page.screenshot({
  path: "/workspace/archstack/debug-badge-zoom.png",
  clip: { x: 580, y: 240, width: 300, height: 60 }, // Approximate badge position
});

console.log("\n✅ Debug complete. Badge zoom saved to debug-badge-zoom.png");

await browser.close();
