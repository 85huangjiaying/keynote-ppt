#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const skillRoot = path.resolve(__dirname, "..");
const validator = path.join(__dirname, "validate_deck.cjs");
const renderer = path.join(__dirname, "render_slides.cjs");
const colorChecker = path.join(__dirname, "check_color_tokens.cjs");
const methodLedgerLinter = path.join(__dirname, "lint_method_ledger.cjs");
const referenceComparator = path.join(__dirname, "compare_reference_render.cjs");
const methodLedger = path.join(skillRoot, "references", "method-ledger.json");
const skillSource = fs.readFileSync(path.join(skillRoot, "SKILL.md"), "utf8");
const semanticVisualizationReference = path.join(skillRoot, "references", "semantic-diagram-and-mechanism-visualization.md");
const antiAiChromeReference = path.join(skillRoot, "references", "anti-ai-chrome-and-microcopy.md");
const humanCoverReference = path.join(skillRoot, "references", "human-designed-cover-composition.md");
const referenceReconstructionWorkflow = path.join(skillRoot, "references", "reference-reconstruction-workflow.md");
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
  if (!fs.existsSync(referenceReconstructionSource)) throw new Error("reference reconstruction example is missing");
  if (!fs.existsSync(referenceSystemPreviewSource) || !fs.existsSync(referenceSystemPreviewStyles)) throw new Error("five-slide reference system preview is missing");
  if (!fs.existsSync(referenceFullSystemSource)) throw new Error("twelve-slide reference system is missing");
  if (!fs.existsSync(referenceComparator)) throw new Error("reference comparison script is missing");
  const semanticReferenceSource = fs.readFileSync(semanticVisualizationReference, "utf8");
  const antiAiChromeSource = fs.readFileSync(antiAiChromeReference, "utf8");
  const humanCoverSource = fs.readFileSync(humanCoverReference, "utf8");
  const referenceReconstructionSourceText = fs.readFileSync(referenceReconstructionWorkflow, "utf8");
  for (const requiredPhrase of ["Diagram Contract", "Concept Geometry", "Mechanism Plate", "Semantic Visualization Gate"]) {
    if (!skillSource.includes(requiredPhrase) && !semanticReferenceSource.includes(requiredPhrase)) {
      throw new Error(`semantic visualization system is missing required phrase: ${requiredPhrase}`);
    }
  }
  process.stdout.write("PASS semantic visualization system is installed\n");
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

  const fontMention = writeFixture("font-mention", (value) => value
    .replace("当机械、记忆与算法", "Arial 与 Helvetica 只是本页讨论的历史对象；当机械、记忆与算法"));
  expectPass("font names in content do not trigger CSS font policy", run(validator, [fontMention]));

  const nestedSection = writeFixture("nested-section", (value) => value
    .replace('<div class="subtitle">', '<section class="semantic-group"><div class="subtitle">')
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
    .replace('<h1><span>文明的</span>', '<div data-role="microcopy" data-purpose="taxonomy"><span>研究</span><span>产业</span><span>文化</span></div><h1><span>文明的</span>'));
  expectPass("meaningful perimeter taxonomy is an allowed microcopy role", run(validator, [validTaxonomy]));

  const undeclaredEyebrow = writeFixture("undeclared-eyebrow", (value) => value
    .replace('<h1><span>文明的</span>', '<div class="eyebrow">AGENT SYSTEMS · FIELD GUIDE</div><h1><span>文明的</span>'));
  expectFail("atmosphere-style eyebrow requires semantics", run(validator, [undeclaredEyebrow]), /atmosphere-style class/);

  const decorativeRule = writeFixture("decorative-rule", (value) => value
    .replace('<h1><span>文明的</span>', '<div class="closing-rule"></div><h1><span>文明的</span>'));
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

  const overlap = writeFixture("overlap", (value) => value
    .replace('<div class="cover-copy">', '<div data-qa-no-overlap="labels" style="position:absolute;left:20px;top:20px;width:100px;height:100px"></div><div data-qa-no-overlap="labels" style="position:absolute;left:60px;top:60px;width:100px;height:100px"></div><div class="cover-copy">'));
  expectFail(
    "renderer rejects annotated semantic overlap",
    run(renderer, [overlap, path.join(outputRoot, "overlap")]),
    /data-qa-no-overlap group/,
  );

  expectPass(
    "baseline browser render",
    run(renderer, [sourcePath, path.join(outputRoot, "baseline")]),
  );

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
  process.stdout.write("All skill regression tests passed.\n");
} finally {
  for (const file of created) {
    try { fs.unlinkSync(file); } catch {}
  }
  fs.rmSync(outputRoot, { recursive: true, force: true });
}
