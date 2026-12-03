#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const skillRoot = path.resolve(__dirname, "..");
const input = path.resolve(process.argv[2] || path.join(skillRoot, "references", "method-ledger.json"));
if (!fs.existsSync(input)) {
  console.error(`Method ledger not found: ${input}`);
  process.exit(2);
}

let ledger;
try {
  ledger = JSON.parse(fs.readFileSync(input, "utf8"));
} catch (error) {
  console.error(`Method ledger could not be parsed: ${error.message}`);
  process.exit(1);
}

const errors = [];
const sources = new Set((ledger.source_batches || []).map((source) => source.id));
const ids = new Set();
const requiredStrings = ["id", "problem", "decision", "mechanism", "source_provenance", "destination"];
const requiredLists = ["preconditions", "failure_modes", "verification"];
const forbiddenAcceptedTerms = [
  "公众号", "二维码", "优惠", "抽奖", "引流", "获客", "私域", "接单", "变现", "招聘",
  "插件安装", "快捷工具栏", "购买入口", "社群福利",
];

for (const [index, method] of (ledger.accepted || []).entries()) {
  const label = `Accepted method ${index + 1}`;
  for (const field of requiredStrings) {
    if (typeof method[field] !== "string" || !method[field].trim()) errors.push(`${label} is missing ${field}.`);
  }
  for (const field of requiredLists) {
    if (!Array.isArray(method[field]) || !method[field].length || method[field].some((item) => typeof item !== "string" || !item.trim())) {
      errors.push(`${label} must contain a non-empty ${field} list.`);
    }
  }
  if (ids.has(method.id)) errors.push(`${label} duplicates id \"${method.id}\".`);
  ids.add(method.id);
  if (!sources.has(method.source_provenance)) errors.push(`${label} references unknown source batch \"${method.source_provenance}\".`);
  const destination = path.join(skillRoot, "references", method.destination || "");
  if (!fs.existsSync(destination)) errors.push(`${label} destination does not exist: ${method.destination}.`);
  const acceptedText = JSON.stringify(method);
  const leaked = forbiddenAcceptedTerms.filter((term) => acceptedText.includes(term));
  if (leaked.length) errors.push(`${label} contains filtered promotional/operational term(s): ${leaked.join(", ")}.`);
  if (/(?:必须|固定|统一)[^。；]{0,24}\d+(?:%|px|pt|秒|倍)/.test(acceptedText)) {
    errors.push(`${label} appears to promote a fixed parameter as a universal rule.`);
  }
}

const rejectedIds = new Set((ledger.rejected_categories || []).map((category) => category.id));
for (const required of ["lead-generation", "promotion", "software-operation", "stale-case-facts"]) {
  if (!rejectedIds.has(required)) errors.push(`Rejected category \"${required}\" is missing.`);
}

if (!(ledger.accepted || []).length) errors.push("Method ledger has no accepted methods.");
if (errors.length) {
  console.error("Method ledger validation failed:");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`Method ledger validation passed: ${ledger.accepted.length} accepted method(s), ${ledger.rejected_categories.length} rejected category group(s), ${sources.size} source batch(es).`);
