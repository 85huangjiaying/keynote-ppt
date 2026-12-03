#!/usr/bin/env node

const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const { fileURLToPath, pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const sharp = require("sharp");

function sha256File(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

async function applyPropsToPage(page, props) {
  if (!props) return { applied: [], missing: [] };
  return page.evaluate((values) => {
    const applied = [];
    const missing = [];
    for (const [id, value] of Object.entries(values)) {
      const elements = [...document.querySelectorAll(`[data-prop-id="${CSS.escape(id)}"]`)];
      if (!elements.length) {
        missing.push(id);
        continue;
      }
      for (const element of elements) {
        const kind = element.dataset.propKind || "text";
        if (kind === "text") {
          element.textContent = value == null ? "" : String(value);
        } else if (kind === "image-src") {
          if (!(element instanceof HTMLImageElement)) throw new Error(`data-prop-kind=image-src requires <img>: ${id}`);
          const fallback = document.querySelector(`[data-fallback-for="${CSS.escape(id)}"]`);
          if (value == null || String(value).trim() === "") {
            element.hidden = true;
            element.removeAttribute("src");
            if (fallback) fallback.hidden = false;
          } else {
            element.hidden = false;
            element.src = String(value);
            if (fallback) fallback.hidden = true;
          }
        } else if (kind === "alt") {
          element.setAttribute("alt", value == null ? "" : String(value));
        } else {
          throw new Error(`Unsupported data-prop-kind "${kind}" for ${id}`);
        }
      }
      applied.push(id);
    }
    return { applied, missing };
  }, props);
}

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
    const fontChecks = [];
    for (const fontSpec of requiredFonts) {
      const match = fontSpec.match(/^(.*?)(?:@(\d{3}(?:,\d{3})*))?$/);
      const family = match?.[1]?.trim() || fontSpec;
      const weights = match?.[2] ? match[2].split(",") : ["400"];
      for (const weight of weights) {
        try {
          const faces = await document.fonts.load(`${weight} 16px "${family}"`, "文明计算 1843 ABC");
          const loaded = Boolean(faces.length) && faces.every((face) => face.status === "loaded");
          fontChecks.push({ family, weight: Number(weight), loaded });
          if (!loaded) fontFailures.push(`${family}@${weight}`);
        } catch {
          fontChecks.push({ family, weight: Number(weight), loaded: false });
          fontFailures.push(`${family}@${weight}`);
        }
      }
    }

    const activeImages = [...document.images].filter((img) => {
      const style = getComputedStyle(img);
      return !img.hidden && style.display !== "none" && style.visibility !== "hidden";
    });
    await Promise.all(activeImages.map((img) => {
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
    const imageFailures = activeImages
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

    const stylesheetUrls = new Set();
    const addStylesheetUrls = (value) => {
      if (!value) return;
      for (const match of value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/gi)) {
        const raw = match[1] || match[2] || match[3] || "";
        if (raw && !raw.startsWith("data:")) stylesheetUrls.add(new URL(raw, document.baseURI).href);
      }
    };
    for (const sheet of document.styleSheets) {
      if (sheet.href) stylesheetUrls.add(sheet.href);
      try {
        for (const rule of sheet.cssRules || []) addStylesheetUrls(rule.cssText);
      } catch {}
    }

    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const resourceUrls = [...new Set([
      ...activeImages.map((img) => img.currentSrc || img.src).filter(Boolean),
      ...backgroundUrls,
      ...stylesheetUrls,
      ...performance.getEntriesByType("resource").map((entry) => entry.name).filter(Boolean),
    ])].sort();
    return { fontFailures, fontChecks, imageFailures, backgroundFailures, resourceUrls };
  });
}

async function inspectSlide(slide, index) {
  return slide.evaluate((root, slideIndex) => {
    const issues = [];
    const rootRect = root.getBoundingClientRect();
    const tolerance = 1.5;
    const identity = (element) => element.id
      ? `#${element.id}`
      : element.classList?.length
        ? `.${[...element.classList].slice(0, 2).join(".")}`
        : element.tagName?.toLowerCase() || ".slide";
    const bbox = (rect) => ({
      x: Math.max(0, rect.left - rootRect.left),
      y: Math.max(0, rect.top - rootRect.top),
      width: Math.max(1, Math.min(rootRect.width, rect.right - rootRect.left) - Math.max(0, rect.left - rootRect.left)),
      height: Math.max(1, Math.min(rootRect.height, rect.bottom - rootRect.top) - Math.max(0, rect.top - rootRect.top)),
    });
    const addIssue = (element, message, customRect) => {
      const rect = customRect || element?.getBoundingClientRect?.() || rootRect;
      issues.push({ slide: slideIndex, selector: identity(element || root), message, bbox: bbox(rect) });
    };
    const hasVisibleMedia = Boolean(root.querySelector("img, svg, canvas, video"));
    const hasText = (root.innerText || "").trim().length >= 3;
    if (!hasText && !hasVisibleMedia && !root.hasAttribute("data-empty-slide-allowed")) {
      addIssue(root, "has no visible text or media");
    }
    if (root.scrollWidth > root.clientWidth + tolerance || root.scrollHeight > root.clientHeight + tolerance) {
      addIssue(root, `root overflow is ${root.scrollWidth}x${root.scrollHeight} inside ${root.clientWidth}x${root.clientHeight}`);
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
        addIssue(element, "exceeds slide bounds");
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
        addIssue(element, "has horizontal text overflow");
      }
      if (clipsY && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + tolerance) {
        addIssue(element, "has vertical text overflow");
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
            const union = {
              left: Math.min(a.left, b.left),
              top: Math.min(a.top, b.top),
              right: Math.max(a.right, b.right),
              bottom: Math.max(a.bottom, b.bottom),
            };
            addIssue(elements[first], `data-qa-no-overlap group \"${group}\" contains intersecting elements`, union);
          }
        }
      }
    }
    return issues;
  }, index);
}

async function main() {
  const input = path.resolve(process.argv[2] || "index.html");
  const outDir = path.resolve(process.argv[3] || "slides");
  const propsPath = process.argv[4] ? path.resolve(process.argv[4]) : null;
  if (!fs.existsSync(input)) throw new Error(`HTML source not found: ${input}`);
  if (propsPath && !fs.existsSync(propsPath)) throw new Error(`Props JSON not found: ${propsPath}`);
  const props = propsPath ? JSON.parse(fs.readFileSync(propsPath, "utf8")) : null;

  fs.mkdirSync(outDir, { recursive: true });
  let browser;
  const files = [];
  let canvas;
  let readiness;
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
    const propResult = await applyPropsToPage(page, props);
    if (propResult.missing.length) {
      throw new Error(`Props reference missing data-prop-id target(s): ${propResult.missing.join(", ")}`);
    }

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

    readiness = await prepareAndCheckPage(page);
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
      if (issues.length) {
        const full = path.join(outDir, `qa-failure-slide-${String(i + 1).padStart(2, "0")}.png`);
        await slide.screenshot({ path: full, animations: "disabled" });
        const findings = [];
        for (let findingIndex = 0; findingIndex < issues.length; findingIndex += 1) {
          const issue = issues[findingIndex];
          const padding = 24;
          const left = Math.min(canvas.width - 1, Math.max(0, Math.floor(issue.bbox.x - padding)));
          const top = Math.min(canvas.height - 1, Math.max(0, Math.floor(issue.bbox.y - padding)));
          const width = Math.max(1, Math.min(canvas.width - left, Math.ceil(issue.bbox.width + padding * 2)));
          const height = Math.max(1, Math.min(canvas.height - top, Math.ceil(issue.bbox.height + padding * 2)));
          const crop = path.join(outDir, `qa-finding-${String(i + 1).padStart(2, "0")}-${String(findingIndex + 1).padStart(2, "0")}.png`);
          await sharp(full).extract({ left, top, width, height }).png().toFile(crop);
          findings.push({ ...issue, full_page: path.basename(full), crop: path.basename(crop) });
        }
        fs.writeFileSync(path.join(outDir, "qa-findings.json"), JSON.stringify({ source: input, findings }, null, 2));
        throw new Error(`Browser QA failed:\n${findings.map((issue) => `Slide ${issue.slide} ${issue.selector}: ${issue.message} [crop ${issue.crop}]`).join("\n")}`);
      }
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
  const montageMeta = await sharp(montage).metadata();
  const renderedAt = new Date().toISOString();
  const networkResourceUrls = (readiness?.resourceUrls || []).filter((url) => /^https?:/i.test(url));
  const localResourceHashes = [];
  for (const url of readiness?.resourceUrls || []) {
    if (!url.startsWith("file:")) continue;
    try {
      const file = fileURLToPath(url);
      if (fs.statSync(file).isFile()) localResourceHashes.push({ path: file, sha256: sha256File(file) });
    } catch {}
  }
  const evidence = {
    schema_version: 1,
    renderer: "render_slides.cjs@v21",
    rendered_at: renderedAt,
    deterministic_inputs: networkResourceUrls.length === 0,
    static_resolved_state: true,
    fonts_ready: readiness?.fontFailures?.length === 0,
    images_ready: readiness?.imageFailures?.length === 0 && readiness?.backgroundFailures?.length === 0,
    font_checks: readiness?.fontChecks || [],
    network_resource_urls: networkResourceUrls,
    local_resource_hashes: localResourceHashes,
    source: input,
    source_sha256: sha256File(input),
    props_source: propsPath,
    props_sha256: propsPath ? sha256File(propsPath) : null,
    canvas,
    contact_sheet: {
      path: path.basename(montage),
      width: montageMeta.width,
      height: montageMeta.height,
      sha256: sha256File(montage),
    },
    slides: await Promise.all(files.map(async (file, pageIndex) => {
      const meta = await sharp(file).metadata();
      return {
        page: pageIndex + 1,
        path: path.basename(file),
        width: meta.width,
        height: meta.height,
        sha256: sha256File(file),
      };
    })),
  };
  const evidencePath = path.join(outDir, "render-evidence.json");
  fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
  process.stdout.write(`${files.join("\n")}\n${montage}\n${evidencePath}\n`);
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
