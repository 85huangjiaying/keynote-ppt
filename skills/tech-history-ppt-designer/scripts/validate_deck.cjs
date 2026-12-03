#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const input = path.resolve(process.argv[2] || "index.html");
if (!fs.existsSync(input)) {
  console.error(`HTML source not found: ${input}`);
  process.exit(2);
}

const html = fs.readFileSync(input, "utf8");
const clean = html.replace(/<!--[\s\S]*?-->/g, "");
const errors = [];
const warnings = [];

const allowedFocus = new Set([
  "type", "image", "chart", "timeline", "diagram", "data", "quote",
  "table", "map", "matrix", "formula", "code", "video", "document",
]);
const allowedDensity = new Set(["speaker-led", "reading-first"]);
const allowedOutputModes = new Set(["A", "B", "C"]);
const allowedDeliveryStages = new Set(["internal-preview", "commercial-final"]);
const allowedTimingPlans = new Set(["declared", "not-applicable"]);
const allowedPanelPolicies = new Set(["strict", "advisory"]);
const allowedCreativeContracts = new Set(["declared"]);
const allowedSemanticVisualizationContracts = new Set(["declared"]);
const allowedMicrocopyPolicies = new Set(["meaning-required"]);
const allowedMicrocopyPurposes = new Set([
  "source", "legal", "object-label", "action-label", "data-label", "navigation", "taxonomy", "required-status",
]);
const allowedSemanticLinePurposes = new Set([
  "relation", "axis", "boundary", "scale", "measurement", "trajectory",
]);
const allowedVisualModels = new Set([
  "concept-geometry", "mechanism-plate", "evidence-view", "quantitative-view",
]);
const allowedHeroAssetModes = new Set([
  "real-evidence", "generated-concept", "custom-illustration",
  "data-hero", "typographic-experiment", "none-justified",
]);
const allowedPriorities = new Set(["must", "support", "optional"]);
const allowedSourceTypes = new Set([
  "project-owned", "user-reference", "generated", "licensed-stock", "public-domain",
]);
const allowedLicenseStatuses = new Set([
  "verified", "project-owned", "project-generated", "public-domain",
  "internal-preview-only", "unverified",
]);
const restrictedLicenseStatuses = new Set(["internal-preview-only", "unverified"]);

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*(['\"])(.*?)\\1`, "i"))?.[2] || "";
const classTokens = (source) => [...source.matchAll(/\bclass=(['"])(.*?)\1/gi)]
  .flatMap((match) => match[2].split(/\s+/).filter(Boolean));
const stripScalar = (value) => value
  .trim()
  .replace(/\s+#.*$/, "")
  .replace(/^(['"])([\s\S]*)\1$/, "$2")
  .trim();

function parseAssetManifest(manifestPath) {
  const text = fs.readFileSync(manifestPath, "utf8");
  if (manifestPath.toLowerCase().endsWith(".json") || /^\s*[\[{]/.test(text)) {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.assets)) throw new Error("manifest must contain an assets array");
    return parsed.assets;
  }

  // Backward-compatible parser for the skill's deliberately flat YAML manifest schema.
  const assets = [];
  let inAssets = false;
  let current = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\t/g, "  ");
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^\s*assets\s*:\s*$/.test(line)) {
      inAssets = true;
      continue;
    }
    if (!inAssets) continue;
    const item = line.match(/^\s*-\s*(?:([A-Za-z_][\w-]*)\s*:\s*(.*))?$/);
    if (item) {
      if (current) assets.push(current);
      current = {};
      if (item[1]) current[item[1]] = stripScalar(item[2] || "");
      continue;
    }
    const field = line.match(/^\s+([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*$/);
    if (current && field) current[field[1]] = stripScalar(field[2]);
  }
  if (current) assets.push(current);
  return assets;
}

function normalizeAssetKey(reference, baseDir) {
  if (!reference) return "";
  if (/^data:/i.test(reference)) return reference;
  if (/^https?:/i.test(reference)) {
    try { return new URL(reference).href; } catch { return reference; }
  }
  const cleanReference = reference.split(/[?#]/)[0];
  return path.resolve(baseDir, cleanReference);
}

function normalizedStages(value) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];
  return value.replace(/^\[|\]$/g, "").split(/[|,]/).map((item) => stripScalar(item)).filter(Boolean);
}

function visualCssUrls(source) {
  const urls = [];
  const fontFaceRanges = [...source.matchAll(/@font-face\s*\{[^}]*\}/gi)]
    .map((match) => ({ start: match.index, end: match.index + match[0].length }));
  for (const match of source.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/gi)) {
    if (fontFaceRanges.some((range) => match.index >= range.start && match.index < range.end)) continue;
    const value = match[1] || match[2] || match[3] || "";
    if (value && !value.startsWith("#")) urls.push(value);
  }
  return urls;
}

function scanHtmlTags(source) {
  const tags = [];
  let index = 0;
  while (index < source.length) {
    const start = source.indexOf("<", index);
    if (start < 0) break;
    if (source.startsWith("<!--", start)) {
      const endComment = source.indexOf("-->", start + 4);
      index = endComment < 0 ? source.length : endComment + 3;
      continue;
    }
    let quote = "";
    let end = start + 1;
    for (; end < source.length; end += 1) {
      const char = source[end];
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'") quote = char;
      else if (char === ">") break;
    }
    if (end >= source.length) break;
    const raw = source.slice(start, end + 1);
    const parsed = raw.match(/^<\s*(\/?)\s*([A-Za-z][\w:-]*)/);
    if (parsed) {
      tags.push({
        raw,
        name: parsed[2].toLowerCase(),
        closing: Boolean(parsed[1]),
        selfClosing: /\/\s*>$/.test(raw),
        start,
        end: end + 1,
      });
      if (!parsed[1] && /^(?:script|style)$/i.test(parsed[2])) {
        const closeStart = source.toLowerCase().indexOf(`</${parsed[2].toLowerCase()}`, end + 1);
        if (closeStart >= 0) {
          const closeEnd = source.indexOf(">", closeStart);
          if (closeEnd >= 0) {
            tags.push({
              raw: source.slice(closeStart, closeEnd + 1),
              name: parsed[2].toLowerCase(),
              closing: true,
              selfClosing: false,
              start: closeStart,
              end: closeEnd + 1,
            });
            index = closeEnd + 1;
            continue;
          }
        }
      }
    }
    index = end + 1;
  }
  return tags;
}

const htmlTags = scanHtmlTags(clean);
const sectionStack = [];
const slideNodes = [];
for (const tag of htmlTags) {
  if (tag.name !== "section") continue;
  if (!tag.closing && !tag.selfClosing) sectionStack.push(tag);
  else if (tag.closing) {
    const opening = sectionStack.pop();
    if (!opening) {
      errors.push("HTML contains an unmatched closing </section> tag.");
      continue;
    }
    if (classTokens(opening.raw).includes("slide")) {
      slideNodes.push({ tag: opening.raw, body: clean.slice(opening.start, tag.end), start: opening.start });
    }
  }
}
if (sectionStack.length) errors.push(`HTML contains ${sectionStack.length} unclosed <section> tag(s).`);
const slides = slideNodes
  .sort((a, b) => a.start - b.start)
  .map((slide, index) => ({ ...slide, index: index + 1 }));
if (!slides.length) errors.push("No <section class=\"slide\"> elements found.");

const mainTag = htmlTags.find((tag) => !tag.closing && tag.name === "main" && classTokens(tag.raw).includes("deck"))?.raw || "";
if (!mainTag) errors.push("Missing <main class=\"deck\">.");

const fontPolicy = attr(mainTag, "data-font-policy");
const fontManifest = attr(mainTag, "data-font-manifest");
const assetManifest = attr(mainTag, "data-asset-manifest");
const requiredFonts = attr(mainTag, "data-required-fonts")
  .split("|")
  .map((name) => name.trim())
  .filter(Boolean);
const canvasWidth = Number(attr(mainTag, "data-canvas-width"));
const canvasHeight = Number(attr(mainTag, "data-canvas-height"));
const aspectRatio = attr(mainTag, "data-aspect-ratio");
const density = attr(mainTag, "data-density");
const outputMode = attr(mainTag, "data-output-mode").toUpperCase();
const deliveryStage = attr(mainTag, "data-delivery-stage");
const timingPlan = attr(mainTag, "data-timing-plan");
const panelPolicy = attr(mainTag, "data-panel-policy");
const creativeContract = attr(mainTag, "data-creative-contract");
const semanticVisualizationContract = attr(mainTag, "data-semantic-visualization-contract");
const microcopyPolicy = attr(mainTag, "data-microcopy-policy");
const heroAssetMode = attr(mainTag, "data-hero-asset-mode");
const heroAssetJustification = attr(mainTag, "data-hero-asset-justification");
const signatureVisual = attr(mainTag, "data-signature-visual");
const rhythmPlan = attr(mainTag, "data-rhythm-plan");
const allowedFontPolicies = new Set(["bundled-ofl", "project-licensed", "system-only-preview"]);

if (!Number.isInteger(canvasWidth) || canvasWidth < 320 || canvasWidth > 10000) {
  errors.push("Deck has an invalid data-canvas-width on <main>.");
}
if (!Number.isInteger(canvasHeight) || canvasHeight < 320 || canvasHeight > 10000) {
  errors.push("Deck has an invalid data-canvas-height on <main>.");
}
if (!aspectRatio) errors.push("Deck is missing data-aspect-ratio on <main>.");
else {
  const ratioParts = aspectRatio.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  if (!ratioParts) errors.push(`Invalid data-aspect-ratio=\"${aspectRatio}\".`);
  else if (Number.isInteger(canvasWidth) && Number.isInteger(canvasHeight)) {
    const declaredRatio = Number(ratioParts[1]) / Number(ratioParts[2]);
    const canvasRatio = canvasWidth / canvasHeight;
    if (Math.abs(declaredRatio - canvasRatio) / canvasRatio > 0.01) {
      errors.push(`Canvas ${canvasWidth}x${canvasHeight} does not match data-aspect-ratio=\"${aspectRatio}\".`);
    }
  }
}

if (!density) errors.push("Deck is missing data-density on <main>.");
else if (!allowedDensity.has(density)) errors.push(`Unsupported data-density=\"${density}\".`);
if (!outputMode) errors.push("Deck is missing data-output-mode on <main>.");
else if (!allowedOutputModes.has(outputMode)) errors.push(`Unsupported data-output-mode=\"${outputMode}\".`);
if (!deliveryStage) errors.push("Deck is missing data-delivery-stage on <main>.");
else if (!allowedDeliveryStages.has(deliveryStage)) errors.push(`Unsupported data-delivery-stage=\"${deliveryStage}\".`);
if (!timingPlan) errors.push("Deck is missing data-timing-plan on <main>.");
else if (!allowedTimingPlans.has(timingPlan)) errors.push(`Unsupported data-timing-plan=\"${timingPlan}\".`);
if (!panelPolicy) errors.push("Deck is missing data-panel-policy on <main>.");
else if (!allowedPanelPolicies.has(panelPolicy)) errors.push(`Unsupported data-panel-policy=\"${panelPolicy}\".`);
if (!creativeContract) errors.push("Deck is missing data-creative-contract on <main>.");
else if (!allowedCreativeContracts.has(creativeContract)) errors.push(`Unsupported data-creative-contract=\"${creativeContract}\".`);
if (!semanticVisualizationContract) errors.push("Deck is missing data-semantic-visualization-contract on <main>.");
else if (!allowedSemanticVisualizationContracts.has(semanticVisualizationContract)) {
  errors.push(`Unsupported data-semantic-visualization-contract=\"${semanticVisualizationContract}\".`);
}
if (!microcopyPolicy) errors.push("Deck is missing data-microcopy-policy on <main>.");
else if (!allowedMicrocopyPolicies.has(microcopyPolicy)) {
  errors.push(`Unsupported data-microcopy-policy=\"${microcopyPolicy}\".`);
}
if (!heroAssetMode) errors.push("Deck is missing data-hero-asset-mode on <main>.");
else if (!allowedHeroAssetModes.has(heroAssetMode)) errors.push(`Unsupported data-hero-asset-mode=\"${heroAssetMode}\".`);
if (heroAssetMode === "none-justified" && !heroAssetJustification) {
  errors.push("data-hero-asset-mode=\"none-justified\" requires data-hero-asset-justification.");
}
if (!signatureVisual) errors.push("Deck is missing data-signature-visual on <main>.");
if (!rhythmPlan) errors.push("Deck is missing data-rhythm-plan on <main>.");
else if (rhythmPlan.split("-").filter(Boolean).length < 3) {
  errors.push("data-rhythm-plan must declare at least three rhythm states separated by hyphens.");
}

if (!fontPolicy) errors.push("Deck is missing data-font-policy on <main>.");
else if (!allowedFontPolicies.has(fontPolicy)) errors.push(`Unsupported data-font-policy=\"${fontPolicy}\".`);
if (!fontManifest) errors.push("Deck is missing data-font-manifest on <main>.");
else if (!fs.existsSync(path.resolve(path.dirname(input), fontManifest))) {
  errors.push(`Font manifest path does not exist: ${fontManifest}.`);
}
if (!requiredFonts.length) errors.push("Deck is missing data-required-fonts on <main>.");
if (fontPolicy === "system-only-preview") {
  warnings.push("Deck uses system-only-preview fonts; this is not a final delivery state.");
}
if (deliveryStage === "commercial-final" && fontPolicy === "system-only-preview") {
  errors.push("commercial-final decks cannot use system-only-preview fonts.");
}

if (fontPolicy === "bundled-ofl") {
  const proprietaryDefaults = [
    "Microsoft YaHei", "微软雅黑", "PingFang SC", "Hiragino Sans", "Songti SC", "STSong",
    "Arial", "Helvetica", "SFMono", "Menlo", "Monaco",
  ];
  const fontDeclarations = [...clean.matchAll(/(?:font-family|font)\s*:\s*([^;}{]+)/gi)]
    .map((match) => match[1])
    .join("\n")
    .toLowerCase();
  const proprietaryHits = proprietaryDefaults.filter((name) => fontDeclarations.includes(name.toLowerCase()));
  if (proprietaryHits.length) {
    errors.push(`bundled-ofl deck references proprietary system font default(s): ${proprietaryHits.join(", ")}.`);
  }
}

const manifestEntries = new Map();
let manifestLoaded = false;
let assetManifestPath = "";
if (!assetManifest) errors.push("Deck is missing data-asset-manifest on <main>.");
else {
  assetManifestPath = path.resolve(path.dirname(input), assetManifest);
  if (!fs.existsSync(assetManifestPath)) {
    errors.push(`Asset manifest path does not exist: ${assetManifest}.`);
  } else {
    try {
      const entries = parseAssetManifest(assetManifestPath);
      manifestLoaded = true;
      entries.forEach((entry, index) => {
        const label = `Asset manifest entry ${index + 1}`;
        if (!entry.file) {
          errors.push(`${label} is missing file.`);
          return;
        }
        if (!allowedSourceTypes.has(entry.source_type)) {
          errors.push(`${label} has unsupported source_type=\"${entry.source_type || ""}\".`);
        }
        if (!allowedLicenseStatuses.has(entry.license_status)) {
          errors.push(`${label} has unsupported license_status=\"${entry.license_status || ""}\".`);
        }
        if (!entry.provenance) errors.push(`${label} is missing provenance.`);
        if (!entry.allowed_use) errors.push(`${label} is missing allowed_use.`);
        const stages = normalizedStages(entry.allowed_stages);
        if (!stages.length || stages.some((stage) => !allowedDeliveryStages.has(stage))) {
          errors.push(`${label} must declare valid allowed_stages.`);
        }
        const key = normalizeAssetKey(entry.file, path.dirname(assetManifestPath));
        if (manifestEntries.has(key)) errors.push(`${label} duplicates asset ${entry.file}.`);
        manifestEntries.set(key, entry);
        if (!/^(?:https?:|data:)/i.test(entry.file)) {
          const assetPath = normalizeAssetKey(entry.file, path.dirname(assetManifestPath));
          if (!fs.existsSync(assetPath)) errors.push(`Manifest asset does not exist: ${entry.file}.`);
        }
      });
    } catch (error) {
      errors.push(`Asset manifest could not be parsed: ${error.message}.`);
    }
  }
}

const usedManifestKeys = new Set();
function verifyAssetReference(reference, sourceType, licenseStatus, label, options = {}) {
  if (!reference) {
    errors.push(`${label} has an empty source.`);
    return;
  }
  if (/^data:/i.test(reference)) {
    if (!options.allowInlineData) errors.push(`${label} uses an inline data URL where a registered asset is required.`);
    if (options.allowInlineData && !options.inlineProvenance) errors.push(`${label} uses inline generated data without data-provenance.`);
    return;
  }
  const key = normalizeAssetKey(reference, path.dirname(input));
  if (!/^https?:/i.test(reference) && !fs.existsSync(key)) errors.push(`${label} source does not exist: ${reference}.`);
  if (!manifestLoaded) return;
  const entry = manifestEntries.get(key);
  if (!entry) {
    errors.push(`${label} is not registered in the asset manifest: ${reference}.`);
    return;
  }
  usedManifestKeys.add(key);
  if (sourceType && entry.source_type !== sourceType) {
    errors.push(`${label} source type conflicts with manifest: HTML=\"${sourceType}\", manifest=\"${entry.source_type}\".`);
  }
  if (licenseStatus && entry.license_status !== licenseStatus) {
    errors.push(`${label} license status conflicts with manifest: HTML=\"${licenseStatus}\", manifest=\"${entry.license_status}\".`);
  }
  if (restrictedLicenseStatuses.has(entry.license_status)) {
    const message = `${label} is restricted to internal preview until rights are verified.`;
    if (deliveryStage === "commercial-final") errors.push(message);
    else warnings.push(message);
  }
  const stages = normalizedStages(entry.allowed_stages);
  if (deliveryStage && stages.length && !stages.includes(deliveryStage)) {
    errors.push(`${label} is not permitted for delivery stage \"${deliveryStage}\".`);
  }
}

const ids = new Set();
const masters = new Set();
const layouts = new Set();
const directions = new Set();
const directionProfiles = [];
const rhythmBeats = new Set();
let zeroPanelSlides = 0;
let revealSlides = 0;

slides.forEach((slide) => {
  const label = `Slide ${slide.index}`;
  const id = attr(slide.tag, "data-slide");
  const layout = attr(slide.tag, "data-layout");
  const master = attr(slide.tag, "data-master");
  const focus = attr(slide.tag, "data-focus");
  const visualModel = attr(slide.tag, "data-visual-model");
  const claimWithoutTitle = attr(slide.tag, "data-claim-without-title");
  const aria = attr(slide.tag, "aria-label");
  const priority = attr(slide.tag, "data-priority");
  const rawDuration = attr(slide.tag, "data-duration-sec");
  const direction = attr(slide.tag, "data-direction");
  const conceptMetaphor = attr(slide.tag, "data-concept-metaphor");
  const materialMedium = attr(slide.tag, "data-material-medium");
  const compositionModel = attr(slide.tag, "data-composition-model");
  const typePersonality = attr(slide.tag, "data-type-personality");
  const directionHeroAssetMode = attr(slide.tag, "data-hero-asset-mode");
  const rhythmBeat = attr(slide.tag, "data-rhythm-beat");

  if (!id) errors.push(`${label}: missing data-slide.`);
  else if (ids.has(id)) errors.push(`${label}: duplicate data-slide=\"${id}\".`);
  else ids.add(id);
  if (!layout) errors.push(`${label}: missing data-layout.`);
  else layouts.add(layout);
  if (!master) errors.push(`${label}: missing data-master.`);
  else masters.add(master);
  if (!focus) errors.push(`${label}: missing data-focus.`);
  else if (!allowedFocus.has(focus)) errors.push(`${label}: unsupported data-focus=\"${focus}\".`);
  if (focus === "diagram") {
    if (!visualModel) errors.push(`${label}: diagram slides require data-visual-model.`);
    else if (!allowedVisualModels.has(visualModel)) errors.push(`${label}: unsupported data-visual-model=\"${visualModel}\".`);
    if (!claimWithoutTitle) errors.push(`${label}: diagram slides require data-claim-without-title.`);
  }
  if (!aria) errors.push(`${label}: missing aria-label.`);
  if (outputMode === "A") {
    if (!direction) errors.push(`${label}: Mode A cover directions require data-direction.`);
    else if (directions.has(direction)) errors.push(`${label}: duplicate data-direction=\"${direction}\".`);
    else directions.add(direction);
    if (!conceptMetaphor) errors.push(`${label}: Mode A directions require data-concept-metaphor.`);
    if (!materialMedium) errors.push(`${label}: Mode A directions require data-material-medium.`);
    if (!compositionModel) errors.push(`${label}: Mode A directions require data-composition-model.`);
    if (!typePersonality) errors.push(`${label}: Mode A directions require data-type-personality.`);
    if (!directionHeroAssetMode) errors.push(`${label}: Mode A directions require data-hero-asset-mode.`);
    else if (!allowedHeroAssetModes.has(directionHeroAssetMode)) {
      errors.push(`${label}: unsupported data-hero-asset-mode=\"${directionHeroAssetMode}\".`);
    }
    if (directionHeroAssetMode === "none-justified" && !attr(slide.tag, "data-hero-asset-justification")) {
      errors.push(`${label}: data-hero-asset-mode=\"none-justified\" requires data-hero-asset-justification.`);
    }
    directionProfiles.push({
      label,
      conceptMetaphor,
      materialMedium,
      compositionModel,
      typePersonality,
    });
  }
  if (rhythmBeat) rhythmBeats.add(rhythmBeat);
  else if (outputMode === "B") errors.push(`${label}: Mode B system previews require data-rhythm-beat.`);

  if (timingPlan === "declared" && !priority) errors.push(`${label}: timing plan requires data-priority.`);
  if (priority && !allowedPriorities.has(priority)) errors.push(`${label}: unsupported data-priority=\"${priority}\".`);
  if (timingPlan === "declared" && !rawDuration) errors.push(`${label}: timing plan requires data-duration-sec.`);
  if (rawDuration) {
    const duration = Number(rawDuration);
    if (!Number.isFinite(duration) || duration <= 0 || duration > 3600) {
      errors.push(`${label}: invalid data-duration-sec=\"${rawDuration}\".`);
    }
  }

  const panels = [...slide.body.matchAll(/\bdata-role=(['"])panel\1/gi)].length;
  if (panels === 0) zeroPanelSlides += 1;
  const panelException = attr(slide.tag, "data-panel-exception");
  if (panels > 2 && !panelException) errors.push(`${label}: ${panels} declared panels exceed the default budget of 2.`);

  const containerLike = new Set(["card", "tile", "widget", "metric-box", "kpi-card", "module-card", "stat-card"]);
  const containerHits = [...new Set(classTokens(slide.body).filter((token) => containerLike.has(token.toLowerCase())))];
  if (containerHits.length) {
    warnings.push(`${label}: container-like class(es) require manual panel review: ${containerHits.join(", ")}.`);
  }

  const geometricMarks = [...slide.body.matchAll(/<[^>]+\bdata-role=(['"])geometric-mark\1[^>]*>/gi)];
  geometricMarks.forEach((match, index) => {
    const meaning = attr(match[0], "data-meaning");
    if (!meaning || /^(decorative|visual-interest|filler)$/i.test(meaning)) {
      errors.push(`${label}: geometric mark ${index + 1} lacks an information-bearing data-meaning.`);
    }
  });

  const openingTags = scanHtmlTags(slide.body).filter((tag) => !tag.closing);
  const microcopyTags = openingTags.filter((tag) => attr(tag.raw, "data-role") === "microcopy");
  microcopyTags.forEach((tag, index) => {
    const purpose = attr(tag.raw, "data-purpose");
    if (!purpose) errors.push(`${label}: microcopy ${index + 1} is missing data-purpose.`);
    else if (!allowedMicrocopyPurposes.has(purpose)) {
      errors.push(`${label}: microcopy ${index + 1} has unsupported data-purpose=\"${purpose}\".`);
    }
  });

  const semanticLineTags = openingTags.filter((tag) => attr(tag.raw, "data-role") === "semantic-line");
  semanticLineTags.forEach((tag, index) => {
    const purpose = attr(tag.raw, "data-purpose");
    const meaning = attr(tag.raw, "data-meaning");
    if (!purpose) errors.push(`${label}: semantic line ${index + 1} is missing data-purpose.`);
    else if (!allowedSemanticLinePurposes.has(purpose)) {
      errors.push(`${label}: semantic line ${index + 1} has unsupported data-purpose=\"${purpose}\".`);
    }
    if (!meaning || /^(decorative|visual-interest|filler)$/i.test(meaning)) {
      errors.push(`${label}: semantic line ${index + 1} lacks an information-bearing data-meaning.`);
    }
  });

  const atmosphereClassNames = new Set([
    "eyebrow", "kicker", "micro-label", "tech-label", "system-label", "field-label", "section-label",
  ]);
  openingTags.forEach((tag) => {
    const atmosphereHits = classTokens(tag.raw).filter((token) => atmosphereClassNames.has(token.toLowerCase()));
    if (!atmosphereHits.length) return;
    const declaredRole = attr(tag.raw, "data-role");
    const declaredPurpose = attr(tag.raw, "data-purpose");
    if (declaredRole !== "microcopy" || !allowedMicrocopyPurposes.has(declaredPurpose)) {
      errors.push(`${label}: atmosphere-style class(es) ${atmosphereHits.join(", ")} require declared, information-bearing microcopy semantics.`);
    }
  });

  const lineClassNames = new Set([
    "rule", "divider", "separator", "underline", "decorative-line", "accent-line", "title-line", "closing-rule", "section-line",
  ]);
  openingTags.forEach((tag) => {
    const lineHits = classTokens(tag.raw).filter((token) => lineClassNames.has(token.toLowerCase()));
    if (!lineHits.length) return;
    const declaredRole = attr(tag.raw, "data-role");
    const declaredPurpose = attr(tag.raw, "data-purpose");
    if (declaredRole !== "semantic-line" || !allowedSemanticLinePurposes.has(declaredPurpose)) {
      errors.push(`${label}: rule-like class(es) ${lineHits.join(", ")} require data-role=\"semantic-line\" and an allowed data-purpose.`);
    }
  });

  const visibleText = slide.body.replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ");
  const fillerPhrases = [
    "FIELD GUIDE", "NEXT STEP", "SYSTEM MAP", "CONTEXT FIELD", "ENGINEERING STACK", "KEY INSIGHT", "FUTURE VISION",
  ];
  const fillerHits = fillerPhrases.filter((phrase) => new RegExp(`\\b${phrase.replace(/\s+/g, "\\s+")}\\b`, "i").test(visibleText));
  if (fillerHits.length) {
    warnings.push(`${label}: visible atmosphere label(s) require manual deletion or exact semantic justification: ${fillerHits.join(", ")}.`);
  }

  const images = [...slide.body.matchAll(/<img\b[^>]*>/gi)];
  images.forEach((match, index) => {
    const imageLabel = `${label}: image ${index + 1}`;
    const src = attr(match[0], "src");
    const sourceType = attr(match[0], "data-source-type");
    const licenseStatus = attr(match[0], "data-license-status");
    if (!attr(match[0], "alt")) errors.push(`${imageLabel} has an empty or missing alt.`);
    if (!attr(match[0], "data-image-slot")) errors.push(`${imageLabel} is missing data-image-slot.`);
    if (!sourceType) errors.push(`${imageLabel} is missing data-source-type.`);
    else if (!allowedSourceTypes.has(sourceType)) errors.push(`${imageLabel} has unsupported data-source-type=\"${sourceType}\".`);
    if (!licenseStatus) errors.push(`${imageLabel} is missing data-license-status.`);
    else if (!allowedLicenseStatuses.has(licenseStatus)) errors.push(`${imageLabel} has unsupported data-license-status=\"${licenseStatus}\".`);
    const isInline = /^data:/i.test(src);
    if (isInline && (sourceType !== "generated" || licenseStatus !== "project-generated")) {
      errors.push(`${imageLabel} inline data URLs require source-type generated and license-status project-generated.`);
    }
    verifyAssetReference(src, sourceType, licenseStatus, imageLabel, {
      allowInlineData: sourceType === "generated" && licenseStatus === "project-generated",
      inlineProvenance: attr(match[0], "data-provenance"),
    });
  });

  const listTags = [...slide.body.matchAll(/<(ul|ol)\b[^>]*>/gi)];
  listTags.forEach((match, index) => {
    if (attr(match[0], "data-role") !== "hierarchy-list") {
      errors.push(`${label}: list ${index + 1} must declare data-role=\"hierarchy-list\".`);
    }
  });
  let listDepth = 0;
  let maximumListDepth = 0;
  const listTokens = [...slide.body.matchAll(/<\/?(?:ul|ol)\b[^>]*>/gi)];
  listTokens.forEach((match) => {
    if (/^<\//.test(match[0])) listDepth = Math.max(0, listDepth - 1);
    else {
      listDepth += 1;
      maximumListDepth = Math.max(maximumListDepth, listDepth);
    }
  });
  if (maximumListDepth > 2) errors.push(`${label}: list hierarchy exceeds the maximum depth of 2.`);
  const listItemCount = [...slide.body.matchAll(/<li\b/gi)].length;
  if (listItemCount > 8) warnings.push(`${label}: ${listItemCount} list items may be too dense for one slide.`);

  const revealTags = [...slide.body.matchAll(/<[^>]+\bdata-reveal-step=(['"])(.*?)\1[^>]*>/gi)];
  const motion = attr(slide.tag, "data-motion");
  if (revealTags.length) {
    revealSlides += 1;
    if (motion !== "progressive-reveal") errors.push(`${label}: reveal elements require data-motion=\"progressive-reveal\".`);
    const steps = new Set();
    revealTags.forEach((match, index) => {
      const rawStep = attr(match[0], "data-reveal-step");
      const step = Number(rawStep);
      if (!Number.isInteger(step) || step < 1) errors.push(`${label}: reveal element ${index + 1} has invalid data-reveal-step=\"${rawStep}\".`);
      else steps.add(step);
      if (!attr(match[0], "data-reveal-group")) errors.push(`${label}: reveal element ${index + 1} is missing data-reveal-group.`);
    });
    const orderedSteps = [...steps].sort((a, b) => a - b);
    const maximumStep = orderedSteps.at(-1) || 0;
    if (maximumStep > 5 && !attr(slide.tag, "data-reveal-exception")) {
      errors.push(`${label}: reveal sequence has ${maximumStep} steps; add a reasoned data-reveal-exception or split the slide.`);
    }
    const expectedSteps = Array.from({ length: maximumStep }, (_, index) => index + 1);
    if (orderedSteps.join(",") !== expectedSteps.join(",")) {
      errors.push(`${label}: reveal steps must be contiguous from 1; found ${orderedSteps.join(", ")}.`);
    }
  } else if (motion === "progressive-reveal") {
    warnings.push(`${label}: data-motion=\"progressive-reveal\" is declared but no reveal elements were found.`);
  }

  const banned = new Set(["frame", "badge", "pill", "orb", "blob", "card"]);
  const hits = [...new Set(classTokens(slide.body).filter((token) => banned.has(token.toLowerCase())))];
  if (hits.length) errors.push(`${label}: banned default decoration class(es): ${hits.join(", ")}.`);
  if (/\b(option\s*[abc]|style\s*option|generated\s*preview|template\s*preview)\b/i.test(slide.body)) {
    warnings.push(`${label}: visible text may expose internal preview/template labels.`);
  }
});

for (const reference of visualCssUrls(clean)) {
  if (/^data:/i.test(reference)) {
    if (!/^data:image\/svg\+xml[,;]/i.test(reference)) {
      errors.push("Inline raster CSS backgrounds are not allowed; register them as manifest assets.");
    }
    continue;
  }
  verifyAssetReference(reference, "", "", `CSS visual asset ${reference}`);
}

if (outputMode === "A" && slides.length !== 3) errors.push(`Mode A requires exactly 3 cover directions; found ${slides.length}.`);
if (outputMode === "A" && layouts.size < 3) errors.push(`Mode A requires 3 genuinely different layout directions; found ${layouts.size}.`);
if (outputMode === "A" && directionProfiles.length === 3) {
  const dimensions = ["conceptMetaphor", "materialMedium", "compositionModel", "typePersonality"];
  for (let left = 0; left < directionProfiles.length; left += 1) {
    for (let right = left + 1; right < directionProfiles.length; right += 1) {
      const a = directionProfiles[left];
      const b = directionProfiles[right];
      const differences = dimensions.filter((dimension) => a[dimension] && b[dimension] && a[dimension] !== b[dimension]).length;
      if (differences < 3) {
        errors.push(`${a.label} and ${b.label}: Mode A directions differ in only ${differences}/4 creative dimensions; at least 3 are required.`);
      }
    }
  }
}
if (outputMode === "B" && slides.length !== 5) errors.push(`Mode B requires exactly 5 system-preview slides; found ${slides.length}.`);
if (outputMode === "B" && rhythmBeats.size < 4) {
  errors.push(`Mode B requires at least 4 distinct data-rhythm-beat values; found ${rhythmBeats.size}.`);
}
if (masters.size > 4 && !attr(mainTag, "data-master-exception")) {
  errors.push(`Deck uses ${masters.size} masters; add a reasoned data-master-exception or reduce them.`);
}
if (slides.length >= 5 && layouts.size < 3 && !attr(mainTag, "data-layout-exception")) {
  errors.push(`Deck has ${slides.length} slides but only ${layouts.size} layout silhouettes.`);
}

const minimumFramelessRatio = density === "reading-first" ? 0.4 : 0.6;
if (slides.length && zeroPanelSlides / slides.length < minimumFramelessRatio) {
  const message = `Only ${zeroPanelSlides}/${slides.length} slides are declared panel-free; ${density || "unknown-density"} decks default to ${Math.round(minimumFramelessRatio * 100)}%.`;
  if (panelPolicy === "strict") errors.push(message);
  else warnings.push(message);
}

if (warnings.length) {
  console.warn("Warnings:");
  warnings.forEach((warning) => console.warn(`- ${warning}`));
}
if (errors.length) {
  console.error("Deck validation failed:");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log(`Deck validation passed: mode ${outputMode}, ${slides.length} slide(s), ${masters.size} master(s), ${layouts.size} layout silhouette(s), ${rhythmBeats.size} rhythm beat(s), ${zeroPanelSlides} declared panel-free slide(s), ${revealSlides} progressive-reveal slide(s), ${usedManifestKeys.size} registered asset(s) used.`);
