#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

let sharp;
try {
  sharp = require("sharp");
} catch {
  console.error("sharp is required. Load workspace dependencies and set NODE_PATH to the bundled node_modules path.");
  process.exit(2);
}

const referencePath = path.resolve(process.argv[2] || "");
const renderPath = path.resolve(process.argv[3] || "");
const outputDir = path.resolve(process.argv[4] || "reference-comparison");

if (!fs.existsSync(referencePath) || !fs.existsSync(renderPath)) {
  console.error("Usage: compare_reference_render.cjs <reference.png> <render.png> [output-dir]");
  process.exit(2);
}

function summarizePixels(buffer, width, height) {
  const count = width * height;
  let nearBlack = 0;
  let blue = 0;
  let highlight = 0;
  for (let index = 0; index < count; index += 1) {
    const red = buffer[index * 3];
    const green = buffer[index * 3 + 1];
    const blueChannel = buffer[index * 3 + 2];
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blueChannel;
    const chroma = Math.max(red, green, blueChannel) - Math.min(red, green, blueChannel);
    if (luminance < 4) nearBlack += 1;
    if (blueChannel > 110 && blueChannel > red * 1.5 && blueChannel > green * 1.1) blue += 1;
    if (luminance > 180 && chroma < 60) highlight += 1;
  }
  return {
    near_black_ratio: nearBlack / count,
    blue_energy_ratio: blue / count,
    neutral_highlight_ratio: highlight / count,
  };
}

function meanAbsoluteError(left, right) {
  let total = 0;
  for (let index = 0; index < left.length; index += 1) total += Math.abs(left[index] - right[index]);
  return total / left.length / 255;
}

(async () => {
  fs.mkdirSync(outputDir, { recursive: true });
  const referenceMeta = await sharp(referencePath).metadata();
  const renderMeta = await sharp(renderPath).metadata();
  if (referenceMeta.width !== renderMeta.width || referenceMeta.height !== renderMeta.height) {
    console.error(`Canvas mismatch: reference=${referenceMeta.width}x${referenceMeta.height}, render=${renderMeta.width}x${renderMeta.height}.`);
    process.exit(1);
  }

  const width = referenceMeta.width;
  const height = referenceMeta.height;
  const referenceRaw = await sharp(referencePath).removeAlpha().raw().toBuffer();
  const renderRaw = await sharp(renderPath).removeAlpha().raw().toBuffer();
  const referenceBlur = await sharp(referencePath).removeAlpha().blur(10).raw().toBuffer();
  const renderBlur = await sharp(renderPath).removeAlpha().blur(10).raw().toBuffer();
  const referenceStats = summarizePixels(referenceRaw, width, height);
  const renderStats = summarizePixels(renderRaw, width, height);
  const metrics = {
    canvas: { width, height },
    pixel_mae: meanAbsoluteError(referenceRaw, renderRaw),
    blurred_structure_mae: meanAbsoluteError(referenceBlur, renderBlur),
    reference: referenceStats,
    render: renderStats,
    ratio_delta: Object.fromEntries(Object.keys(referenceStats).map((key) => [key, renderStats[key] - referenceStats[key]])),
    interpretation: {
      pixel_mae: "Sensitive to font rasterization and exact texture; use as a regression signal, not a universal quality score.",
      blurred_structure_mae: "Lower values indicate closer large-scale mass, color-field and negative-space placement.",
      ratio_delta: "Use to correct black-field, blue-energy and highlight budgets before polishing details.",
    },
  };

  const referencePng = await sharp(referencePath).png().toBuffer();
  const halfRender = await sharp(renderPath).removeAlpha().ensureAlpha(0.5).png().toBuffer();
  await sharp(referencePng)
    .composite([{ input: halfRender, blend: "over" }])
    .png()
    .toFile(path.join(outputDir, "overlay.png"));
  await sharp(referencePath)
    .composite([{ input: renderPath, blend: "difference" }])
    .png()
    .toFile(path.join(outputDir, "difference.png"));
  fs.writeFileSync(path.join(outputDir, "metrics.json"), JSON.stringify(metrics, null, 2));
  console.log(JSON.stringify(metrics, null, 2));
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
