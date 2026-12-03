#!/usr/bin/env node
/**
 * 发布会页面交付前自动审查（2026-10-13，launch-lessons.md §16）。
 * 用法：node scripts/audit_launch_page.cjs <page.html> [--out report.json]
 * 依赖：已安装的 Chromium / chrome-headless-shell（不依赖 playwright 模块），通过 CDP 读取渲染后的 DOM。
 *
 * 检查项（任一 FAIL 退出码 1）：
 *   1. 图片放大：<img> 或 background-image 的显示尺寸 / 原图尺寸 > 1.25 → FAIL（投影上会糊）。
 *   2. 文字溢出：元素 scrollHeight/scrollWidth 超出自身框，或被 overflow:hidden 的祖先裁掉 → FAIL。
 *   3. 文字碰撞：任意两个可见文字块包围盒相交，或文字压在 <img> 上而不在其父容器设计内（data-overlay-ok 豁免）→ FAIL。
 *   4. 贴边：可见元素距 1920×1080 画布边缘 < 16px 且未声明 data-bleed → WARN。
 *   5. 占位：页面可见"放真实图片"，或 .ph 框里没有加载成功的图片 → FAIL。
 *   6. 来源：页面带 data-copy-source="authored"（自写文案）的元素会被列出，供交付说明逐条标注 → INFO。
 *   7. 数量与图不符：带 data-count="N" 的容器，可见图片数 ≠ N 且没有 data-count-note 说明 → FAIL。
 *   8. 装饰色块占主格：面积 ≥ 画布 12% 的块只有渐变/纯色和文字、没有图片或视频 → WARN（主格应放产品本身）。
 *   9. 字体授权：文字的 font-family 首选是系统/平台私有字体（SF Pro、PingFang、-apple-system 等）→ WARN（只能本机预览）。
 *
 * 选项：--dpr N 按 N 倍输出（4K 投影、Retina 导出）计算放大，默认 1。
 */
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const http = require("node:http");

function findBrowser() {
  const env = process.env.LAUNCH_AUDIT_BROWSER;
  if (env && fs.existsSync(env)) return env;
  const roots = [path.join(os.homedir(), "Library/Caches/ms-playwright"), path.join(os.homedir(), ".cache/ms-playwright")];
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).sort().reverse()) {
      for (const rel of ["chrome-mac/headless_shell", "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-headless-shell-mac-x64/chrome-headless-shell", "chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell"]) {
        const p = path.join(r, d, rel);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  for (const p of ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/chromium", "/usr/bin/google-chrome"]) if (fs.existsSync(p)) return p;
  throw new Error("找不到 Chromium；设置 LAUNCH_AUDIT_BROWSER 指向浏览器可执行文件");
}

const getJSON = (url) => new Promise((res, rej) => http.get(url, (r) => { let b = ""; r.on("data", (c) => (b += c)); r.on("end", () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } }); }).on("error", rej));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGE_FN = (dpr) => `(async () => {
  const DPR = ${dpr};
  const out = { slides: [] };
  const bgSize = {};
  for (const el of document.querySelectorAll('*')) {
    const m = getComputedStyle(el).backgroundImage.match(/url\\(["']?([^"')]+)["']?\\)/);
    if (m && !bgSize[m[1]]) bgSize[m[1]] = await new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.onerror = () => r(null); i.src = m[1]; });
  }
  const PRIVATE_FONT = /^\\s*["']?(SF Pro|SF Compact|-apple-system|BlinkMacSystemFont|system-ui|PingFang|Hiragino|Microsoft YaHei|Segoe UI|Helvetica Neue)/i;
  const slides = [...document.querySelectorAll('.slide, section[data-slide]')];
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  slides.forEach((slide, si) => {
    const sr = slide.getBoundingClientRect();
    const rel = (r) => ({ x: Math.round(r.left - sr.left), y: Math.round(r.top - sr.top), w: Math.round(r.width), h: Math.round(r.height) });
    const label = slide.getAttribute('aria-label') || slide.dataset.slide || String(si + 1);
    const issues = [];
    const add = (level, kind, msg, el) => issues.push({ level, kind, msg, at: el ? rel(el.getBoundingClientRect()) : null });
    // 1 图片放大
    slide.querySelectorAll('img').forEach((img) => {
      if (!vis(img) || !img.naturalWidth) return;
      const r = img.getBoundingClientRect();
      const fit = getComputedStyle(img).objectFit;
      let scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
      if (fit === 'contain') scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
      scale *= DPR;
      if (scale > 1.25) add('FAIL', 'upscale', (img.getAttribute('src') || '').split('/').pop() + ' 放大 ' + scale.toFixed(2) + ' 倍（原图 ' + img.naturalWidth + '×' + img.naturalHeight + '，输出 ' + DPR + 'x）', img);
    });
    slide.querySelectorAll('*').forEach((el) => {
      const s = getComputedStyle(el);
      const m = s.backgroundImage.match(/url\\(["']?([^"')]+)["']?\\)/);
      if (!m || !vis(el) || !bgSize[m[1]]) return;
      const [nw, nh] = bgSize[m[1]]; const r = el.getBoundingClientRect();
      const scale = (s.backgroundSize === 'contain' ? Math.min(r.width / nw, r.height / nh) : Math.max(r.width / nw, r.height / nh)) * DPR;
      if (scale > 1.25) add('FAIL', 'upscale', '背景图 ' + m[1].split('/').pop() + ' 放大 ' + scale.toFixed(2) + ' 倍（原图 ' + nw + '×' + nh + '，输出 ' + DPR + 'x）', el);
    });
    // 7 数量与图不符
    slide.querySelectorAll('[data-count]').forEach((el) => {
      const n = +el.dataset.count, k = [...el.querySelectorAll('img, video')].filter(vis).length;
      if (k !== n && !el.hasAttribute('data-count-note')) add('FAIL', 'count-mismatch', '写着 ' + n + '，只放了 ' + k + ' 张图，且没有 data-count-note 说明差额', el);
    });
    // 8 装饰色块占主格
    slide.querySelectorAll('div, figure, section > *').forEach((el) => {
      if (!vis(el) || el === slide || el.closest('[data-decor-ok]')) return;
      const r = el.getBoundingClientRect();
      if (r.width * r.height < sr.width * sr.height * 0.12 || r.width * r.height > sr.width * sr.height * 0.9) return;
      const s = getComputedStyle(el);
      const painted = /gradient/.test(s.backgroundImage) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== getComputedStyle(slide).backgroundColor);
      if (painted && !el.querySelector('img, video, canvas, svg image') && !/url\\(/.test(s.backgroundImage) && /gradient/.test(s.backgroundImage)) add('WARN', 'decor-block', '大块渐变色块里没有产品图像（主格应放产品本身）', el);
    });
    // 5 占位
    const emptyPh = [...slide.querySelectorAll('.ph')].some((ph) => ![...ph.querySelectorAll('img, video')].some((m) => m.naturalWidth || m.videoWidth));
    if (emptyPh || /放真实图片/.test(slide.innerText)) add('FAIL', 'placeholder', '页面仍有"放真实图片"占位');
    // 2/3 文字块
    const texts = [...slide.querySelectorAll('p, h1, h2, h3, h4, li, dt, dd, span, b, small')].filter((el) => vis(el) && el.innerText.trim() && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    texts.forEach((el) => {
      if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflow !== 'visible') add('FAIL', 'overflow', '文字被截断：' + el.innerText.slice(0, 20), el);
      let p = el.parentElement;
      const r = el.getBoundingClientRect();
      while (p && p !== slide.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflow !== 'visible' || p === slide) {
          const pr = p.getBoundingClientRect();
          if (r.bottom > pr.bottom + 1 || r.right > pr.right + 1 || r.top < pr.top - 1 || r.left < pr.left - 1) { add('FAIL', 'clipped', '文字超出容器：' + el.innerText.slice(0, 20), el); break; }
        }
        if (p === slide) break;
        p = p.parentElement;
      }
    });
    const boxes = texts.map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ix > 2 && iy > 2) add('FAIL', 'collision', '文字相互重叠：「' + a.el.innerText.slice(0, 12) + '」与「' + b.el.innerText.slice(0, 12) + '」', a.el);
    }
    slide.querySelectorAll('img').forEach((img) => {
      if (!vis(img)) return;
      const ir = img.getBoundingClientRect();
      boxes.forEach(({ el, r }) => {
        if (el.closest('[data-overlay-ok]') || img.parentElement.contains(el)) return;
        const ix = Math.min(ir.right, r.right) - Math.max(ir.left, r.left), iy = Math.min(ir.bottom, r.bottom) - Math.max(ir.top, r.top);
        if (ix > 4 && iy > 4) add('FAIL', 'collision', '文字压在图片上：「' + el.innerText.slice(0, 12) + '」', el);
      });
    });
    // 4 贴边
    [...slide.children].forEach((el) => {
      if (!vis(el) || el.closest('[data-bleed]')) return;
      const r = el.getBoundingClientRect();
      if (r.width >= sr.width - 1 && r.height >= sr.height - 1) return;
      const m = Math.min(r.left - sr.left, r.top - sr.top, sr.right - r.right, sr.bottom - r.bottom);
      if (m < 16 && m > -1) add('WARN', 'edge', '距画布边缘 ' + Math.round(m) + 'px', el);
    });
    // 9 字体授权
    const fams = new Set(texts.map((el) => getComputedStyle(el).fontFamily).filter((f) => PRIVATE_FONT.test(f)));
    fams.forEach((f) => add('WARN', 'font-license', '首选字体只能本机预览，交付前换成可分发字体：' + f.slice(0, 60)));
    // 6 自写文案
    slide.querySelectorAll('[data-copy-source="authored"]').forEach((el) => add('INFO', 'authored-copy', '自写文案，交付说明需标注：' + el.innerText.slice(0, 30), el));
    out.slides.push({ label, issues });
  });
  return JSON.stringify(out);
})()`;

async function main() {
  const file = process.argv[2];
  if (!file) { console.error("用法：node scripts/audit_launch_page.cjs <page.html> [--out report.json]"); process.exit(2); }
  const outIdx = process.argv.indexOf("--out");
  const dprIdx = process.argv.indexOf("--dpr");
  const dpr = dprIdx > 0 ? Number(process.argv[dprIdx + 1]) || 1 : 1;
  const url = "file://" + path.resolve(file);
  const port = 9300 + Math.floor(Math.random() * 500);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "launch-audit-"));
  const br = spawn(findBrowser(), ["--headless=new", "--no-sandbox", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--window-size=1920,1080", "--force-device-scale-factor=1", "about:blank"], { stdio: "ignore" });
  try {
    let targets;
    for (let i = 0; i < 50; i++) { try { targets = await getJSON(`http://127.0.0.1:${port}/json`); break; } catch { await sleep(200); } }
    const page = targets.find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r, { once: true }));
    let id = 0; const pending = new Map();
    ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    await send("Page.enable");
    await send("Page.navigate", { url });
    await sleep(2500);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))))", awaitPromise: true });
    const res = await send("Runtime.evaluate", { expression: PAGE_FN(dpr), returnByValue: true, awaitPromise: true });
    ws.close();
    if (res.result.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails).slice(0, 800));
    const report = JSON.parse(res.result.result.value);
    let fail = 0;
    for (const s of report.slides) {
      const counts = s.issues.reduce((a, x) => ((a[x.level] = (a[x.level] || 0) + 1), a), {});
      console.log(`${counts.FAIL ? "FAIL" : "PASS"} ${s.label}  ${JSON.stringify(counts)}`);
      for (const x of s.issues) console.log(`  ${x.level} ${x.kind} ${x.msg}${x.at ? ` @(${x.at.x},${x.at.y} ${x.at.w}×${x.at.h})` : ""}`);
      fail += counts.FAIL || 0;
    }
    if (outIdx > 0) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(report, null, 2));
    process.exitCode = fail ? 1 : 0;
  } finally { br.kill(); }
}
main().catch((e) => { console.error(e); process.exit(2); });
