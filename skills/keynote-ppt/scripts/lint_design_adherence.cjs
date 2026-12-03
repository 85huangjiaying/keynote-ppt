#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const htmlPath = path.resolve(process.argv[2] || "index.html");
const specPath = path.resolve(process.argv[3] || "design-spec.json");
const strict = process.argv.includes("--strict");
if (!fs.existsSync(htmlPath) || !fs.existsSync(specPath)) {
  console.error("Usage: lint_design_adherence.cjs index.html design-spec.json [--strict]");
  process.exit(2);
}

const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
let source = fs.readFileSync(htmlPath, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/<!--([\s\S]*?)-->/g, "")
  .replace(/url\(\s*["']?data:[\s\S]*?\)\s*;?/gi, "");
const errors = [];
const warnings = [];

function normalizeHex(value) {
  const raw = value.replace(/^#/, "").toUpperCase();
  if (raw.length === 3 || raw.length === 4) return raw.split("").map((char) => char + char).join("");
  return raw;
}

function collectStrings(value, output = []) {
  if (typeof value === "string") output.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collectStrings(item, output));
  return output;
}

const allowedColors = new Set(
  collectStrings(spec.palette || {})
    .concat(spec.exceptions?.colors || [])
    .filter((value) => /^#[0-9a-f]{3,8}$/i.test(value))
    .map(normalizeHex)
    .map((value) => value.slice(0, 6)),
);
for (const match of source.matchAll(/#[0-9a-f]{3,8}\b/gi)) {
  const color = normalizeHex(match[0]);
  if (!allowedColors.has(color.slice(0, 6))) errors.push(`invented color ${match[0]} is not declared in the palette`);
}
for (const match of source.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)/gi)) {
  const channels = match.slice(1, 4).map(Number);
  if (channels.some((value) => value > 255)) {
    errors.push(`invalid RGB color ${match[0]}`);
    continue;
  }
  const color = channels.map((value) => value.toString(16).padStart(2, "0")).join("").toUpperCase();
  if (!allowedColors.has(color)) errors.push(`invented color ${match[0]} (#${color}) is not declared in the palette`);
}

const allowedFamilies = new Set((spec.typography?.families || []).map((value) => String(value).toLowerCase()));
const fontExceptions = new Set((spec.exceptions?.fonts || []).map((value) => String(value).toLowerCase()));
for (const match of source.matchAll(/font-family\s*:\s*([^;}]+)/gi)) {
  if (match[1].includes("var(")) continue;
  for (const family of match[1].split(",").map((value) => value.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean)) {
    const normalized = family.toLowerCase();
    if (!allowedFamilies.has(normalized) && !fontExceptions.has(normalized)) errors.push(`undeclared font family ${family}`);
  }
}
const allowedWeights = new Set((spec.typography?.weights || []).map(Number));
for (const match of source.matchAll(/font-weight\s*:\s*(\d{3})\b/gi)) {
  if (allowedWeights.size && !allowedWeights.has(Number(match[1]))) errors.push(`undeclared font weight ${match[1]}`);
}

const allowedCorners = new Set([...(spec.corners?.allowed_px || []), ...(spec.exceptions?.corners_px || [])].map(Number));
for (const match of source.matchAll(/border-radius\s*:\s*([\d.]+)px\b/gi)) {
  if (allowedCorners.size && !allowedCorners.has(Number(match[1]))) errors.push(`undeclared border-radius ${match[1]}px`);
}

const shadowMatches = [...source.matchAll(/box-shadow\s*:\s*([^;}]+)/gi)].filter((match) => !/^\s*(none|var\()/i.test(match[1]));
if (spec.depth?.allow_box_shadow === false && shadowMatches.length && !spec.exceptions?.shadows) {
  errors.push(`box-shadow is forbidden by depth.mode=${spec.depth?.mode || "flat"}`);
}

const base = Number(spec.spacing?.base_unit_px || 0);
const minimum = Number(spec.spacing?.min_gap_px ?? 0);
const maximum = Number(spec.spacing?.max_gap_px ?? Infinity);
const spacingExceptions = new Set((spec.exceptions?.spacing_px || []).map(Number));
for (const match of source.matchAll(/(?:gap|padding(?:-(?:top|right|bottom|left))?)\s*:\s*([\d.]+)px\b/gi)) {
  const value = Number(match[1]);
  if (spacingExceptions.has(value)) continue;
  if (value !== 0 && (value < minimum || value > maximum)) warnings.push(`spacing ${value}px is outside ${minimum}-${maximum}px`);
  if (base > 0 && Math.abs(value / base - Math.round(value / base)) > 1e-6) warnings.push(`spacing ${value}px is not on the ${base}px grid`);
}

for (const value of spec.dont || []) {
  if (typeof value !== "string" || !value.trim()) errors.push("design spec contains an empty don't rule");
}
for (const value of spec.anti_ai_negative || []) {
  if (typeof value !== "string" || !value.trim()) errors.push("design spec contains an empty anti_ai_negative rule");
}

const uniqueErrors = [...new Set(errors)];
const uniqueWarnings = [...new Set(warnings)];
uniqueErrors.forEach((item) => console.error(`ERROR: ${item}`));
uniqueWarnings.forEach((item) => console.error(`WARN: ${item}`));
if (uniqueErrors.length || (strict && uniqueWarnings.length)) {
  console.error(`FAILED: ${uniqueErrors.length} error(s), ${uniqueWarnings.length} warning(s)`);
  process.exit(1);
}
console.log(`PASS: design adherence checked (${allowedColors.size} colors, ${allowedFamilies.size} font families, ${uniqueWarnings.length} warning(s))`);
