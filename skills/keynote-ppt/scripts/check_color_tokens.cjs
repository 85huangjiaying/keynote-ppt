#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const input = path.resolve(process.argv[2] || "palette.json");
if (!fs.existsSync(input)) {
  console.error(`Palette file not found: ${input}`);
  process.exit(2);
}

function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function compand(value) {
  return value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
}

function oklchToRgb([lightness, chroma, hue]) {
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const lPrime = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = lightness - 0.0894841775 * a - 1.291485548 * b;
  const l = lPrime ** 3;
  const m = mPrime ** 3;
  const s = sPrime ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const inGamut = linear.every((channel) => channel >= -1e-7 && channel <= 1.0000001);
  return { rgb: linear.map((channel) => clamp(compand(clamp(channel)))), linear, inGamut };
}

function parseHex(value) {
  const normalized = value.replace(/^#/, "");
  const full = normalized.length === 3 ? normalized.split("").map((char) => char + char).join("") : normalized;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`invalid hex color \"${value}\"`);
  return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
}

function parseOklch(value) {
  if (Array.isArray(value) && value.length === 3) return value.map(Number);
  if (typeof value === "string") {
    const match = value.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i);
    if (match) {
      const lightness = value.includes("%") ? Number(match[1]) / 100 : Number(match[1]);
      return [lightness, Number(match[2]), Number(match[3])];
    }
  }
  throw new Error(`invalid OKLCH value ${JSON.stringify(value)}`);
}

function toHex(rgb) {
  return `#${rgb.map((channel) => Math.round(clamp(channel) * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function linearize(channel) {
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function luminance(rgb) {
  const [red, green, blue] = rgb.map(linearize);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first, second) {
  const lighter = Math.max(luminance(first), luminance(second));
  const darker = Math.min(luminance(first), luminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

let palette;
try {
  palette = JSON.parse(fs.readFileSync(input, "utf8"));
} catch (error) {
  console.error(`Palette JSON could not be parsed: ${error.message}`);
  process.exit(1);
}

if (!palette.tokens || typeof palette.tokens !== "object" || Array.isArray(palette.tokens)) {
  console.error("Palette must contain a tokens object.");
  process.exit(1);
}

const errors = [];
const resolved = new Map();
for (const [name, token] of Object.entries(palette.tokens)) {
  try {
    if (typeof token === "string" && token.startsWith("#")) {
      const rgb = parseHex(token);
      resolved.set(name, { rgb, hex: toHex(rgb), derived: false, inGamut: true });
      continue;
    }
    const value = token && typeof token === "object" && !Array.isArray(token) ? token.oklch : token;
    const converted = oklchToRgb(parseOklch(value));
    resolved.set(name, { rgb: converted.rgb, hex: toHex(converted.rgb), derived: true, inGamut: converted.inGamut });
    if (!converted.inGamut) errors.push(`Token \"${name}\" is outside sRGB gamut.`);
  } catch (error) {
    errors.push(`Token \"${name}\": ${error.message}.`);
  }
}

for (const pair of palette.contrast_pairs || []) {
  const foreground = resolved.get(pair.foreground);
  const background = resolved.get(pair.background);
  const minimum = Number(pair.minimum ?? 4.5);
  if (!foreground || !background) {
    errors.push(`Contrast pair references missing token(s): ${pair.foreground} / ${pair.background}.`);
    continue;
  }
  if (!Number.isFinite(minimum) || minimum <= 0) {
    errors.push(`Contrast pair has invalid minimum: ${JSON.stringify(pair.minimum)}.`);
    continue;
  }
  const ratio = contrast(foreground.rgb, background.rgb);
  if (ratio + 1e-6 < minimum) {
    errors.push(`Contrast ${pair.foreground} / ${pair.background} is ${ratio.toFixed(2)}:1, below ${minimum}:1.`);
  }
}

for (const [name, token] of resolved) {
  process.stdout.write(`${name}\t${token.hex}\t${token.derived ? "OKLCH-derived" : "direct"}\t${token.inGamut ? "sRGB" : "out-of-gamut"}\n`);
}
if (errors.length) {
  console.error("Color token validation failed:");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
process.stdout.write(`Color token validation passed: ${resolved.size} token(s), ${(palette.contrast_pairs || []).length} contrast pair(s).\n`);
