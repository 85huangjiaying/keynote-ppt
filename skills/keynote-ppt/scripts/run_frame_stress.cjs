#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const defaultSource = path.resolve(process.argv[2] || "index.html");
const matrixPath = path.resolve(process.argv[3] || "frame-stress.json");
const outputRoot = path.resolve(process.argv[4] || "stress-output");
if (!fs.existsSync(defaultSource) || !fs.existsSync(matrixPath)) {
  console.error("Usage: run_frame_stress.cjs index.html frame-stress.json stress-output");
  process.exit(2);
}

const matrix = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
if (!Array.isArray(matrix.cases) || !matrix.cases.length) throw new Error("frame stress matrix must contain a non-empty cases array");
fs.mkdirSync(outputRoot, { recursive: true });
const renderer = path.join(__dirname, "render_slides.cjs");
const propsValidator = path.join(__dirname, "validate_frame_props.cjs");
const schemaPath = matrix.schema ? path.resolve(path.dirname(matrixPath), matrix.schema) : null;
if (schemaPath && !fs.existsSync(schemaPath)) throw new Error(`frame props schema not found: ${schemaPath}`);
const seen = new Set();
const results = [];

for (const testCase of matrix.cases) {
  const id = String(testCase.id || "").trim();
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(id)) throw new Error(`invalid case id: ${JSON.stringify(id)}`);
  if (seen.has(id)) throw new Error(`duplicate case id: ${id}`);
  seen.add(id);
  const caseDir = path.join(outputRoot, id);
  fs.mkdirSync(caseDir, { recursive: true });
  const propsFile = path.join(caseDir, "props.json");
  fs.writeFileSync(propsFile, JSON.stringify(testCase.props || {}, null, 2));
  let renderPropsFile = propsFile;
  if (schemaPath) {
    const resolvedPropsFile = path.join(caseDir, "resolved-props.json");
    const validation = spawnSync(process.execPath, [propsValidator, schemaPath, propsFile, "--resolved-output", resolvedPropsFile], { encoding: "utf8" });
    if (validation.status !== 0) {
      results.push({
        id,
        source: testCase.source || defaultSource,
        ok: false,
        exit_code: validation.status,
        stdout: validation.stdout.trim(),
        stderr: validation.stderr.trim(),
        evidence: null,
      });
      continue;
    }
    renderPropsFile = resolvedPropsFile;
  }
  const source = testCase.source
    ? path.resolve(path.dirname(matrixPath), testCase.source)
    : defaultSource;
  if (!fs.existsSync(source)) throw new Error(`case ${id} source not found: ${source}`);
  const result = spawnSync(process.execPath, [renderer, source, caseDir, renderPropsFile], { encoding: "utf8" });
  results.push({
    id,
    source,
    ok: result.status === 0,
    exit_code: result.status,
    stdout: result.stdout.trim(),
    stderr: result.stderr.trim(),
    evidence: path.join(caseDir, "render-evidence.json"),
  });
}

const report = { generated_at: new Date().toISOString(), cases: results };
const reportPath = path.join(outputRoot, "stress-report.json");
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
const failures = results.filter((item) => !item.ok);
if (failures.length) {
  failures.forEach((item) => console.error(`FAIL ${item.id}: ${item.stderr || item.stdout}`));
  console.error(`FAILED: ${failures.length}/${results.length} stress case(s); report: ${reportPath}`);
  process.exit(1);
}
console.log(`PASS: ${results.length} frame stress case(s); report: ${reportPath}`);
