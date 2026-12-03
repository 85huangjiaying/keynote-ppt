#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const schemaPath = path.resolve(process.argv[2] || "frame-props.schema.json");
const propsPath = path.resolve(process.argv[3] || "props.json");
const outputIndex = process.argv.indexOf("--resolved-output");
const outputPath = outputIndex >= 0 && process.argv[outputIndex + 1] ? path.resolve(process.argv[outputIndex + 1]) : null;
if (!fs.existsSync(schemaPath) || !fs.existsSync(propsPath)) {
  console.error("Usage: validate_frame_props.cjs schema.json props.json [--resolved-output resolved.json]");
  process.exit(2);
}

const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
const input = JSON.parse(fs.readFileSync(propsPath, "utf8"));
const errors = [];

function withDefaults(node, value) {
  if (value === undefined && Object.prototype.hasOwnProperty.call(node, "default")) return structuredClone(node.default);
  if (node.type === "object" && value && typeof value === "object" && !Array.isArray(value)) {
    const result = { ...value };
    for (const [key, child] of Object.entries(node.properties || {})) {
      const resolved = withDefaults(child, result[key]);
      if (resolved !== undefined) result[key] = resolved;
    }
    return result;
  }
  if (node.type === "array" && Array.isArray(value) && node.items) return value.map((item) => withDefaults(node.items, item));
  return value;
}

function validate(node, value, location) {
  if (value === undefined) return;
  const type = node.type;
  const typeMatches = type === "object" ? value && typeof value === "object" && !Array.isArray(value)
    : type === "array" ? Array.isArray(value)
      : type === "integer" ? Number.isInteger(value)
        : type === "number" ? typeof value === "number" && Number.isFinite(value)
          : type === "string" ? typeof value === "string"
            : type === "boolean" ? typeof value === "boolean"
              : true;
  if (!typeMatches) {
    errors.push(`${location} must be ${type}`);
    return;
  }
  if (node.enum && !node.enum.some((item) => JSON.stringify(item) === JSON.stringify(value))) errors.push(`${location} is not in enum`);
  if (type === "string") {
    if (node.minLength != null && value.length < node.minLength) errors.push(`${location} is shorter than ${node.minLength}`);
    if (node.maxLength != null && value.length > node.maxLength) errors.push(`${location} exceeds maxLength ${node.maxLength}`);
    if (node.pattern && !new RegExp(node.pattern).test(value)) errors.push(`${location} does not match pattern`);
    if (node.format === "local-asset" && value && (/^(?:https?:|data:)/i.test(value) || !fs.existsSync(path.resolve(path.dirname(propsPath), value)))) {
      errors.push(`${location} must resolve to a local asset`);
    }
  }
  if (type === "number" || type === "integer") {
    if (node.minimum != null && value < node.minimum) errors.push(`${location} is below minimum ${node.minimum}`);
    if (node.maximum != null && value > node.maximum) errors.push(`${location} exceeds maximum ${node.maximum}`);
  }
  if (type === "array") {
    if (node.minItems != null && value.length < node.minItems) errors.push(`${location} has fewer than ${node.minItems} items`);
    if (node.maxItems != null && value.length > node.maxItems) errors.push(`${location} has more than ${node.maxItems} items`);
    if (node.items) value.forEach((item, index) => validate(node.items, item, `${location}[${index}]`));
  }
  if (type === "object") {
    for (const key of node.required || []) if (value[key] === undefined) errors.push(`${location}.${key} is required`);
    if (node.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!Object.prototype.hasOwnProperty.call(node.properties || {}, key)) errors.push(`${location}.${key} is not allowed`);
    }
    for (const [key, child] of Object.entries(node.properties || {})) validate(child, value[key], `${location}.${key}`);
  }
}

if (schema.type !== "object") errors.push("top-level schema.type must be object");
const resolved = withDefaults(schema, input);
validate(schema, resolved, "$props");
if (errors.length) {
  errors.forEach((error) => console.error(`ERROR: ${error}`));
  console.error(`FAILED: ${errors.length} prop schema issue(s)`);
  process.exit(1);
}
if (outputPath) fs.writeFileSync(outputPath, JSON.stringify(resolved, null, 2));
console.log(`PASS: frame props satisfy schema${outputPath ? `; resolved props: ${outputPath}` : ""}`);
