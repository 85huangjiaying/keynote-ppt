#!/usr/bin/env node

const fs = require("node:fs");
const crypto = require("node:crypto");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const skillRoot = path.resolve(__dirname, "..");
const validator = path.join(__dirname, "validate_deck.cjs");
const renderer = path.join(__dirname, "render_slides.cjs");
const colorChecker = path.join(__dirname, "check_color_tokens.cjs");
const methodLedgerLinter = path.join(__dirname, "lint_method_ledger.cjs");
const referenceComparator = path.join(__dirname, "compare_reference_render.cjs");
const visualManifestLinter = path.join(__dirname, "lint_visual_manifest.py");
const renderEvidenceApplier = path.join(__dirname, "apply_render_evidence.py");
const designAdherenceLinter = path.join(__dirname, "lint_design_adherence.cjs");
const frameStressRunner = path.join(__dirname, "run_frame_stress.cjs");
const framePropsValidator = path.join(__dirname, "validate_frame_props.cjs");
const pagePlanLinter = path.join(__dirname, "lint_page_plan.py");
const methodLedger = path.join(skillRoot, "references", "method-ledger.json");
const skillSource = fs.readFileSync(path.join(skillRoot, "SKILL.md"), "utf8");
const semanticVisualizationReference = path.join(skillRoot, "references", "semantic-diagram-and-mechanism-visualization.md");
const antiAiChromeReference = path.join(skillRoot, "references", "anti-ai-chrome-and-microcopy.md");
const humanCoverReference = path.join(skillRoot, "references", "human-designed-cover-composition.md");
const referenceReconstructionWorkflow = path.join(skillRoot, "references", "reference-reconstruction-workflow.md");
const frameFirstReference = path.join(skillRoot, "references", "frame-first-static-composition.md");
const storyboardReference = path.join(skillRoot, "references", "storyboard-and-review-loop.md");
const parameterReference = path.join(skillRoot, "references", "parameterized-frame-and-stress-testing.md");
const designAdherenceReference = path.join(skillRoot, "references", "design-adherence-and-token-audit.md");
const imageObjectReference = path.join(skillRoot, "references", "image-object-and-sticker-treatment.md");
const fullProductionReference = path.join(skillRoot, "references", "full-production-system.md");
const engineRoot = path.join(skillRoot, "assets", "visualization-engines");
const editorialEngineRoot = path.join(engineRoot, "editorial-concept-diagram");
const blueprintEngineRoot = path.join(engineRoot, "blueprint-svg-motion");
const assetRoot = path.join(skillRoot, "assets");
const starterDir = path.join(skillRoot, "assets", "html-starter");
const sourcePath = path.join(starterDir, "style-preview-example.html");
const referenceReconstructionSource = path.join(skillRoot, "assets", "reference-reconstruction", "black-blue-cover-rebuild.html");
const referenceSystemPreviewSource = path.join(skillRoot, "assets", "reference-reconstruction", "black-blue-system-preview.html");
const referenceSystemPreviewStyles = path.join(skillRoot, "assets", "reference-reconstruction", "black-blue-system-preview.css");
const referenceFullSystemSource = path.join(skillRoot, "assets", "reference-reconstruction", "black-blue-full-system.html");
const manifestPath = path.join(skillRoot, "assets", "asset-manifest.json");
const visualManifestTemplate = path.join(skillRoot, "assets", "visual-manifest-template.json");
const imageTreatmentBakeoffTemplate = path.join(skillRoot, "assets", "image-treatment-bakeoff-template.json");
const source = fs.readFileSync(sourcePath, "utf8");
const nonce = `${process.pid}-${Date.now()}`;
const created = [];
const outputRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tech-history-ppt-tests-"));

function writeFixture(name, transform) {
  const file = path.join(starterDir, `.__test-${nonce}-${name}.html`);
  fs.writeFileSync(file, transform(source));
  created.push(file);
  return file;
}

function writeManifestFixture(name, manifestTransform, htmlTransform = (value) => value) {
  const manifestFile = path.join(starterDir, `.__test-${nonce}-${name}.json`);
  const manifest = manifestTransform(JSON.parse(fs.readFileSync(manifestPath, "utf8")));
  for (const asset of manifest.assets || []) {
    if (!/^(?:https?:|data:)/i.test(asset.file)) asset.file = `../${asset.file}`;
  }
  fs.writeFileSync(manifestFile, JSON.stringify(manifest));
  created.push(manifestFile);
  return writeFixture(name, (value) => htmlTransform(value)
    .replace('data-asset-manifest="../asset-manifest.json"', `data-asset-manifest="./${path.basename(manifestFile)}"`));
}

function writeAssetFixture(name) {
  const file = path.join(assetRoot, `.__test-${nonce}-${name}.svg`);
  fs.writeFileSync(file, '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#fff"/></svg>');
  created.push(file);
  return path.basename(file);
}

function run(script, args) {
  return spawnSync(process.execPath, [script, ...args], {
    encoding: "utf8",
    env: process.env,
  });
}

function runPython(script, args) {
  return spawnSync("python3", [script, ...args], {
    encoding: "utf8",
    env: process.env,
  });
}

function combined(result) {
  return `${result.stdout || ""}\n${result.stderr || ""}`;
}

function listFiles(root) {
  const files = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const target = path.join(root, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(target));
    else files.push(target);
  }
  return files;
}

function expectPass(name, result) {
  if (result.status !== 0) throw new Error(`${name} unexpectedly failed:\n${combined(result)}`);
  process.stdout.write(`PASS ${name}\n`);
}

function expectFail(name, result, pattern) {
  const output = combined(result);
  if (result.status === 0) throw new Error(`${name} unexpectedly passed.`);
  if (pattern && !pattern.test(output)) throw new Error(`${name} failed for the wrong reason:\n${output}`);
  process.stdout.write(`PASS ${name}\n`);
}

try {
  if (!fs.existsSync(semanticVisualizationReference)) throw new Error("semantic visualization reference is missing");
  if (!fs.existsSync(antiAiChromeReference)) throw new Error("anti-AI chrome and microcopy reference is missing");
  if (!fs.existsSync(humanCoverReference)) throw new Error("human-designed cover composition reference is missing");
  if (!fs.existsSync(referenceReconstructionWorkflow)) throw new Error("reference reconstruction workflow is missing");
  if (!fs.existsSync(frameFirstReference)) throw new Error("frame-first static composition reference is missing");
  if (!fs.existsSync(storyboardReference) || !fs.existsSync(parameterReference) || !fs.existsSync(designAdherenceReference)) throw new Error("v21 production references are missing");
  if (!fs.existsSync(imageObjectReference) || !fs.existsSync(imageTreatmentBakeoffTemplate)) throw new Error("v22 image object system is missing");
  if (!fs.existsSync(fullProductionReference)) throw new Error("full v20 production knowledge was not preserved");
  if (!fs.existsSync(referenceReconstructionSource)) throw new Error("reference reconstruction example is missing");
  if (!fs.existsSync(referenceSystemPreviewSource) || !fs.existsSync(referenceSystemPreviewStyles)) throw new Error("five-slide reference system preview is missing");
  if (!fs.existsSync(referenceFullSystemSource)) throw new Error("twelve-slide reference system is missing");
  if (!fs.existsSync(referenceComparator)) throw new Error("reference comparison script is missing");
  const semanticReferenceSource = fs.readFileSync(semanticVisualizationReference, "utf8");
  const antiAiChromeSource = fs.readFileSync(antiAiChromeReference, "utf8");
  const humanCoverSource = fs.readFileSync(humanCoverReference, "utf8");
  const referenceReconstructionSourceText = fs.readFileSync(referenceReconstructionWorkflow, "utf8");
  const frameFirstSource = fs.readFileSync(frameFirstReference, "utf8");
  const storyboardSource = fs.readFileSync(storyboardReference, "utf8");
  const parameterSource = fs.readFileSync(parameterReference, "utf8");
  const designAdherenceSource = fs.readFileSync(designAdherenceReference, "utf8");
  const imageObjectSource = fs.readFileSync(imageObjectReference, "utf8");
  const skillLineCount = skillSource.split(/\r?\n/).length;
  if (skillLineCount > 300) throw new Error(`SKILL.md must remain a progressive-disclosure router; found ${skillLineCount} lines`);
  process.stdout.write("PASS SKILL.md is a concise router and the full production knowledge remains available\n");
  for (const requiredPhrase of ["Diagram Contract", "Concept Geometry", "Mechanism Plate", "Semantic Visualization Gate"]) {
    if (!skillSource.includes(requiredPhrase) && !semanticReferenceSource.includes(requiredPhrase)) {
      throw new Error(`semantic visualization system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS semantic visualization system is installed\n");
  const whyItWorksSource = fs.readFileSync(path.join(skillRoot, "references", "why-it-works.md"), "utf8");
  if (!skillSource.includes("references/why-it-works.md") || !skillSource.includes("visual_contract")) {
    throw new Error("SKILL.md must route launch and luminous work through why-it-works.md and visual_contract");
  }
  for (const requiredPhrase of ["R1 一页一个光", "R3 几何编码数值", "R7 降级而非删除", "关系 → 形 查表", "visual_contract", "推导示例"]) {
    if (!whyItWorksSource.includes(requiredPhrase)) throw new Error(`why-it-works methodology is missing: ${requiredPhrase}`);
  }
  process.stdout.write("PASS why-it-works generation methodology is installed and routed\n");
  for (const requiredPhrase of ["Visible Text Contract", "Microcopy Gate", "Semantic Line Gate", "25% / 投影测试"]) {
    if (!skillSource.includes(requiredPhrase) && !antiAiChromeSource.includes(requiredPhrase)) {
      throw new Error(`anti-AI chrome system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS anti-AI chrome and microcopy system is installed\n");
  for (const requiredPhrase of ["Cover Information Budget", "Mass-Balance Sketch", "Contrast Inversion", "Localized Energy", "Perimeter Taxonomy", "Off-Canvas Echo", "Dual-Grid Alignment", "Surface–Substrate Pair", "Semantic Silence", "对象与容器的区分"]) {
    if (!skillSource.includes(requiredPhrase) && !humanCoverSource.includes(requiredPhrase)) {
      throw new Error(`human cover composition system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS human-designed cover composition methods are installed\n");
  for (const requiredPhrase of ["Reconstruction Contract", "faithful-rebuild", "object-position", "source rectangle", "overlay.png", "difference.png"]) {
    if (!skillSource.includes(requiredPhrase) && !referenceReconstructionSourceText.includes(requiredPhrase)) {
      throw new Error(`reference reconstruction system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS executable reference reconstruction workflow is installed\n");
  for (const requiredPhrase of ["Frame Composition Contract", "Still-first", "Frame scale", "参数化，但不模板化", "确定性与截图证据", "从动态框架明确拒绝的规则"]) {
    if (!skillSource.includes(requiredPhrase) && !frameFirstSource.includes(requiredPhrase)) {
      throw new Error(`frame-first composition system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS frame-first composition and anti-web translation system is installed\n");
  for (const requiredPhrase of ["outline → wireframe → visual → qa → locked", "真实文案线框", "Agent Experience", "只修改被点名页面"]) {
    if (!storyboardSource.includes(requiredPhrase)) throw new Error(`storyboard/review system is missing required phrase: ${requiredPhrase}`);
  }
  process.stdout.write("PASS persistent page lifecycle and real-copy wireframe review are installed\n");
  for (const requiredPhrase of ["安全参数", "data-prop-id", "cqw/cqh", "压力矩阵", "不要靠无限缩字"]) {
    if (!parameterSource.includes(requiredPhrase)) throw new Error(`parameter stress system is missing required phrase: ${requiredPhrase}`);
  }
  process.stdout.write("PASS schema-bound frame parameters and boundary stress testing are installed\n");
  for (const requiredPhrase of ["Design Adherence", "invented colors", "线条 + 一行无意义小字", "自动化边界"]) {
    if (!designAdherenceSource.includes(requiredPhrase)) throw new Error(`design adherence system is missing required phrase: ${requiredPhrase}`);
  }
  process.stdout.write("PASS design adherence and anti-AI token audit are installed\n");
  for (const requiredPhrase of ["Image Object Contract", "主体与世界分权", "Photographic cutout", "贴纸是选项，不是默认", "图片处理 Bake-off", "静态 PPT 的构图转译", "pixel-faithful"]) {
    if (!imageObjectSource.includes(requiredPhrase)) throw new Error(`image object system is missing required phrase: ${requiredPhrase}`);
  }
  const bakeoff = JSON.parse(fs.readFileSync(imageTreatmentBakeoffTemplate, "utf8"));
  if (bakeoff.directions?.length !== 3 || !bakeoff.directions.some((item) => item.id === "photographic-object")) {
    throw new Error("image treatment bake-off must compare three representative-image directions");
  }
  process.stdout.write("PASS image object, sticker treatment, fidelity locks, and three-way bake-off are installed\n");

  const requiredEngineFiles = [
    path.join(editorialEngineRoot, "SKILL.md"),
    path.join(editorialEngineRoot, "templates", "editorial-diagram-base.html"),
    path.join(editorialEngineRoot, "examples", "triangle-writing-model.html"),
    path.join(blueprintEngineRoot, "SKILL.md"),
    path.join(blueprintEngineRoot, "research", "ten-principles-v5.md"),
    path.join(blueprintEngineRoot, "tools", "run_qa_v5_2.py"),
  ];
  for (const file of requiredEngineFiles) {
    if (!fs.existsSync(file)) throw new Error(`bundled visualization engine file is missing: ${file}`);
  }
  const blueprintExampleFiles = listFiles(path.join(blueprintEngineRoot, "examples-v5"))
    .filter((file) => path.basename(file) === "index.html");
  if (blueprintExampleFiles.length !== 11) {
    throw new Error(`blueprint engine should contain gallery + 10 example HTML files; found ${blueprintExampleFiles.length}`);
  }
  const bundledRasterFiles = listFiles(engineRoot)
    .filter((file) => /\.(?:png|jpe?g|gif|webp|bmp|tiff?)$/i.test(file));
  if (bundledRasterFiles.length) {
    throw new Error(`bundled visualization engines must not contain raster references: ${bundledRasterFiles.join(", ")}`);
  }
  process.stdout.write("PASS full editorial and blueprint engines are bundled without raster references\n");
  const skillRasterFiles = listFiles(skillRoot)
    .filter((file) => /\.(?:png|jpe?g|gif|webp|bmp|tiff?)$/i.test(file));
  if (skillRasterFiles.length) {
    throw new Error(`skill package must not contain raster references: ${skillRasterFiles.join(", ")}`);
  }
  process.stdout.write("PASS complete skill contains no raster reference files\n");

  expectPass("baseline static validation", run(validator, [sourcePath]));
  expectPass("reference reconstruction static validation", run(validator, [referenceReconstructionSource]));
  expectPass("five-slide reference system static validation", run(validator, [referenceSystemPreviewSource]));
  expectPass("twelve-slide reference system static validation", run(validator, [referenceFullSystemSource]));

  const goodPagePlan = path.join(outputRoot, "page-plan-good.json");
  fs.writeFileSync(goodPagePlan, JSON.stringify({
    audience: "leaders",
    message: "Agent is a model operating in a context-tool-feedback loop",
    narrative_arc: "definition-to-levels-to-trends",
    pages: [{
      page: 1,
      id: "cover",
      status: "qa",
      role: "cover",
      claim: "Agent 是能在反馈中继续行动的运行系统",
      real_copy: { title: "什么是 Agent" },
      source: [],
      primary_focal: "title-and-loop-object",
      locked_invariants: ["reading-order"],
      review_notes: ["wireframe and full-size render reviewed"],
    }],
  }));
  expectPass("page plan accepts real copy and persistent lifecycle", runPython(pagePlanLinter, [goodPagePlan]));
  const badPagePlan = path.join(outputRoot, "page-plan-placeholder.json");
  const badPlan = JSON.parse(fs.readFileSync(goodPagePlan, "utf8"));
  badPlan.pages[0].real_copy.title = "真实标题";
  fs.writeFileSync(badPagePlan, JSON.stringify(badPlan));
  expectFail("page plan rejects placeholder copy", runPython(pagePlanLinter, [badPagePlan]), /placeholder/);

  const luminousPlan = JSON.parse(fs.readFileSync(goodPagePlan, "utf8"));
  luminousPlan.preset = "luminous";
  const luminousMissing = path.join(outputRoot, "page-plan-luminous-missing.json");
  fs.writeFileSync(luminousMissing, JSON.stringify(luminousPlan));
  expectFail("luminous preset requires a visual contract", runPython(pagePlanLinter, [luminousMissing]), /requires visual_contract/);
  luminousPlan.pages[0].visual_contract = {
    relation: "convergence",
    form: "F3 收束光束 · P03",
    encoding: { line_count: "38 条用户反馈渠道", color_shift: "收束前红，收束后绿" },
    focus: "收束点右侧绿色终点：一个入口",
    demoted: ["37 条输入线 1px 40% 透明"],
    reference_cards: ["pin:073"],
  };
  const luminousGood = path.join(outputRoot, "page-plan-luminous-good.json");
  fs.writeFileSync(luminousGood, JSON.stringify(luminousPlan));
  expectPass("visual contract with relation, encoding, focus and demotion passes", runPython(pagePlanLinter, [luminousGood]));
  // 生成阶段只读提示词卡（launch-lessons §17）：缺卡、卡不存在都要失败。
  const noCards = JSON.parse(JSON.stringify(luminousPlan));
  delete noCards.pages[0].visual_contract.reference_cards;
  const luminousNoCards = path.join(outputRoot, "page-plan-luminous-no-cards.json");
  fs.writeFileSync(luminousNoCards, JSON.stringify(noCards));
  expectFail("visual contract requires structured prompt cards", runPython(pagePlanLinter, [luminousNoCards]), /reference_cards must list/);
  noCards.pages[0].visual_contract.reference_cards = ["apl:999"];
  fs.writeFileSync(luminousNoCards, JSON.stringify(noCards));
  expectFail("visual contract rejects a missing prompt card", runPython(pagePlanLinter, [luminousNoCards]), /does not exist/);
  luminousPlan.pages[0].visual_contract.relation = "tech-feel";
  luminousPlan.pages[0].visual_contract.demoted = [];
  const luminousBad = path.join(outputRoot, "page-plan-luminous-bad.json");
  fs.writeFileSync(luminousBad, JSON.stringify(luminousPlan));
  expectFail("visual contract rejects unknown relation and missing demotion", runPython(pagePlanLinter, [luminousBad]), /relation must be one of[\s\S]*demoted must list/);

  const propSchema = path.join(outputRoot, "frame-props.schema.json");
  fs.writeFileSync(propSchema, JSON.stringify({
    type: "object",
    additionalProperties: false,
    properties: {
      title: { type: "string", maxLength: 12 },
      emphasis: { type: "string", enum: ["first", "second"], default: "first" },
    },
    required: ["title"],
  }));
  const goodProps = path.join(outputRoot, "props-good.json");
  const resolvedProps = path.join(outputRoot, "props-resolved.json");
  fs.writeFileSync(goodProps, JSON.stringify({ title: "什么是 Agent" }));
  expectPass("frame prop schema applies safe defaults and rejects arbitrary layout controls", run(framePropsValidator, [propSchema, goodProps, "--resolved-output", resolvedProps]));
  if (JSON.parse(fs.readFileSync(resolvedProps, "utf8")).emphasis !== "first") throw new Error("frame prop defaults were not resolved");
  const badProps = path.join(outputRoot, "props-bad.json");
  fs.writeFileSync(badProps, JSON.stringify({ title: "This title is too long", x: 99 }));
  const badPropsResult = run(framePropsValidator, [propSchema, badProps]);
  expectFail("frame prop schema rejects overflow lengths and undeclared controls", badPropsResult, /maxLength|not allowed/);

  const adherenceHtml = path.join(outputRoot, "adherence.html");
  fs.writeFileSync(adherenceHtml, '<style>.x{color:#FFFFFF;background:#090B0D;font-family:system-ui,sans-serif;font-weight:600;border-radius:4px;gap:8px;padding:12px;box-shadow:none}</style><div class="x">Real copy</div>');
  const adherenceSpec = path.join(outputRoot, "design-spec.json");
  fs.writeFileSync(adherenceSpec, JSON.stringify({
    palette: { ink: "#FFFFFF", background: "#090B0D" },
    typography: { families: ["system-ui", "sans-serif"], weights: [600] },
    corners: { allowed_px: [4] },
    spacing: { base_unit_px: 4, min_gap_px: 8, max_gap_px: 96 },
    depth: { mode: "flat", allow_box_shadow: false },
    dont: ["fake-ui"],
    anti_ai_negative: ["line-plus-tiny-label"],
  }));
  expectPass("design adherence accepts declared tokens", run(designAdherenceLinter, [adherenceHtml, adherenceSpec, "--strict"]));
  const inventedColorHtml = path.join(outputRoot, "adherence-invented.html");
  fs.writeFileSync(inventedColorHtml, fs.readFileSync(adherenceHtml, "utf8").replace("#FFFFFF", "#FF00FF"));
  expectFail("design adherence rejects invented colors", run(designAdherenceLinter, [inventedColorHtml, adherenceSpec]), /invented color/);

  const evidencePng = path.join(outputRoot, "evidence.png");
  fs.writeFileSync(evidencePng, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64"));
  const evidenceHash = crypto.createHash("sha256").update(fs.readFileSync(evidencePng)).digest("hex");
  const visualManifest = JSON.parse(fs.readFileSync(visualManifestTemplate, "utf8"));
  visualManifest.canvas = [1, 1];
  visualManifest.render_evidence.contact_sheet_path = "evidence.png";
  visualManifest.render_evidence.contact_sheet_sha256 = evidenceHash;
  visualManifest.slides[0].render_evidence = {
    screenshot_path: "evidence.png",
    width: 1,
    height: 1,
    sha256: evidenceHash,
    reviewed_at: "2026-07-19T00:00:00Z",
  };
  for (const key of Object.keys(visualManifest.slides[0].qa)) visualManifest.slides[0].qa[key] = true;
  const goodVisualManifest = path.join(outputRoot, "visual-manifest-good.json");
  fs.writeFileSync(goodVisualManifest, JSON.stringify(visualManifest));
  expectPass("visual manifest verifies frame contract and render evidence", runPython(visualManifestLinter, [goodVisualManifest]));
  const badImageObjectManifest = path.join(outputRoot, "visual-manifest-bad-image-object.json");
  const badImageObject = JSON.parse(JSON.stringify(visualManifest));
  badImageObject.slides[0].hero_asset.image_object_contract.object_mode = "photographic-cutout";
  badImageObject.slides[0].hero_asset.image_object_contract.extraction_mode = "crop";
  fs.writeFileSync(badImageObjectManifest, JSON.stringify(badImageObject));
  expectFail("visual manifest rejects a cutout object without alpha extraction", runPython(visualManifestLinter, [badImageObjectManifest]), /requires alpha-cutout/);
  const badVisualManifest = path.join(outputRoot, "visual-manifest-bad-hash.json");
  visualManifest.slides[0].render_evidence.sha256 = "0".repeat(64);
  fs.writeFileSync(badVisualManifest, JSON.stringify(visualManifest));
  expectFail("visual manifest rejects fabricated screenshot hash", runPython(visualManifestLinter, [badVisualManifest]), /sha256 does not match/);

  const fontMention = writeFixture("font-mention", (value) => value
    .replace("当机械、记忆与算法", "Arial 与 Helvetica 只是本页讨论的历史对象；当机械、记忆与算法"));
  expectPass("font names in content do not trigger CSS font policy", run(validator, [fontMention]));

  const nestedSection = writeFixture("nested-section", (value) => value
    .replace('<div class="subtitle" data-prop-id="subtitle">', '<section class="semantic-group"><div class="subtitle" data-prop-id="subtitle">')
    .replace('</div>\n        <div class="cover-evidence">', '</div></section>\n        <div class="cover-evidence">'));
  expectPass("nested semantic sections do not truncate slides", run(validator, [nestedSection]));

  const wrongModeCount = writeFixture("wrong-mode-count", (value) => value
    .replace(/\s*<section class="slide closing-slide"[\s\S]*?<\/section>\s*(?=<\/main>)/, "\n"));
  expectFail("mode B requires five slides", run(validator, [wrongModeCount]), /Mode B requires exactly 5/);

  const missingCreativeContract = writeFixture("missing-creative-contract", (value) => value
    .replace('    data-creative-contract="declared"\n', ""));
  expectFail("creative contract is required", run(validator, [missingCreativeContract]), /missing data-creative-contract/);

  const missingSemanticContract = writeFixture("missing-semantic-contract", (value) => value
    .replace('    data-semantic-visualization-contract="declared"\n', ""));
  expectFail("semantic visualization contract is required", run(validator, [missingSemanticContract]), /missing data-semantic-visualization-contract/);

  const missingMicrocopyPolicy = writeFixture("missing-microcopy-policy", (value) => value
    .replace('    data-microcopy-policy="meaning-required"\n', ""));
  expectFail("microcopy policy is required", run(validator, [missingMicrocopyPolicy]), /missing data-microcopy-policy/);

  const missingMicrocopyPurpose = writeFixture("missing-microcopy-purpose", (value) => value
    .replace(' data-purpose="navigation">01 / 05', '>01 / 05'));
  expectFail("microcopy requires an information purpose", run(validator, [missingMicrocopyPurpose]), /microcopy .* missing data-purpose/);

  const decorativeMicrocopy = writeFixture("decorative-microcopy", (value) => value
    .replace('data-purpose="navigation">01 / 05', 'data-purpose="style-label">01 / 05'));
  expectFail("decorative microcopy purpose is rejected", run(validator, [decorativeMicrocopy]), /microcopy .* unsupported data-purpose/);

  const validTaxonomy = writeFixture("valid-taxonomy", (value) => value
    .replace('<h1><span data-prop-id="title_line_1">文明的</span>', '<div data-role="microcopy" data-purpose="taxonomy"><span>研究</span><span>产业</span><span>文化</span></div><h1><span data-prop-id="title_line_1">文明的</span>'));
  expectPass("meaningful perimeter taxonomy is an allowed microcopy role", run(validator, [validTaxonomy]));

  const undeclaredEyebrow = writeFixture("undeclared-eyebrow", (value) => value
    .replace('<h1><span data-prop-id="title_line_1">文明的</span>', '<div class="eyebrow">AGENT SYSTEMS · FIELD GUIDE</div><h1><span data-prop-id="title_line_1">文明的</span>'));
  expectFail("atmosphere-style eyebrow requires semantics", run(validator, [undeclaredEyebrow]), /atmosphere-style class/);

  const decorativeRule = writeFixture("decorative-rule", (value) => value
    .replace('<h1><span data-prop-id="title_line_1">文明的</span>', '<div class="closing-rule"></div><h1><span data-prop-id="title_line_1">文明的</span>'));
  expectFail("decorative rule requires semantic line purpose", run(validator, [decorativeRule]), /rule-like class/);

  const missingVisualModel = writeFixture("missing-visual-model", (value) => value
    .replace(' data-visual-model="concept-geometry"', ""));
  expectFail("diagram slides require a visual model", run(validator, [missingVisualModel]), /require data-visual-model/);

  const missingClaimWithoutTitle = writeFixture("missing-claim-without-title", (value) => value
    .replace(' data-claim-without-title="离散记忆单元沿平台转换轨迹加速聚合"', ""));
  expectFail("diagram slides require a title-independent claim", run(validator, [missingClaimWithoutTitle]), /require data-claim-without-title/);

  const invalidHeroMode = writeFixture("invalid-hero-mode", (value) => value
    .replace('data-hero-asset-mode="custom-illustration"', 'data-hero-asset-mode="generic-tech-background"'));
  expectFail("hero asset mode is validated", run(validator, [invalidHeroMode]), /Unsupported data-hero-asset-mode/);

  const missingRhythmBeat = writeFixture("missing-rhythm-beat", (value) => value
    .replace(' data-rhythm-beat="quiet"', ""));
  expectFail("mode B requires rhythm beats", run(validator, [missingRhythmBeat]), /require data-rhythm-beat/);

  const modeABase = (value) => value
    .replace('data-output-mode="B"', 'data-output-mode="A"')
    .replace(/\s*<section class="slide comparison-slide"[\s\S]*?<\/section>/, "")
    .replace(/\s*<section class="slide closing-slide"[\s\S]*?<\/section>\s*(?=<\/main>)/, "\n");
  const modeAMissingDirections = writeFixture("mode-a-missing-directions", modeABase);
  expectFail("mode A requires direction identities", run(validator, [modeAMissingDirections]), /require data-direction/);

  const modeAValid = writeFixture("mode-a-valid", (value) => modeABase(value)
    .replace('<section class="slide cover"', '<section class="slide cover" data-direction="editorial-archive" data-concept-metaphor="memory-excavation" data-material-medium="paper-scan" data-composition-model="asymmetric-evidence-field" data-type-personality="editorial-serif" data-hero-asset-mode="custom-illustration"')
    .replace('<section class="slide timeline-slide"', '<section class="slide timeline-slide" data-direction="machine-monument" data-concept-metaphor="machine-as-monument" data-material-medium="etched-metal" data-composition-model="axial-monument" data-type-personality="monumental-sans" data-hero-asset-mode="generated-concept"')
    .replace('<section class="slide chart-slide light"', '<section class="slide chart-slide light" data-direction="signal-ledger" data-concept-metaphor="signal-ledger" data-material-medium="luminous-data-surface" data-composition-model="diagonal-scale-rupture" data-type-personality="technical-hybrid" data-hero-asset-mode="data-hero"'));
  expectPass("mode A accepts three creatively distinct directions", run(validator, [modeAValid]));

  const modeASafeTrio = writeFixture("mode-a-safe-trio", (value) => modeABase(value)
    .replace('<section class="slide cover"', '<section class="slide cover" data-direction="safe-one" data-concept-metaphor="metaphor-one" data-material-medium="flat-type" data-composition-model="centered-title" data-type-personality="neutral-sans" data-hero-asset-mode="typographic-experiment"')
    .replace('<section class="slide timeline-slide"', '<section class="slide timeline-slide" data-direction="safe-two" data-concept-metaphor="metaphor-two" data-material-medium="flat-type" data-composition-model="centered-title" data-type-personality="neutral-sans" data-hero-asset-mode="typographic-experiment"')
    .replace('<section class="slide chart-slide light"', '<section class="slide chart-slide light" data-direction="safe-three" data-concept-metaphor="metaphor-three" data-material-medium="flat-type" data-composition-model="centered-title" data-type-personality="neutral-sans" data-hero-asset-mode="typographic-experiment"'));
  expectFail("mode A rejects declared safe-trio directions", run(validator, [modeASafeTrio]), /differ in only 1\/4 creative dimensions/);

  const missingBackground = writeFixture("missing-background", (value) => value
    .replace("</style>", '.cover { background-image: url("../missing-background.png") !important; }\n</style>'));
  expectFail("missing CSS background is rejected", run(validator, [missingBackground]), /CSS visual asset .* source does not exist/);

  const inlineRaster = writeFixture("inline-raster", (value) => value
    .replace("</style>", '.cover { background-image: url("data:image/png;base64,AA==") !important; }\n</style>'));
  expectFail("inline raster backgrounds cannot bypass the manifest", run(validator, [inlineRaster]), /Inline raster CSS backgrounds are not allowed/);

  const missingCustomProperty = writeFixture("missing-custom-property", (value) => value
    .replace(":root {", ':root { --missing-visual: url("../missing-custom-property.png");'));
  expectFail("CSS custom-property assets are registered", run(validator, [missingCustomProperty]), /CSS visual asset .* source does not exist/);

  const licenseAsset = writeAssetFixture("license-spoof");
  const licenseSpoof = writeManifestFixture(
    "license-spoof",
    (manifest) => {
      manifest.assets.push({
        file: licenseAsset,
        source_type: "generated",
        provenance: "test fixture",
        license_status: "project-generated",
        allowed_use: "validator test",
        allowed_stages: ["internal-preview"],
      });
      return manifest;
    },
    (value) => value.replace('<div class="closing-copy">', `<img src="../${licenseAsset}" alt="测试素材" data-image-slot="test-license" data-source-type="generated" data-license-status="verified" style="position:absolute;width:1px;height:1px" /><div class="closing-copy">`),
  );
  expectFail("HTML cannot spoof manifest license", run(validator, [licenseSpoof]), /license status conflicts with manifest/);

  const restrictedAsset = writeAssetFixture("commercial-restricted");
  const commercialRestricted = writeManifestFixture(
    "commercial-restricted",
    (manifest) => {
      manifest.assets.push({
        file: restrictedAsset,
        source_type: "generated",
        provenance: "test fixture",
        license_status: "internal-preview-only",
        allowed_use: "internal validator test",
        allowed_stages: ["internal-preview"],
      });
      return manifest;
    },
    (value) => value
      .replace(":root {", `:root { --restricted-visual: url("../${restrictedAsset}");`)
      .replace('data-delivery-stage="internal-preview"', 'data-delivery-stage="commercial-final"'),
  );
  expectFail("commercial final rejects restricted assets", run(validator, [commercialRestricted]), /restricted to internal preview/);

  const invalidContract = writeFixture("invalid-contract", (value) => value
    .replace('data-density="speaker-led"', 'data-density="nonsense"')
    .replace('data-timing-plan="not-applicable"', 'data-timing-plan="declared"')
    .replace('<section class="slide cover"', '<section class="slide cover" data-priority="urgent" data-duration-sec="banana"'));
  const invalidResult = run(validator, [invalidContract]);
  expectFail("invalid density and timing metadata are rejected", invalidResult, /Unsupported data-density/);
  if (!/unsupported data-priority|invalid data-duration-sec/.test(combined(invalidResult))) {
    throw new Error(`invalid timing metadata was not reported:\n${combined(invalidResult)}`);
  }

  const badRemoteImage = writeFixture("bad-remote-image", (value) => value
    .replace('<div class="closing-copy">', '<img src="http://127.0.0.1:9/not-found.png" alt="测试远程素材" data-image-slot="test-remote" data-source-type="generated" data-license-status="project-generated" style="position:absolute;width:10px;height:10px" /><div class="closing-copy">'));
  expectFail(
    "renderer rejects failed remote images",
    run(renderer, [badRemoteImage, path.join(outputRoot, "bad-image")]),
    /Image\(s\) failed to load/,
  );

  expectFail(
    "renderer rejects failed CSS backgrounds",
    run(renderer, [missingBackground, path.join(outputRoot, "bad-background")]),
    /CSS background image\(s\) failed to load/,
  );

  const overflow = writeFixture("overflow", (value) => value
    .replace("left: 92px;\n      top: 72px;\n      width: 700px;", "left: 1590px;\n      top: 72px;\n      width: 700px;"));
  expectFail(
    "renderer rejects undeclared canvas overflow",
    run(renderer, [overflow, path.join(outputRoot, "overflow")]),
    /Browser QA failed|exceeds slide bounds|root overflow/,
  );
  const overflowFindings = path.join(outputRoot, "overflow", "qa-findings.json");
  if (!fs.existsSync(overflowFindings)) throw new Error("browser QA did not emit finding-centered evidence");
  const findingData = JSON.parse(fs.readFileSync(overflowFindings, "utf8"));
  if (!findingData.findings?.length || !fs.existsSync(path.join(outputRoot, "overflow", findingData.findings[0].crop))) {
    throw new Error("browser QA finding is missing bbox-linked crop evidence");
  }
  process.stdout.write("PASS browser QA emits selector, bbox, full-page and zoomed finding evidence\n");

  const overlap = writeFixture("overlap", (value) => value
    .replace('<div class="cover-copy">', '<div data-qa-no-overlap="labels" style="position:absolute;left:20px;top:20px;width:100px;height:100px"></div><div data-qa-no-overlap="labels" style="position:absolute;left:60px;top:60px;width:100px;height:100px"></div><div class="cover-copy">'));
  expectFail(
    "renderer rejects annotated semantic overlap",
    run(renderer, [overlap, path.join(outputRoot, "overlap")]),
    /data-qa-no-overlap group/,
  );

  const baselineRenderDir = path.join(outputRoot, "baseline");
  expectPass(
    "baseline browser render",
    run(renderer, [sourcePath, baselineRenderDir]),
  );
  const baselineEvidencePath = path.join(baselineRenderDir, "render-evidence.json");
  const baselineEvidence = JSON.parse(fs.readFileSync(baselineEvidencePath, "utf8"));
  if (baselineEvidence.slides?.length !== 5 || baselineEvidence.fonts_ready !== true || baselineEvidence.images_ready !== true || baselineEvidence.deterministic_inputs !== true) {
    throw new Error("renderer evidence does not record complete deterministic readiness");
  }
  if (!baselineEvidence.font_checks?.every((item) => item.loaded) || !baselineEvidence.local_resource_hashes?.length || baselineEvidence.network_resource_urls?.length) {
    throw new Error("renderer evidence does not bind loaded font weights and local resources to deterministic hashes");
  }
  const luminousAudit = runPython(path.join(__dirname, "audit_luminous_render.py"), ["--json", path.join(baselineRenderDir, "slide-01.png")]);
  if (luminousAudit.status !== 0) throw new Error(`luminous render audit failed to run:\n${combined(luminousAudit)}`);
  const auditReport = JSON.parse(luminousAudit.stdout);
  if (!auditReport[0]?.glow_source || !Array.isArray(auditReport[0]?.findings)) throw new Error("luminous render audit must report the main glow source and findings");
  process.stdout.write("PASS luminous render audit reports main glow and advisory findings\n");
  const contactHash = crypto.createHash("sha256").update(fs.readFileSync(path.join(baselineRenderDir, baselineEvidence.contact_sheet.path))).digest("hex");
  if (contactHash !== baselineEvidence.contact_sheet.sha256) throw new Error("renderer contact-sheet evidence hash is invalid");
  process.stdout.write("PASS renderer automatically emits file-backed render evidence\n");

  const appliedManifest = JSON.parse(fs.readFileSync(visualManifestTemplate, "utf8"));
  appliedManifest.slides = Array.from({ length: 5 }, (_, index) => ({
    ...JSON.parse(JSON.stringify(appliedManifest.slides[0])),
    page: index + 1,
    claim: `Claim ${index + 1}`,
  }));
  for (const slide of appliedManifest.slides) for (const key of Object.keys(slide.qa)) slide.qa[key] = true;
  const appliedManifestPath = path.join(outputRoot, "visual-manifest-applied.json");
  fs.writeFileSync(appliedManifestPath, JSON.stringify(appliedManifest));
  expectPass("render evidence applier stamps current files after explicit review", runPython(renderEvidenceApplier, [appliedManifestPath, baselineEvidencePath, "--mark-reviewed"]));
  expectPass("applied render evidence passes manifest verification", runPython(visualManifestLinter, [appliedManifestPath]));

  const stressMatrix = path.join(outputRoot, "stress-matrix.json");
  fs.writeFileSync(stressMatrix, JSON.stringify({ cases: [
    { id: "title-short", props: { title_line_1: "Agent", title_line_2: "系统" } },
    { id: "body-max", props: { subtitle: "智能体把上下文、工具、执行反馈和循环控制组合成可持续推进任务的运行系统。" } },
  ] }));
  expectPass("frame stress runner renders schema-bound boundary cases", run(frameStressRunner, [sourcePath, stressMatrix, path.join(outputRoot, "stress")]));

  const reconstructionRenderDir = path.join(outputRoot, "reference-reconstruction");
  expectPass(
    "reference reconstruction browser render",
    run(renderer, [referenceReconstructionSource, reconstructionRenderDir]),
  );
  const reconstructionRender = path.join(reconstructionRenderDir, "slide-01.png");
  expectPass(
    "reference overlay and difference diagnostics",
    run(referenceComparator, [reconstructionRender, reconstructionRender, path.join(outputRoot, "reference-comparison")]),
  );
  expectPass(
    "five-slide reference system browser render",
    run(renderer, [referenceSystemPreviewSource, path.join(outputRoot, "reference-system-preview")]),
  );
  expectPass(
    "twelve-slide reference system browser render",
    run(renderer, [referenceFullSystemSource, path.join(outputRoot, "reference-full-system")]),
  );

  const goodPalette = path.join(outputRoot, "good-palette.json");
  fs.writeFileSync(goodPalette, JSON.stringify({
    tokens: { background: [0.15, 0.01, 90], text: "#FFFFFF", accent: "oklch(72% 0.12 130)" },
    contrast_pairs: [{ foreground: "text", background: "background", minimum: 4.5 }],
  }));
  expectPass("in-gamut color tokens and contrast pass", run(colorChecker, [goodPalette]));

  const badPalette = path.join(outputRoot, "bad-palette.json");
  fs.writeFileSync(badPalette, JSON.stringify({
    tokens: { impossible: [0.7, 0.5, 20], weakA: "#777777", weakB: "#888888" },
    contrast_pairs: [{ foreground: "weakA", background: "weakB", minimum: 4.5 }],
  }));
  const badPaletteResult = run(colorChecker, [badPalette]);
  expectFail("out-of-gamut and low-contrast colors fail", badPaletteResult, /outside sRGB gamut/);
  if (!/below 4\.5:1/.test(combined(badPaletteResult))) {
    throw new Error(`low contrast was not reported:\n${combined(badPaletteResult)}`);
  }

  expectPass("method ledger schema and filters pass", run(methodLedgerLinter, [methodLedger]));
  const pollutedLedger = path.join(outputRoot, "polluted-method-ledger.json");
  const polluted = JSON.parse(fs.readFileSync(methodLedger, "utf8"));
  polluted.accepted[0].decision += "，并加入获客入口";
  fs.writeFileSync(pollutedLedger, JSON.stringify(polluted));
  expectFail("method ledger rejects promotional leakage", run(methodLedgerLinter, [pollutedLedger]), /filtered promotional\/operational term/);
  // 生成阶段只读提示词卡（launch-lessons §17）：库里每张发布会卡都必须达到写作规范下限。
  const cardLinter = path.join(__dirname, "lint_reference_analysis.py");
  const cardRoot = path.join(skillRoot, "references", "launch-prompt-cards");
  const cardFiles = ["usr", "apl"].flatMap((ns) => {
    const dir = path.join(cardRoot, ns);
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
  });
  if (cardFiles.length < 19) throw new Error(`expected ≥19 launch prompt cards, found ${cardFiles.length}`);
  expectPass(`all ${cardFiles.length} launch prompt cards meet the density standard`, runPython(cardLinter, cardFiles));
  // audit_launch_page.cjs（launch-lessons §16）：每类 FAIL 都要能被一张故意出错的页面触发，干净页面要能通过。
  const auditor = path.join(__dirname, "audit_launch_page.cjs");
  const px = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const frame = (body) => `<!doctype html><meta charset="utf-8"><style>body{margin:0}.slide{position:relative;width:1920px;height:1080px;overflow:hidden;background:#000;color:#fff;font-family:Inter,sans-serif}</style><section class="slide" aria-label="t">${body}</section>`;
  const badAudit = path.join(outputRoot, "audit-bad.html");
  fs.writeFileSync(badAudit, frame(`
    <img src="${px}" style="position:absolute;left:100px;top:100px;width:300px;height:300px">
    <div class="ph" style="position:absolute;left:500px;top:100px;width:300px;height:200px">放真实图片</div>
    <div data-count="3" style="position:absolute;left:900px;top:100px"><img src="${px}" style="width:1px;height:1px"></div>
    <p style="position:absolute;left:100px;top:600px;font-size:60px;margin:0">第一行标题</p>
    <p style="position:absolute;left:140px;top:620px;font-size:60px;margin:0">第二行压上来</p>
    <div style="position:absolute;left:100px;top:800px;width:200px;height:40px;overflow:hidden"><p style="margin:0;font-size:40px;line-height:60px">被裁掉的一段很长的说明文字</p></div>`));
  const badAuditResult = run(auditor, [badAudit]);
  for (const kind of ["upscale", "placeholder", "count-mismatch", "collision", "clipped"]) {
    expectFail(`launch page audit catches ${kind}`, badAuditResult, new RegExp(`FAIL ${kind}`));
  }
  const goodAudit = path.join(outputRoot, "audit-good.html");
  fs.writeFileSync(goodAudit, frame(`<div data-count="1" style="position:absolute;left:100px;top:100px"><img src="${px}" style="width:1px;height:1px"></div><p style="position:absolute;left:100px;top:600px;font-size:60px;margin:0">只有一行</p>`));
  expectPass("launch page audit passes a clean page", run(auditor, [goodAudit]));
  process.stdout.write("All skill regression tests passed.\n");
} finally {
  for (const file of created) {
    try { fs.unlinkSync(file); } catch {}
  }
  fs.rmSync(outputRoot, { recursive: true, force: true });
}
