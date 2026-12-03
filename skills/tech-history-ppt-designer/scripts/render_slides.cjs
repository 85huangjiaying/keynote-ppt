#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const sharp = require("sharp");

async function prepareAndCheckPage(page) {
  return page.evaluate(async () => {
    document.documentElement.dataset.exportMode = "static";
    document.querySelectorAll("[data-reveal-step]").forEach((element) => {
      element.dataset.visible = "true";
    });
    document.querySelectorAll("video").forEach((video) => {
      video.pause();
      try { video.currentTime = 0; } catch {}
    });
    window.dispatchEvent(new CustomEvent("deck:export-static"));

    await document.fonts.ready;
    const requiredFonts = (document.querySelector("main.deck")?.dataset.requiredFonts || "")
      .split("|")
      .map((name) => name.trim())
      .filter(Boolean);
    const fontFailures = [];
    for (const family of requiredFonts) {
      try {
        const faces = await document.fonts.load(`16px "${family}"`, "文明计算 1843 ABC");
        if (!faces.length || faces.some((face) => face.status !== "loaded")) fontFailures.push(family);
      } catch {
        fontFailures.push(family);
      }
    }

    await Promise.all([...document.images].map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        const timeout = setTimeout(resolve, 10000);
        const done = () => {
          clearTimeout(timeout);
          resolve();
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
    }));
    const imageFailures = [...document.images]
      .filter((img) => !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0)
      .map((img) => img.currentSrc || img.src || "<empty image source>");

    const backgroundUrls = new Set();
    const addUrls = (value) => {
      if (!value || value === "none") return;
      for (const match of value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/gi)) {
        const raw = match[1] || match[2] || match[3] || "";
        if (raw) backgroundUrls.add(new URL(raw, document.baseURI).href);
      }
    };
    const visualUrlProperties = ["backgroundImage", "maskImage", "webkitMaskImage", "borderImageSource", "listStyleImage", "content"];
    for (const element of document.querySelectorAll("*")) {
      for (const pseudo of [null, "::before", "::after"]) {
        const computed = getComputedStyle(element, pseudo);
        for (const property of visualUrlProperties) addUrls(computed[property]);
      }
    }
    const backgroundFailures = [];
    await Promise.all([...backgroundUrls].map((source) => new Promise((resolve) => {
      const probe = new Image();
      const timeout = setTimeout(() => {
        backgroundFailures.push(source);
        resolve();
      }, 10000);
      probe.onload = () => {
        clearTimeout(timeout);
        resolve();
      };
      probe.onerror = () => {
        clearTimeout(timeout);
        backgroundFailures.push(source);
        resolve();
      };
      probe.src = source;
    })));

    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { fontFailures, imageFailures, backgroundFailures };
  });
}

async function inspectSlide(slide, index) {
  return slide.evaluate((root, slideIndex) => {
    const issues = [];
    const rootRect = root.getBoundingClientRect();
    const tolerance = 1.5;
    const hasVisibleMedia = Boolean(root.querySelector("img, svg, canvas, video"));
    const hasText = (root.innerText || "").trim().length >= 3;
    if (!hasText && !hasVisibleMedia && !root.hasAttribute("data-empty-slide-allowed")) {
      issues.push("has no visible text or media");
    }
    if (root.scrollWidth > root.clientWidth + tolerance || root.scrollHeight > root.clientHeight + tolerance) {
      issues.push(`root overflow is ${root.scrollWidth}x${root.scrollHeight} inside ${root.clientWidth}x${root.clientHeight}`);
    }

    const descendants = [...root.querySelectorAll("*")];
    for (const element of descendants) {
      if (element.closest("[data-allow-overflow]") || element.hasAttribute("data-allow-overflow")) continue;
      const tag = element.tagName.toLowerCase();
      if (["script", "style", "defs", "clippath", "filter", "mask", "pattern", "lineargradient", "radialgradient", "stop"].includes(tag)) continue;
      if (element.closest("svg") && tag !== "svg") continue;
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0.5 || rect.height <= 0.5) continue;
      const outside = rect.left < rootRect.left - tolerance
        || rect.top < rootRect.top - tolerance
        || rect.right > rootRect.right + tolerance
        || rect.bottom > rootRect.bottom + tolerance;
      if (outside) {
        const identity = element.id ? `#${element.id}` : element.classList.length ? `.${[...element.classList].slice(0, 2).join(".")}` : tag;
        issues.push(`${identity} exceeds slide bounds`);
      }
    }

    const textSelector = "h1,h2,h3,h4,h5,h6,p,li,figcaption,td,th,[data-qa-text]";
    for (const element of root.querySelectorAll(textSelector)) {
      if (element.closest("[data-allow-overflow]")) continue;
      const style = getComputedStyle(element);
      if (style.display === "inline" || style.display === "none" || style.visibility === "hidden") continue;
      const clipsX = ["hidden", "clip", "auto", "scroll"].includes(style.overflowX);
      const clipsY = ["hidden", "clip", "auto", "scroll"].includes(style.overflowY);
      if (clipsX && element.clientWidth > 0 && element.scrollWidth > element.clientWidth + tolerance) {
        issues.push(`${element.tagName.toLowerCase()} has horizontal text overflow`);
      }
      if (clipsY && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + tolerance) {
        issues.push(`${element.tagName.toLowerCase()} has vertical text overflow`);
      }
    }

    const overlapGroups = new Map();
    for (const element of root.querySelectorAll("[data-qa-no-overlap]")) {
      const group = element.getAttribute("data-qa-no-overlap");
      if (!group) continue;
      if (!overlapGroups.has(group)) overlapGroups.set(group, []);
      overlapGroups.get(group).push(element);
    }
    for (const [group, elements] of overlapGroups) {
      for (let first = 0; first < elements.length; first += 1) {
        const a = elements[first].getBoundingClientRect();
        for (let second = first + 1; second < elements.length; second += 1) {
          const b = elements[second].getBoundingClientRect();
          const overlapWidth = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapHeight = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapWidth > tolerance && overlapHeight > tolerance) {
            issues.push(`data-qa-no-overlap group \"${group}\" contains intersecting elements`);
          }
        }
      }
    }
    return issues.map((issue) => `Slide ${slideIndex}: ${issue}`);
  }, index);
}

async function main() {
  const input = path.resolve(process.argv[2] || "index.html");
  const outDir = path.resolve(process.argv[3] || "slides");
  if (!fs.existsSync(input)) throw new Error(`HTML source not found: ${input}`);

  fs.mkdirSync(outDir, { recursive: true });
  let browser;
  const files = [];
  let canvas;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1680, height: 980 }, deviceScaleFactor: 1 });
    const pageErrors = [];
    const resourceFailures = [];
    const checkedResourceTypes = new Set(["image", "media", "font", "stylesheet", "script"]);
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("requestfailed", (request) => {
      if (checkedResourceTypes.has(request.resourceType())) {
        resourceFailures.push(`${request.resourceType()} ${request.url()}: ${request.failure()?.errorText || "request failed"}`);
      }
    });
    page.on("response", (response) => {
      const request = response.request();
      if (response.status() >= 400 && checkedResourceTypes.has(request.resourceType())) {
        resourceFailures.push(`${request.resourceType()} ${response.url()}: HTTP ${response.status()}`);
      }
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });

    canvas = await page.evaluate(() => {
      const deck = document.querySelector("main.deck");
      return { width: Number(deck?.dataset.canvasWidth), height: Number(deck?.dataset.canvasHeight) };
    });
    if (!Number.isInteger(canvas.width) || !Number.isInteger(canvas.height)) {
      throw new Error("Deck is missing valid data-canvas-width/data-canvas-height values");
    }
    await page.setViewportSize({
      width: Math.max(320, Math.min(canvas.width + 80, 10000)),
      height: Math.max(320, Math.min(canvas.height + 80, 10000)),
    });
    await page.addStyleTag({ content: `
      html[data-export-mode="static"] [data-reveal-step] {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        animation: none !important;
        transition: none !important;
        stroke-dashoffset: 0 !important;
      }
    ` });

    const readiness = await prepareAndCheckPage(page);
    const readinessFailures = [
      readiness.fontFailures.length ? `Required font(s) failed to load: ${readiness.fontFailures.join(", ")}` : "",
      readiness.imageFailures.length ? `Image(s) failed to load: ${readiness.imageFailures.join(", ")}` : "",
      readiness.backgroundFailures.length ? `CSS background image(s) failed to load: ${readiness.backgroundFailures.join(", ")}` : "",
      pageErrors.length ? `Page script error(s): ${pageErrors.join(" | ")}` : "",
      resourceFailures.length ? `Browser resource failure(s): ${[...new Set(resourceFailures)].join(" | ")}` : "",
    ].filter(Boolean);
    if (readinessFailures.length) throw new Error(readinessFailures.join("\n"));

    const slides = page.locator(".slide");
    const count = await slides.count();
    if (!count) throw new Error("No .slide elements found");
    for (let i = 0; i < count; i += 1) {
      const slide = slides.nth(i);
      const issues = await inspectSlide(slide, i + 1);
      if (issues.length) throw new Error(`Browser QA failed:\n${issues.join("\n")}`);
      const file = path.join(outDir, `slide-${String(i + 1).padStart(2, "0")}.png`);
      await slide.screenshot({ path: file, animations: "disabled" });
      const meta = await sharp(file).metadata();
      if (meta.width !== canvas.width || meta.height !== canvas.height) {
        throw new Error(`${path.basename(file)} rendered at ${meta.width}x${meta.height}, expected ${canvas.width}x${canvas.height}`);
      }
      const stats = await sharp(file).stats();
      if (Number.isFinite(stats.entropy) && stats.entropy < 0.005) {
        throw new Error(`${path.basename(file)} is effectively blank (entropy ${stats.entropy.toFixed(5)}).`);
      }
      files.push(file);
    }
  } finally {
    if (browser) await browser.close();
  }

  const cellW = 800;
  const cellH = 450;
  const thumbScale = Math.min(cellW / canvas.width, cellH / canvas.height);
  const thumbW = Math.max(1, Math.round(canvas.width * thumbScale));
  const thumbH = Math.max(1, Math.round(canvas.height * thumbScale));
  const gap = 24;
  const columns = 2;
  const rows = Math.ceil(files.length / columns);
  const width = columns * cellW + (columns + 1) * gap;
  const height = rows * cellH + (rows + 1) * gap;
  const composites = [];
  for (let i = 0; i < files.length; i += 1) {
    const buffer = await sharp(files[i]).resize(thumbW, thumbH).png().toBuffer();
    composites.push({
      input: buffer,
      left: Math.round(gap + (i % columns) * (cellW + gap) + (cellW - thumbW) / 2),
      top: Math.round(gap + Math.floor(i / columns) * (cellH + gap) + (cellH - thumbH) / 2),
    });
  }
  const montage = path.join(outDir, "style-overview.png");
  await sharp({ create: { width, height, channels: 4, background: "#2b2b29" } })
    .composite(composites)
    .png()
    .toFile(montage);
  process.stdout.write(`${files.join("\n")}\n${montage}\n`);
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
