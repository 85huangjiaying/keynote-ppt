/*
 * 光感模板绘制器：每个 <canvas data-render="name"> 由同名函数绘制。
 * 规则来源：references/launch-luminous-grammar.md（L01–L24、F1–F16）。
 * 所有随机都用固定种子，保证渲染证据可复现；数据写在 data-* 属性里，替换数据不改代码。
 */
(() => {
  const R = {};
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
  const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const ramp = (stops, t) => {
    t = Math.max(0, Math.min(1, t));
    const n = stops.length - 1; const i = Math.min(n - 1, Math.floor(t * n));
    return mixHex(stops[i], stops[i + 1], t * n - i);
  };
  const nums = (el, key) => (el.dataset[key] || "").split(",").filter(Boolean).map(Number);

  function smooth(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
  }
  function line(ctx, pts, style, width, glow = 0, dash = null, curved = true) {
    ctx.save();
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (glow) { ctx.shadowBlur = glow; ctx.shadowColor = typeof style === "string" ? style : "#ffffff"; }
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    if (curved) smooth(ctx, pts); else pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke(); ctx.restore();
  }
  function glowDot(ctx, x, y, r, color, glow, core = color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, glow);
    g.addColorStop(0, rgba(color, 0.85)); g.addColorStop(0.3, rgba(color, 0.3)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, glow, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function blob(ctx, x, y, rx, ry, color, alpha, blur) {
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function text(ctx, s, x, y, size, color, align = "left", weight = 400) {
    ctx.save(); ctx.font = `${weight} ${size}px "Launch Inter", "Launch Noto SC", sans-serif`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); ctx.restore();
  }
  const iso = (cx, cy, hw, hh) => (u, v) => [cx + (u - v) * hw, cy + (u + v) * hh];
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }

  /* L01 样本收敛成规律：透视坐标盒 + S 形光幕 + 暖色散点 + 峰顶白光 */
  R.glowSurface = (ctx, el) => {
    ctx.strokeStyle = "rgba(255,255,255,.11)"; ctx.lineWidth = 1.5;
    const F = [[420, 900], [1380, 900], [1560, 760], [620, 760]];
    for (let i = 0; i <= 6; i += 1) { const t = i / 6; ctx.beginPath(); ctx.moveTo(420 + 960 * t, 900); ctx.lineTo(620 + 940 * t, 760); ctx.lineTo(620 + 940 * t, 300); ctx.stroke(); }
    for (let i = 0; i <= 5; i += 1) { const y = 760 - i * 92; ctx.beginPath(); ctx.moveTo(420, y + 140); ctx.lineTo(620, y); ctx.lineTo(1560, y); ctx.stroke(); }
    poly(ctx, F); ctx.stroke();
    const sig = (t) => 1 / (1 + Math.exp(-(t - 0.55) * 9));
    const P = (t) => [470 + t * 900, 880 - 520 * sig(t)];
    const stops = ["#f2b48f", "#f4f6ff", "#7d86e8", "#2a2f7a"];
    for (let i = 0; i <= 420; i += 1) {
      const t = i / 420; const [x, y] = P(t);
      const g = ctx.createLinearGradient(x, y, x + 170, y + 120);
      g.addColorStop(0, rgba(ramp(stops, t), 0.75)); g.addColorStop(1, rgba(ramp(stops, t), 0));
      ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 170, y + 120 + (1 - t) * 40); ctx.stroke();
    }
    const curve = []; for (let i = 0; i <= 60; i += 1) curve.push(P(i / 60));
    line(ctx, curve, "rgba(244,246,255,.95)", 3, 14);
    const r = rng(11);
    for (let i = 0; i < 160; i += 1) {
      const t = Math.pow(r(), 1.8) * 0.62; const [x, y] = P(t);
      const spread = (1 - t) * 70;
      const px = x + (r() - 0.5) * 90; const py = y + (r() - 0.35) * spread + 10;
      ctx.fillStyle = rgba(r() > 0.5 ? "#f0a25a" : "#f2a08f", 0.55 + r() * 0.45);
      ctx.beginPath(); ctx.arc(px, py, 2 + r() * 3.5, 0, Math.PI * 2); ctx.fill();
    }
    const [ex, ey] = P(1);
    glowDot(ctx, ex, ey, 10, "#ffffff", 120); glowDot(ctx, ex, ey, 4, "#c8d0ff", 40, "#ffffff");
  };

  /* L02 词语波形：沿语义推进由冷变暖的色团 + 白色虚线路径 + 两条包络线 */
  R.wordWave = (ctx) => {
    [[960, 600, 220, 150, "#3b5bd6"], [1180, 530, 170, 120, "#c27bb4"], [1340, 520, 170, 140, "#ee7a5e"], [1520, 520, 200, 180, "#f2a23a"], [1640, 520, 210, 210, "#f5d23c"]]
      .forEach(([x, y, rx, ry, c]) => blob(ctx, x, y, rx, ry, c, 0.78, 70));
    const A = [[560, 520], [900, 410], [1115, 540], [1345, 470], [1540, 650], [1765, 480]];
    line(ctx, [A[0], [760, 470], [900, 330], [1060, 450], [1300, 400], [1420, 470], [1560, 470], [1700, 420], [1800, 330]], "rgba(176,101,106,.95)", 2.5);
    line(ctx, [A[0], [760, 600], [900, 740], [1080, 580], [1250, 620], [1400, 600], [1520, 700], [1620, 830], [1720, 760], [1800, 640]], "rgba(212,177,58,.95)", 2.5);
    line(ctx, A, "rgba(255,255,255,.9)", 2, 0, [3, 10]);
    A.forEach(([x, y]) => glowDot(ctx, x, y, 7, "#ffffff", 22));
  };

  /* L03 柔光面积谱 + 曲线网格 */
  R.glowAreaSpec = (ctx) => {
    const rows = [
      [["#e0837a", 40], ["#9a7bd9", 60], ["#6fb4d9", 40]],
      [["#9a7bd9", 60], ["#5f7fe0", 60], ["#6fb4d9", 40]],
      [["#5f7fe0", 60], ["#6fb4d9", 40], ["#9ad0a4", 20]],
    ];
    rows.forEach((row, ri) => {
      const base = 380 + ri * 310; const x0 = 90, w = 800;
      row.forEach(([c, v], k) => {
        const cx = x0 + w * (0.14 + k * 0.36); const h = (v / 60) * 190; const sg = 150;
        ctx.save(); ctx.filter = "blur(26px)"; ctx.fillStyle = rgba(c, 0.85); ctx.beginPath(); ctx.moveTo(cx - 3 * sg, base);
        for (let x = -3 * sg; x <= 3 * sg; x += 10) ctx.lineTo(cx + x, base - h * Math.exp(-(x * x) / (2 * sg * sg)));
        ctx.lineTo(cx + 3 * sg, base); ctx.closePath(); ctx.fill(); ctx.restore();
      });
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
      row.forEach(([c], k) => g.addColorStop(0.14 + k * 0.36, c));
      line(ctx, [[x0, base], [x0 + w, base]], g, 4, 12, null, false);
    });
    const curves = [
      [[1, 1, 2, 2, 2, 3, 3, 2], [3, 4, 5, 5, 6, 6, 5, 6]],
      [[2, 2, 0, 1, 2, 1, 4, 3], [6, 6, 5, 4, 5, 5, 6, 5]],
      [[4, 4, 3, 4, 4, 3, 2, 1], [6, 6, 5, 5, 5, 5, 4, 0]],
    ];
    curves.forEach((pair, ri) => {
      const top = 150 + ri * 310, left = 1010, cw = 116, chh = 34;
      ctx.strokeStyle = "rgba(47,99,201,.85)"; ctx.lineWidth = 2;
      for (let c = 0; c < 8; c += 1) { ctx.beginPath(); ctx.moveTo(left + 58 + c * cw, top); ctx.lineTo(left + 58 + c * cw, top + 7 * chh); ctx.stroke(); }
      for (let r = 0; r < 7; r += 1) { ctx.beginPath(); ctx.moveTo(left, top + 17 + r * chh); ctx.lineTo(left + 8 * cw, top + 17 + r * chh); ctx.stroke(); }
      pair.forEach((lv) => {
        ctx.save(); ctx.strokeStyle = "#f2f2f2"; ctx.lineWidth = 2.5; ctx.beginPath();
        const X = (c) => left + c * cw, Y = (l) => top + 17 + l * chh;
        ctx.moveTo(X(0), Y(lv[0]));
        lv.forEach((l, c) => {
          ctx.lineTo(X(c) + cw * 0.5, Y(l));
          if (c < lv.length - 1) ctx.bezierCurveTo(X(c) + cw * 0.78, Y(l), X(c + 1) - cw * 0.22, Y(lv[c + 1]), X(c + 1), Y(lv[c + 1]));
        });
        ctx.stroke(); ctx.restore();
      });
    });
  };

  /* L05 技术栈分层：粒子 → 模型板 → 参数点阵 → 网络 → 发光产出 */
  R.layerStack = (ctx) => {
    const cx = 1240; const H = [205, 395, 575, 745, 920]; const hw = 380, hh = 150;
    const r = rng(5);
    for (let i = 0; i < 80; i += 1) {
      const u = r() - 0.5, v = r() - 0.5; const [x, y] = iso(cx, H[0], hw, hh)(u, v);
      const c = ["#fff4d6", "#f2c98a", "#f2a6a6"][i % 3]; const s = 2 + r() * 10;
      glowDot(ctx, x, y - r() * 60, s * 0.5, c, s * 1.6);
    }
    glowDot(ctx, cx - 60, H[0] - 30, 8, "#fff4d6", 70);
    const rh = (cy) => [iso(cx, cy, hw, hh)(-0.5, -0.5), iso(cx, cy, hw, hh)(0.5, -0.5), iso(cx, cy, hw, hh)(0.5, 0.5), iso(cx, cy, hw, hh)(-0.5, 0.5)];
    let g = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, "rgba(43,58,122,.95)"); g.addColorStop(1, "rgba(26,35,80,.9)");
    poly(ctx, rh(H[1])); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(127,176,255,.35)"; ctx.stroke();
    ctx.save(); ctx.translate(cx, H[1]); ctx.scale(1, hh / hw); ctx.fillStyle = "#fff"; ctx.beginPath();
    ctx.moveTo(-60, -60); ctx.quadraticCurveTo(0, -20, 60, -60); ctx.quadraticCurveTo(20, 0, 60, 60); ctx.quadraticCurveTo(0, 20, -60, 60); ctx.quadraticCurveTo(-20, 0, -60, -60); ctx.fill(); ctx.restore();
    poly(ctx, rh(H[2])); g = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, "rgba(122,42,58,.55)"); g.addColorStop(0.5, "rgba(26,35,80,.5)"); g.addColorStop(1, "rgba(26,35,80,.35)");
    ctx.fillStyle = g; ctx.fill();
    for (let a = 0; a < 9; a += 1) for (let b = 0; b < 9; b += 1) {
      const [x, y] = iso(cx, H[2], hw, hh)(-0.44 + a * 0.11, -0.44 + b * 0.11); const on = r() > 0.72;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = on ? "#7fb0ff" : "rgba(127,176,255,0)"; ctx.strokeStyle = "rgba(127,176,255,.45)"; ctx.lineWidth = 1.5;
      ctx.fillRect(-7, -7, 14, 14); ctx.strokeRect(-7, -7, 14, 14); ctx.restore();
    }
    const nodes = [];
    for (let a = 0; a < 8; a += 1) for (let b = 0; b < 8; b += 1) if (r() > 0.2) nodes.push(iso(cx, H[3], hw, hh)(-0.44 + a * 0.125, -0.44 + b * 0.125));
    ctx.strokeStyle = "rgba(156,196,255,.35)"; ctx.lineWidth = 1.2;
    nodes.forEach((p, i) => { const q = nodes[i + 1]; if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 90) { ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); } });
    ctx.strokeStyle = "rgba(200,216,106,.7)";
    [3, 11, 19, 27].forEach((i) => { const p = nodes[i]; if (!p) return; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(cx + (p[0] - cx) * 0.3, H[2] + 40); ctx.stroke(); });
    nodes.forEach(([x, y], i) => glowDot(ctx, x, y, 4, i % 7 === 0 ? "#c8d86a" : "#9cc4ff", 10));
    ctx.save(); ctx.shadowBlur = 90; ctx.shadowColor = "#f08aa8";
    poly(ctx, rh(H[4])); g = ctx.createLinearGradient(cx - hw, H[4], cx + hw, H[4]); g.addColorStop(0, "#5d5bff"); g.addColorStop(0.45, "#f08aa8"); g.addColorStop(0.75, "#f5b04a"); g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
  };

  /* L06 光门海报：等距发光平面 + 光锥 + 光针 + 散景 */
  R.lightPortal = (ctx) => {
    const cx = 960, cy = 860, hw = 560, hh = 190; const P = iso(cx, cy, hw, hh);
    const C = [P(-0.5, -0.5), P(0.5, -0.5), P(0.5, 0.5), P(-0.5, 0.5)];
    const cone = ctx.createLinearGradient(0, 860, 0, 120); cone.addColorStop(0, "rgba(140,140,220,.38)"); cone.addColorStop(1, "rgba(140,140,220,0)");
    poly(ctx, [C[3], C[1], [cx + hw * 1.6, 0], [cx - hw * 1.6, 0]]); ctx.fillStyle = cone; ctx.fill();
    ctx.save(); ctx.shadowBlur = 80; ctx.shadowColor = "#c79ae6";
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, hw);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#7fe6e0"); g.addColorStop(0.7, "#c79ae6"); g.addColorStop(1, "#6b6fb8");
    poly(ctx, C); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2;
    for (let a = 0; a < 10; a += 1) for (let b = 0; b < 4; b += 1) {
      const u = -0.46 + a * 0.095, v = -0.46 + b * 0.24;
      poly(ctx, [P(u, v), P(u + 0.07, v), P(u + 0.07, v + 0.18), P(u, v + 0.18)]); ctx.stroke();
    }
    const r = rng(9);
    for (let i = 0; i < 18; i += 1) {
      const x = 640 + r() * 1100, base = 640 + r() * 200, h = 140 + r() * 420;
      const c = ["#ffffff", "#9cc0ff", "#c8a8ff"][i % 3];
      ctx.strokeStyle = rgba(c, 0.7); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.stroke();
      glowDot(ctx, x, base - h, 4 + r() * 3, c, 14);
    }
    for (let i = 0; i < 26; i += 1) blob(ctx, r() * 1920, 200 + r() * 700, 8 + r() * 14, 8 + r() * 14, ["#f2a6a6", "#f5b07a", "#7fe6e0", "#c8a8ff"][i % 4], 0.45, 4);
  };

  /* L07 光栅板：点线光柱组成的透视板，左侧景深 */
  R.lightLattice = (ctx) => {
    const slabs = [[420, 620, 260, 360, 6, 0.35], [600, 560, 300, 430, 3, 0.55], [820, 500, 340, 470, 0, 0.8], [1080, 470, 340, 470, 0, 0.9], [1320, 520, 320, 420, 0, 0.75]];
    slabs.forEach(([x0, y0, w, h, blur, a], si) => {
      ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.globalAlpha = a;
      const sk = -0.42;
      poly(ctx, [[x0, y0], [x0 + w, y0 + w * sk], [x0 + w, y0 + w * sk + h], [x0, y0 + h]]);
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, "rgba(74,106,214,.15)"); g.addColorStop(1, "rgba(74,106,214,.5)"); ctx.fillStyle = g; ctx.fill();
      for (let x = 0; x <= w; x += 24) {
        const yy = y0 + x * sk; ctx.strokeStyle = "rgba(200,220,255,.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + x, yy); ctx.lineTo(x0 + x, yy + h); ctx.stroke();
        for (let k = 0; k <= h; k += 40) { const c = (k / 40 + si) % 2 ? "#f5b07a" : "#9cc0ff"; glowDot(ctx, x0 + x, yy + k, 2.6, c, 8); }
      }
      ctx.restore();
    });
  };

  /* L08 实物 → 数据：同一个形状函数，一边是发光实物，一边是数字矩阵 */
  R.objectToData = (ctx) => {
    const shape = (u, v) => { // u: -1..1, v: 0..1（0 = 伞顶）
      if (v < 0.32) { const d = (u * u) / 1 + ((v - 0.32) * (v - 0.32)) / (0.32 * 0.32); return d < 1 ? 1 - v : 0; }
      const k = Math.abs(Math.sin(u * 9 + v * 3)) > 0.55 && Math.abs(u) < 0.75 * (1.1 - v) ? 1 - v : 0; return k;
    };
    const ox = 480, oy = 330, sw = 230, sh = 560;
    const dome = ctx.createRadialGradient(ox, oy + 120, 10, ox, oy + 120, 260);
    dome.addColorStop(0, "rgba(159,245,216,.95)"); dome.addColorStop(1, "rgba(95,240,200,.15)");
    ctx.save(); ctx.shadowBlur = 50; ctx.shadowColor = "#5ff0c8"; ctx.fillStyle = dome; ctx.beginPath(); ctx.ellipse(ox, oy + 180, sw, 180, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    const r = rng(3);
    for (let i = 0; i < 14; i += 1) {
      const x = ox - 170 + i * 26; const pts = [[x, oy + 180]];
      for (let k = 1; k <= 6; k += 1) pts.push([x + Math.sin(k * 1.3 + i) * 18 * (k / 6), oy + 180 + k * 70 * (0.7 + r() * 0.5)]);
      ctx.save(); ctx.globalAlpha = 0.75; line(ctx, pts, "rgba(95,240,200,.55)", 2 + r() * 2, 10); ctx.restore();
    }
    const mx = 1260, my = 300, cw = 30, ch = 36;
    ctx.font = '500 26px "Launch Inter", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let row = 0; row < 16; row += 1) for (let col = 0; col < 15; col += 1) {
      const u = (col - 7) / 7, v = row / 15; const s = shape(u, v);
      if (!s) continue;
      ctx.fillStyle = rgba(v < 0.32 ? "#9ff5d8" : "#5ff0c8", 0.25 + s * 0.75);
      ctx.fillText(v < 0.1 ? "0" : v < 0.32 ? (col % 3 ? "8" : "0") : "2", mx + col * cw, my + row * ch);
    }
    line(ctx, [[ox, oy], [mx + 7 * cw, my]], "rgba(255,255,255,.7)", 1.5, 0, [5, 6], false);
    line(ctx, [[ox + sw, oy + 180], [mx + 14 * cw, my + 5 * ch]], "rgba(255,255,255,.7)", 1.5, 0, [5, 6], false);
    line(ctx, [[ox - 40, oy + 640], [mx + 3 * cw, my + 13 * ch]], "rgba(255,255,255,.7)", 1.5, 0, [5, 6], false);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.5; ctx.strokeRect(mx + 9 * cw, my - 22, 3 * cw, 40); ctx.strokeRect(mx + 2 * cw, my + 12 * ch, 2 * cw, 40);
  };

  /* L09 像素热力 HUD */
  R.hudSpectra = (ctx) => {
    const cx = 960, cy = 540, px = 24;
    for (let y = cy - 300; y < cy + 300; y += px) for (let x = cx - 300; x < cx + 300; x += px) {
      const dx = (x - cx) / 300, dy = (y - cy) / 300; const d = Math.hypot(dx * 1.1, dy * 0.85);
      if (d > 1) continue;
      const inSel = x > cx - 120 && x < cx + 170 && y > cy - 230 && y < cy + 190;
      const t = (y - (cy - 230)) / 420 + Math.sin(x / 37) * 0.06 + Math.sin(x / 13 + y / 29) * 0.03;
      const hot = Math.hypot((x - cx - 20) / 150, (y - cy - 120) / 66) + Math.sin(x / 19) * 0.12 < 1;
      const edge = x < cx - 96 || x > cx + 146 ? 0.25 : 0;
      if (inSel) ctx.fillStyle = hot ? "#fff8e8" : t - edge > 0.38 ? mix("#e8261e", "#ff5a3a", Math.min(1, (t - 0.38) * 2)) : mix("#1a1a8a", "#2a2ad8", Math.max(0, t) / 0.38);
      else ctx.fillStyle = mix("#111111", "#5a5a5a", Math.max(0, 1 - d) * 0.9);
      ctx.fillRect(x, y, px - 1, px - 1);
    }
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 230, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(cx - 230, cy - 200, 400, 400);
    ctx.setLineDash([6, 6]); ctx.strokeRect(cx - 120, cy - 330, 330, 520); ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.moveTo(60, cy); ctx.lineTo(cx - 330, cy); ctx.moveTo(cx + 330, cy); ctx.lineTo(1860, cy); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.fillRect(cx - 3, 40, 6, 40); ctx.fillRect(cx - 3, 1000, 6, 40);
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(1700, 200, 90, 0, Math.PI * 2); ctx.stroke(); ctx.strokeRect(1670, 170, 60, 60);
  };

  /* L10 混乱 → 秩序：缠绕曲线在竖线处收束为正交线路 */
  R.chaosToOrder = (ctx) => {
    const r = rng(21); const exits = []; for (let k = 0; k < 7; k += 1) exits.push(250 + k * 120);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 740, 1080); ctx.clip();
    for (let i = 0; i < 46; i += 1) {
      const cx = 80 + r() * 640, cy = 180 + r() * 860, rr = 90 + r() * 220; const pts = [];
      for (let a = 0; a <= 8; a += 1) { const t = (a / 8) * Math.PI * 2; pts.push([cx + Math.cos(t) * rr * (0.6 + r() * 0.6), cy + Math.sin(t) * rr * (0.6 + r() * 0.6)]); }
      pts.push(pts[0]); line(ctx, pts, "rgba(235,235,235,.5)", 1.3);
    }
    exits.forEach((y) => { for (let j = 0; j < 4; j += 1) line(ctx, [[200 + r() * 400, 200 + r() * 800], [600, y + (r() - 0.5) * 60], [740, y]], "rgba(235,235,235,.6)", 1.3); });
    ctx.restore();
    line(ctx, [[740, 150], [740, 1060]], "rgba(255,255,255,.35)", 1.5, 0, null, false);
    const V = "#8a4dff";
    exits.forEach((y) => line(ctx, [[740, y], [960, y]], "rgba(255,255,255,.55)", 1.5, 0, null, false));
    line(ctx, [[960, exits[0]], [960, 1060]], "rgba(255,255,255,.55)", 1.5, 0, null, false);
    exits.slice(4).forEach((y) => line(ctx, [[960, y], [1180, y]], "rgba(255,255,255,.55)", 1.5, 0, null, false));
    line(ctx, [[1180, exits[4]], [1180, exits[6]]], "rgba(255,255,255,.55)", 1.5, 0, null, false);
    exits.forEach((y) => { glowDot(ctx, 740, y, 3, V, 18, "#cdb6ff"); glowDot(ctx, 960, y, 9, V, 30, V); });
    exits.slice(4).forEach((y) => glowDot(ctx, 1180, y, 9, V, 30, V));
  };

  /* L11 光路路由 */
  R.lightRoute = (ctx) => {
    // 环境光只来自光路终点一处（R5）；背景不自带彩色渐变
    blob(ctx, 1470, 520, 420, 300, "#5a1fd6", 0.22, 160);
    const s = 120, gap = 36, x0 = 330, y0 = 290;
    const cell = (c, r) => [x0 + c * (s + gap), y0 + r * (s + gap)];
    const route = [[0, 0], [2, 0], [2, 1], [4, 1], [4, 2], [6, 2]];
    const lit = new Set(["1,0", "2,0", "2,1", "3,1", "4,1", "4,2", "5,2", "6,2", "0,0"]);
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 8; c += 1) {
      const [x, y] = cell(c, r); const on = lit.has(`${c},${r}`);
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, s, s, 18);
      // 未被调用的格子降级为暗描边（R7）；只有路由经过的格子有填充
      if (on) { ctx.fillStyle = "rgba(124,88,240,.85)"; ctx.fill(); }
      ctx.strokeStyle = on ? "rgba(200,180,255,.9)" : "rgba(74,47,176,.45)"; ctx.lineWidth = on ? 2 : 1.5; ctx.stroke(); ctx.restore();
    }
    const pts = route.map(([c, r]) => { const [x, y] = cell(c, r); return [x + s / 2, y + s / 2]; });
    const g = ctx.createLinearGradient(pts[0][0], 0, pts[pts.length - 1][0], 0); g.addColorStop(0, "#b08cff"); g.addColorStop(1, "#ffffff");
    ctx.save(); ctx.filter = "blur(18px)"; line(ctx, pts, g, 90, 0, null, false); ctx.restore();
    line(ctx, pts, g, 64, 30, null, false);
    [pts[0], pts[pts.length - 1]].forEach(([x, y]) => { for (let a = 0; a < 6; a += 1) { const t = (a / 6) * Math.PI; line(ctx, [[x - Math.cos(t) * 20, y - Math.sin(t) * 20], [x + Math.cos(t) * 20, y + Math.sin(t) * 20]], "#ffffff", 4, 6, null, false); } });
  };

  /* L12 内容隧道 */
  R.contentTunnel = (ctx) => {
    const cx = 960, cy = 600;
    const pool = ctx.createRadialGradient(cx, cy + 60, 10, cx, cy + 60, 340);
    pool.addColorStop(0, "#a8c4ff"); pool.addColorStop(0.45, "#3f6fd8"); pool.addColorStop(1, "rgba(10,20,60,0)");
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(cx, cy + 60, 340, 260, 0, 0, Math.PI * 2); ctx.fill();
    const pal = ["#3d4a6a", "#5a4a3a", "#2e5a4a", "#6a3a4a", "#4a3d6a", "#6a5a3a", "#2e4a6a"];
    const r = rng(17);
    [[300, 0.75, 12, 90], [540, 0.8, 14, 160], [820, 0.82, 14, 250], [1150, 0.85, 14, 360]].forEach(([rx, k, n, w], ring) => {
      for (let i = 0; i < n; i += 1) {
        const t = (i / n) * Math.PI * 2 + ring * 0.3; const x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * rx * k;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t + Math.PI / 2); ctx.globalAlpha = 0.45 + ring * 0.17;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); const c = pal[Math.floor(r() * pal.length)];
        g.addColorStop(0, c); g.addColorStop(1, mix(c, "#ffffff", 0.25));
        ctx.beginPath(); ctx.roundRect(-w / 2, -w * 0.3, w, w * 0.6, 10); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
      }
    });
    ctx.fillStyle = "#05070d"; ctx.beginPath(); ctx.arc(cx, cy - 34, 9, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.roundRect(cx - 12, cy - 24, 24, 62, 8); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.roundRect(cx - 10, cy + 40, 20, 80, 8); ctx.fill(); ctx.restore();
  };

  /* L13 轨迹投影 HUD */
  R.hudProjection = (ctx) => {
    const L = 560, Rr = 1380, T = 160, B = 780;
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, Rr - L, 170); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2;
    for (let x = L - 200; x < Rr; x += 26) { ctx.beginPath(); ctx.moveTo(x, T + 170); ctx.lineTo(x + 170, T); ctx.stroke(); }
    ctx.restore();
    line(ctx, [[L, 330], [Rr, 330]], "rgba(255,255,255,.8)", 2, 0, null, false);
    for (let i = 0; i < 6; i += 1) line(ctx, [[640 + i * 140, 322], [640 + i * 140, 338]], "rgba(255,255,255,.8)", 2, 0, null, false);
    line(ctx, [[L, 700], [980, 700], [1120, 640], [1220, 330], [1260, 160]], "rgba(255,255,255,.55)", 1.5);
    line(ctx, [[L, 740], [1060, 740], [1220, 640], [1330, 330], [1370, 160]], "rgba(255,255,255,.55)", 1.5);
    ctx.save(); ctx.filter = "blur(24px)"; line(ctx, [[1080, 690], [1180, 560], [1250, 330], [1290, 120]], "rgba(232,87,42,.65)", 60); ctx.restore();
    const g = ctx.createLinearGradient(0, 720, 0, 120); g.addColorStop(0, "#e8b84a"); g.addColorStop(0.35, "#e8b84a"); g.addColorStop(0.6, "#e8572a"); g.addColorStop(1, "#ff3a1a");
    line(ctx, [[L, 720], [1000, 718], [1120, 680], [1200, 520], [1260, 300], [1290, 120]], g, 7);
    line(ctx, [[540, 470], [1380, 470]], "rgba(255,255,255,.85)", 3, 0, [26, 14], false);
    line(ctx, [[760, 470], [760, 780]], "rgba(255,255,255,.85)", 3, 0, [26, 14], false);
    ctx.save(); ctx.translate(760, 470); ctx.rotate(Math.PI / 4); ctx.fillStyle = "#000"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(470, 720, 76, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(1290, 110, 76, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(1690, 110, 80, 80); ctx.fillStyle = "#e8b84a"; ctx.fillRect(1712, 132, 36, 36);
  };

  /* L14 离群点高光：地面混合两类点，只有红色一类向上逃逸，最极端的放大成主角 */
  R.outlierScatter = (ctx) => {
    const O = [520, 860]; const X = [880, 70], Z = [300, -170], Y = [0, -620];
    const P = (u, w, h) => [O[0] + X[0] * u + Z[0] * w + Y[0] * h, O[1] + X[1] * u + Z[1] * w + Y[1] * h];
    ctx.strokeStyle = "rgba(255,255,255,.1)"; ctx.lineWidth = 1.2;
    for (let i = 0; i <= 8; i += 1) { const t = i / 8; [[P(t, 0, 0), P(t, 1, 0), P(t, 1, 1)], [P(0, t, 0), P(1, t, 0)], [P(0, t, 0), P(0, t, 1)], [P(0, 0, t), P(0, 1, t), P(1, 1, t)]].forEach((pp) => { ctx.beginPath(); pp.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); }); }
    const r = rng(29); const pts = [];
    for (let i = 0; i < 760; i += 1) pts.push([r(), r(), Math.pow(r(), 6) * 0.08, r() > 0.5 ? "#f0e2c0" : "#d8262a"]);
    for (let i = 0; i < 26; i += 1) pts.push([0.55 + r() * 0.4, 0.4 + r() * 0.5, 0.1 + Math.pow(r(), 1.6) * 0.6, "#d8262a"]);
    pts.sort((a, b) => b[1] - a[1]).forEach(([u, w, h, c]) => { const [x, y] = P(u, w, h); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill(); });
    const [bx, by] = P(0.92, 0.85, 0.95);
    const g = ctx.createRadialGradient(bx - 12, by - 14, 4, bx, by, 36); g.addColorStop(0, "#ffd0d4"); g.addColorStop(0.35, "#e85a62"); g.addColorStop(1, "#8a0f14");
    ctx.save(); ctx.shadowBlur = 40; ctx.shadowColor = "#e85a62"; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 36, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };

  /* L16 纵深字标：字形逐层缩进成门洞，门洞里是天空 */
  R.extrudedPortal = (ctx, el) => {
    const glyph = el.dataset.glyph || "AI"; const vx = 1300, vy = 520, size = 780;
    const ground = ctx.createRadialGradient(1260, 960, 10, 1260, 960, 520); ground.addColorStop(0, "rgba(200,220,240,.55)"); ground.addColorStop(1, "rgba(200,220,240,0)");
    ctx.fillStyle = ground; ctx.beginPath(); ctx.ellipse(1260, 960, 560, 110, 0, 0, Math.PI * 2); ctx.fill();
    const draw = (c, k, fill) => { const s = 1 - k * 0.022; c.save(); c.translate(vx, vy); c.scale(s, s); c.translate(-vx, -vy); c.font = `900 ${size}px "Launch Inter", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = fill; c.fillText(glyph, vx, vy + k * 4); c.restore(); };
    for (let k = 0; k < 12; k += 1) draw(ctx, k, mix("#1c1c1e", "#e8eef4", k / 12));
    const off = document.createElement("canvas"); off.width = 1920; off.height = 1080; const o = off.getContext("2d");
    draw(o, 12, "#fff"); o.globalCompositeOperation = "source-in";
    const sky = o.createLinearGradient(0, 200, 0, 900); sky.addColorStop(0, "#d6e6f5"); sky.addColorStop(0.6, "#a9c8e6"); sky.addColorStop(1, "#7fa3c8"); o.fillStyle = sky; o.fillRect(0, 0, 1920, 1080);
    ctx.drawImage(off, 0, 0);
    ctx.fillStyle = "#0a0a0c"; ctx.beginPath(); ctx.arc(1240, 878, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(1232, 886, 16, 58);
    glowDot(ctx, 1330, 820, 4, "#ffffff", 10);
  };

  /* L17 实物 + 反光地面（陀螺为占位，交付时换真实产品图） */
  R.heroReflection = (ctx) => {
    const plane = ctx.createLinearGradient(0, 640, 0, 1080); plane.addColorStop(0, "#15161a"); plane.addColorStop(1, "#08090b");
    poly(ctx, [[0, 690], [1920, 560], [1920, 1080], [0, 1080]]); ctx.fillStyle = plane; ctx.fill();
    const spec = ["#7fe0f0", "#b08cff", "#f0d080", "#ff8aa8", "#ffffff"]; const r = rng(31);
    for (let i = 0; i < 14; i += 1) {
      const y = 700 + i * 24 + r() * 10, x0 = 80 + r() * 300, x1 = x0 + 600 + r() * 700;
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, rgba(spec[i % 5], 0)); g.addColorStop(0.5, rgba(spec[i % 5], 0.7)); g.addColorStop(1, rgba(spec[i % 5], 0));
      ctx.save(); ctx.filter = "blur(3px)"; line(ctx, [[x0, y], [x1, y - (x1 - x0) * 0.07]], g, 3 + r() * 5, 0, null, false); ctx.restore();
    }
    const face = ctx.createLinearGradient(1100, 700, 1700, 1000); face.addColorStop(0, "rgba(255,255,255,.0)"); face.addColorStop(1, "rgba(235,240,245,.65)");
    poly(ctx, [[980, 760], [1920, 640], [1920, 1080], [1300, 1080]]); ctx.fillStyle = face; ctx.fill();
    const topShape = (c, cx, cy, sy) => {
      c.save(); c.translate(cx, cy); c.scale(1, sy);
      const g = c.createConicGradient(0, 0, 0); ["#7fe0f0", "#b08cff", "#f0d080", "#ffffff", "#7fe0f0"].forEach((s, i) => g.addColorStop(i / 4, s));
      c.fillStyle = g; c.beginPath(); c.moveTo(-6, -200); c.lineTo(6, -200); c.lineTo(10, -60); c.quadraticCurveTo(200, -40, 190, 0); c.quadraticCurveTo(120, 60, 0, 170); c.quadraticCurveTo(-120, 60, -190, 0); c.quadraticCurveTo(-200, -40, -10, -60); c.closePath(); c.fill();
      c.globalCompositeOperation = "screen"; const hl = c.createRadialGradient(-60, -20, 4, -60, -20, 120); hl.addColorStop(0, "rgba(255,255,255,.9)"); hl.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = hl; c.fill(); c.restore();
    };
    ctx.save(); ctx.globalAlpha = 0.25; ctx.filter = "blur(4px)"; topShape(ctx, 560, 820, -0.6); ctx.restore();
    ctx.save(); ctx.shadowBlur = 40; ctx.shadowColor = "rgba(127,224,240,.5)"; topShape(ctx, 560, 470, 1); ctx.restore();
  };

  /* L18 体素倒计时：5×7 点阵数字，只有三个体素发光 */
  R.voxelDigit = (ctx, el) => {
    const bitmaps = { 3: ["11111", "00001", "00001", "01111", "00001", "00001", "11111"], 7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"], 1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"] };
    const bm = bitmaps[el.dataset.digit || "3"]; const lit = { "0,0": "#7fe03a", "3,3": "#4a8cff", "4,6": "#ff8a2a" };
    const back = ctx.createRadialGradient(960, 420, 20, 960, 420, 560); back.addColorStop(0, "rgba(200,212,255,.75)"); back.addColorStop(1, "rgba(200,212,255,0)");
    ctx.fillStyle = back; ctx.fillRect(0, 0, 1920, 1080);
    const s = 84, d = 30, x0 = 960 - 2.5 * s, y0 = 150;
    for (let row = 0; row < 7; row += 1) for (let col = 4; col >= 0; col -= 1) {
      if (bm[row][col] !== "1") continue;
      const x = x0 + col * s, y = y0 + row * s; const lc = lit[`${col},${row}`];
      poly(ctx, [[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]]); ctx.fillStyle = lc ? mix(lc, "#ffffff", 0.3) : "#1a1f2e"; ctx.fill(); ctx.strokeStyle = "rgba(140,170,255,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
      poly(ctx, [[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]]); ctx.fillStyle = lc ? mix(lc, "#000000", 0.35) : "#10131c"; ctx.fill(); ctx.stroke();
      ctx.save(); if (lc) { ctx.shadowBlur = 50; ctx.shadowColor = lc; } ctx.fillStyle = lc || "#0b0d14"; ctx.fillRect(x, y, s, s); ctx.restore();
      ctx.strokeRect(x, y, s, s);
    }
    [[260, 300, 70, 8], [1640, 520, 90, 10], [1500, 180, 50, 6]].forEach(([x, y, w, b]) => { ctx.save(); ctx.filter = `blur(${b}px)`; ctx.fillStyle = "rgba(74,140,255,.55)"; ctx.fillRect(x, y, w, w); ctx.restore(); });
  };

  /* L19 小人物大场景：大气透视山脊 + 悬崖人物 + 纸飞机光迹 */
  R.figureHorizon = (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, "#0f2a8a"); sky.addColorStop(0.7, "#3b5bd6"); sky.addColorStop(1, "#e8e0f0");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1920, 1080);
    for (let k = 0; k < 6; k += 1) {
      const base = 720 + k * 60; const c = mix("#c9cfee", "#0b1a55", k / 5); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 1080);
      for (let x = 0; x <= 1920; x += 20) ctx.lineTo(x, base - 40 * Math.sin(x / (180 + k * 40) + k) - 22 * Math.sin(x / 67 + k * 2));
      ctx.lineTo(1920, 1080); ctx.closePath(); ctx.fill();
    }
    poly(ctx, [[0, 610], [300, 600], [360, 640], [420, 1080], [0, 1080]]); ctx.fillStyle = "#070b1e"; ctx.fill();
    ctx.fillStyle = "#070b1e"; ctx.beginPath(); ctx.arc(300, 528, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(290, 538, 20, 64);
    line(ctx, [[306, 548], [340, 532]], "#070b1e", 6, 0, null, false);
    const g = ctx.createLinearGradient(340, 530, 1180, 260); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(220,235,255,.95)");
    line(ctx, [[340, 530], [700, 360], [1180, 262]], g, 5, 24);
    const r = rng(41); for (let i = 0; i < 60; i += 1) { const t = r(); glowDot(ctx, 340 + t * 840 + (r() - 0.5) * 30, 530 - t * 270 + (r() - 0.5) * 40, 1.5, "#dbe8ff", 5); }
    ctx.save(); ctx.translate(1200, 256); ctx.rotate(-0.25); ctx.shadowBlur = 30; ctx.shadowColor = "#ffffff"; ctx.fillStyle = "#ffffff";
    poly(ctx, [[60, 0], [-40, -22], [-24, 0], [-40, 18]]); ctx.fill(); ctx.restore();
  };

  /* L20 发光山脊份额：山高 ∝ 份额，峰顶连线是第二层数据 */
  R.glowRidgeline = (ctx, el) => {
    const shares = nums(el, "values"); const colors = (el.dataset.colors || "").split(","); const xs = nums(el, "xs");
    const base = 820, max = Math.max(...shares);
    poly(ctx, [[180, base + 10], [1760, base + 10], [1880, base + 120], [60, base + 120]]);
    const fl = ctx.createLinearGradient(0, base, 0, base + 120); fl.addColorStop(0, "rgba(255,255,255,.1)"); fl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = fl; ctx.fill();
    line(ctx, [[180, base + 10], [1760, base + 10]], "rgba(255,255,255,.35)", 1.5, 0, null, false);
    const peaks = [];
    shares.forEach((v, i) => {
      const h = Math.max(70, (v / max) * 600); const sg = v === max ? 95 : 70; const cx = xs[i]; const c = colors[i];
      const g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, rgba(c, 0.9)); g.addColorStop(1, rgba(c, 0.04));
      ctx.beginPath(); ctx.moveTo(cx - 3.2 * sg, base);
      for (let x = -3.2 * sg; x <= 3.2 * sg; x += 6) ctx.lineTo(cx + x, base - h * Math.exp(-(x * x) / (2 * sg * sg)));
      ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.shadowBlur = 24; ctx.shadowColor = c; ctx.strokeStyle = mix(c, "#ffffff", 0.35); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      line(ctx, [[cx, base - h], [cx, base + 40]], rgba(c, 0.7), 1.5, 0, null, false);
      peaks.push([cx, base - h - 26]);
    });
    line(ctx, peaks, "rgba(255,255,255,.45)", 1.5, 0, null, false);
    peaks.forEach(([x, y], i) => glowDot(ctx, x, y, 7, colors[i], 22, mix(colors[i], "#ffffff", 0.5)));
  };

  /* P01 咨询方法论：倒置光锥漏斗，环越往下越小越暗 */
  R.layerFunnel = (ctx) => {
    const cx = 1300; const rings = [[250, 470], [430, 330], [575, 230], [690, 160], [790, 110]];
    for (let i = 0; i < rings.length - 1; i += 1) {
      const [y1, r1] = rings[i], [y2, r2] = rings[i + 1];
      poly(ctx, [[cx - r1, y1], [cx + r1, y1], [cx + r2, y2], [cx - r2, y2]]);
      const g = ctx.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, `rgba(143,123,255,${0.28 - i * 0.04})`); g.addColorStop(1, `rgba(143,123,255,${0.12 - i * 0.02})`); ctx.fillStyle = g; ctx.fill();
    }
    rings.forEach(([y, r], i) => { ctx.save(); ctx.strokeStyle = rgba("#8f7bff", 1 - i * 0.15); ctx.lineWidth = i === 0 ? 7 : 3; ctx.shadowBlur = i === 0 ? 30 : 12; ctx.shadowColor = "#8f7bff"; ctx.beginPath(); ctx.ellipse(cx, y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
    line(ctx, [[cx, 250], [cx, 790]], "rgba(200,190,255,.5)", 1.5, 0, null, false);
    ctx.strokeStyle = "rgba(200,190,255,.8)"; ctx.lineWidth = 2; [[cx, 120, 26], [cx, 120, 12]].forEach(([x, y, rr]) => { ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke(); });
    [[250, "IV"], [430, "III"], [575, "II"], [790, "I"]].forEach(([y]) => line(ctx, [[640, y], [cx - 480, y]], "rgba(143,123,255,.45)", 1.5, 0, null, false));
    line(ctx, [[1830, 250], [1830, 790]], "rgba(143,123,255,.7)", 2, 0, null, false);
  };

  /* P02 发光漏斗：每层宽度严格 ∝ 真实数量（R3）；只有终点层发光（R1），其余层是暗面 + 细描边（R7） */
  R.glowFunnel = (ctx, el) => {
    const v = nums(el, "values"); const cx = 1060; const max = Math.max(...v); const W = 300;
    const rxOf = (n) => Math.max(2, (n / max) * W);
    const last = v.length - 1;
    v.forEach((n, i) => {
      const y = 200 + i * 150; const rx = rxOf(n); const ry = rx * 0.26; const end = i === last;
      const nx = end ? rx * 0.8 : rxOf(v[i + 1]);
      poly(ctx, [[cx - rx, y], [cx + rx, y], [cx + nx, y + 110], [cx - nx, y + 110]]);
      const side = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
      const a = end ? 0.6 : 0.16;
      side.addColorStop(0, `rgba(58,110,200,${a * 0.6})`); side.addColorStop(0.5, `rgba(80,180,230,${a})`); side.addColorStop(1, `rgba(58,110,200,${a * 0.6})`);
      ctx.fillStyle = side; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
      if (end) {
        const top = ctx.createRadialGradient(cx, y, 4, cx, y, rx); top.addColorStop(0, "#e8fbff"); top.addColorStop(1, "#2d7fd8");
        ctx.shadowBlur = 60; ctx.shadowColor = "#5ad0ff"; ctx.fillStyle = top; ctx.fill();
      } else {
        ctx.fillStyle = "rgba(45,90,170,.28)"; ctx.fill();
        ctx.strokeStyle = "rgba(140,190,255,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.restore();
      line(ctx, [[360, y], [cx - rx - 30, y]], end ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.22)", 1.5, 0, [3, 7], false);
      if (end) glowDot(ctx, 360, y, 5, "#5ad0ff", 14);
      else { ctx.fillStyle = "rgba(140,190,255,.6)"; ctx.beginPath(); ctx.arc(360, y, 4, 0, Math.PI * 2); ctx.fill(); }
    });
  };

  /* P03 收束光束：多条疑问（红）收束成一条专注（绿） */
  R.convergence = (ctx) => {
    const end = [1180, 680];
    for (let i = 0; i < 11; i += 1) {
      const y = 200 + i * 80; const g = ctx.createLinearGradient(420, 0, 1180, 0); g.addColorStop(0, "#e0574a"); g.addColorStop(0.75, "#e0574a"); g.addColorStop(1, "#6fd08a");
      ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(420, y); ctx.bezierCurveTo(820, y, 900, end[1], end[0], end[1]); ctx.stroke(); ctx.restore();
    }
    line(ctx, [end, [1820, 680]], "#6fd08a", 6, 18, null, false);
    glowDot(ctx, 1840, 680, 30, "#6fd08a", 90, "#7fe0a0");
  };

  /* P04 行星边缘光：数字坐在地平线上 */
  R.planetLimb = (ctx) => {
    const cx = 960, cy = 2260, rr = 1560;
    const atm = ctx.createRadialGradient(cx, cy, rr - 40, cx, cy, rr + 260); atm.addColorStop(0, "rgba(60,120,255,.55)"); atm.addColorStop(1, "rgba(60,120,255,0)");
    ctx.fillStyle = atm; ctx.fillRect(0, 0, 1920, 1080);
    ctx.fillStyle = "#020309"; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
    [[80, "rgba(70,130,255,.55)", 60], [24, "rgba(140,190,255,.85)", 20], [4, "#ffffff", 6]].forEach(([w, c, b]) => { ctx.save(); ctx.filter = `blur(${b}px)`; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, rr, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore(); });
    const cap = ctx.createRadialGradient(cx, cy - rr, 4, cx, cy - rr, 520); cap.addColorStop(0, "rgba(255,255,255,.9)"); cap.addColorStop(0.08, "rgba(170,205,255,.6)"); cap.addColorStop(1, "rgba(60,120,255,0)");
    ctx.fillStyle = cap; ctx.beginPath(); ctx.ellipse(cx, cy - rr, 520, 60, 0, 0, Math.PI * 2); ctx.fill();
  };

  /* P05 点阵世界地图：陆地掩模取自参考库 219 号图的点阵网格 */
  const WORLD = [
    "...................####...#######...............................................",
    ".................################...............................................",
    "................###################.............................................",
    "...............####################............#####.....###....................",
    "................#####.############......####..............##....................",
    "..............###################......###.................##...................",
    "..........#.#..#####.############.......#...................##..................",
    ".........####.######..###########.................###...#######....####.........",
    ".........##.#.####......#########................##.....#######.................",
    ".........############...#########...............##..###############.###.........",
    "####.......###########..#########.........##......#.#####################....#..",
    "###################.###..#######........#######################################.",
    "###################.####.#####..##......########################################",
    "#######################..###....###....#########################################",
    "#################..####..###..........#######################################...",
    ".##...##########...#####............#..##.###########################...##......",
    ".......##################..........##..#############################....##......",
    "........#################..........###################################..........",
    ".........##############.#...........##################################..........",
    ".........#############.............####.####.##########################.........",
    ".........############..............###.##.########################..##..........",
    "..........##########...............########..#######################............",
    "...........#########..............###############################...............",
    "............####...#..............#################.############................",
    "..#..........#####...............##################..####.####..................",
    ".................##.#............################.....##...###..##..............",
    "...................#######........##############.......#..#.#..#.#..............",
    "...................########...........##########...........#####...#............",
    "...................##########..........#######..............#...#..###.#........",
    "...................##########...........#######...................##..#.........",
    "....................#########..........##########................#####..........",
    ".....................####...............######.#...............#.#######........",
    ".....................###................####...................#########........",
    ".....................###.................###...................##..####.........",
    ".....................#.#.............................................#..........",
  ];
  R.dotWorld = (ctx, el) => {
    const x0 = Number(el.dataset.x || 150), y0 = Number(el.dataset.y || 230), cell = Number(el.dataset.cell || 20);
    const hi = new Set((el.dataset.highlight || "").split(";").filter(Boolean));
    const accent = el.dataset.accent || "#39d353";
    WORLD.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== "#") return;
      ctx.fillStyle = hi.has(`${c},${r}`) ? accent : "#f2f2f2";
      ctx.beginPath(); ctx.arc(x0 + c * cell + cell / 2, y0 + r * cell + cell / 2, cell * 0.36, 0, Math.PI * 2); ctx.fill();
    }));
  };

  /* P06 点阵环：亮点数量 = 百分比 */
  R.dotRings = (ctx, el) => {
    const v = nums(el, "values"); const xs = nums(el, "xs"); const n = 60, rr = 170, y = 600;
    v.forEach((p, k) => { for (let i = 0; i < n; i += 1) { const t = -Math.PI / 2 + (i / n) * Math.PI * 2; const on = i < Math.round((p / 100) * n); ctx.fillStyle = on ? "#7fe0b0" : "#26332d"; ctx.beginPath(); ctx.arc(xs[k] + Math.cos(t) * rr, y + Math.sin(t) * rr, on ? 5.5 : 4, 0, Math.PI * 2); ctx.fill(); } });
  };

  /* P07 玻璃韦恩：三个体积渐变球，交集自然变亮 */
  R.glassVenn = (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    [[810, 450], [1110, 450], [960, 700]].forEach(([x, y]) => {
      const g = ctx.createRadialGradient(x - 90, y - 110, 10, x, y, 270); g.addColorStop(0, "rgba(240,240,245,.62)"); g.addColorStop(0.5, "rgba(140,140,150,.3)"); g.addColorStop(1, "rgba(40,40,45,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 270, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    const c = ctx.createRadialGradient(940, 510, 4, 960, 535, 72); c.addColorStop(0, "#5a5a62"); c.addColorStop(0.7, "#1c1c22"); c.addColorStop(1, "#0a0a0e");
    ctx.save(); ctx.shadowBlur = 30; ctx.shadowColor = "rgba(255,255,255,.5)"; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(960, 535, 72, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(960, 535, 80, 0, Math.PI * 2); ctx.stroke();
  };

  /* P08 流线 → 分组 → 粒子云（颜色在三段之间守恒） */
  R.flowParticles = (ctx) => {
    const groups = [["#5fd0d0", 160, 330], ["#a37bd9", 330, 470], ["#d98aa8", 470, 600], ["#b8d86a", 600, 760], ["#6fd08a", 760, 960]];
    const r = rng(53);
    groups.forEach(([c, a, b]) => { for (let i = 0; i < 20; i += 1) { const y = a + r() * (b - a); const ty = 470 + r() * 200; ctx.strokeStyle = rgba(c, 0.35 + r() * 0.3); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(420, y, 480, ty, 800, ty); ctx.stroke(); ctx.fillStyle = c; ctx.fillRect(0, y - 3, 8, 6); } });
    for (let i = 0; i < 40; i += 1) { ctx.fillStyle = rgba(groups[i % 5][0], 0.8); ctx.fillRect(850, 380 + i * 13, 4, 4); }
    const G = [["#f08a3a", 430], ["#3fa0e0", 560], ["#e04a4a", 690], ["#e0e04a", 820]];
    G.forEach(([c, y]) => {
      line(ctx, [[900, y], [1240, y]], rgba(c, 0.7), 2, 0, null, false); glowDot(ctx, 900, y, 11, c, 26);
      for (let k = 0; k < 13; k += 1) { const ty = y + (k - 6) * 32 + (r() - 0.5) * 10; const tx = 1420 + r() * 120; ctx.strokeStyle = rgba(c, 0.55); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(1240, y); ctx.bezierCurveTo(1320, y, 1340, ty, tx, ty); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(tx, ty, 3.5, 0, Math.PI * 2); ctx.fill(); }
    });
    for (let i = 0; i < 260; i += 1) { const x = 1580 + Math.pow(r(), 0.7) * 420, y = 220 + r() * 680; const c = ["#f2f2f2", "#f08a3a", "#3fa0e0", "#f2f2f2"][i % 4]; ctx.fillStyle = rgba(c, 0.45 + r() * 0.55); ctx.beginPath(); ctx.arc(x, y, 3 + r() * 11, 0, Math.PI * 2); ctx.fill(); }
  };

  /* P09 玻璃体块：线框网格中唯一的实心发光柱 */
  R.glassBlock = (ctx, el) => {
    const P = iso(960, 640, 70, 40);
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]);
    for (let i = -4; i <= 4; i += 1) { ctx.beginPath(); ctx.moveTo(...P(i, -4)); ctx.lineTo(...P(i, 4)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...P(-4, i)); ctx.lineTo(...P(4, i)); ctx.stroke(); }
    ctx.setLineDash([]);
    const box = (u, v, h, glow) => {
      const b = [P(u, v), P(u + 1, v), P(u + 1, v + 1), P(u, v + 1)]; const t = b.map(([x, y]) => [x, y - h]);
      if (glow) { ctx.save(); ctx.shadowBlur = 80; ctx.shadowColor = "#8d78d6"; }
      poly(ctx, [b[1], b[2], t[2], t[1]]); ctx.fillStyle = glow ? "rgba(141,120,214,.55)" : "rgba(255,255,255,0)"; ctx.fill(); ctx.strokeStyle = glow ? "#d8ccff" : "rgba(255,255,255,.35)"; ctx.lineWidth = glow ? 2 : 1.2; if (!glow) ctx.setLineDash([4, 5]); ctx.stroke();
      poly(ctx, [b[2], b[3], t[3], t[2]]); ctx.fillStyle = glow ? "rgba(98,80,190,.65)" : "rgba(255,255,255,0)"; ctx.fill(); ctx.stroke();
      poly(ctx, t); ctx.fillStyle = glow ? "rgba(216,204,255,.85)" : "rgba(255,255,255,0)"; ctx.fill(); ctx.stroke();
      ctx.setLineDash([]); if (glow) { for (let k = 1; k < 4; k += 1) line(ctx, [[b[2][0], b[2][1] - (h * k) / 4], [b[1][0], b[1][1] - (h * k) / 4]], "rgba(255,255,255,.5)", 1.2, 0, null, false); ctx.restore(); }
    };
    box(-2, 0, 80, false); box(-3, -1, 80, false); box(1, 1, 80, false); box(2, -1, 50, false);
    box(0, -1, Number(el.dataset.height || 380), true);
  };

  /* P10 逐级放大的圆：所有圆在左侧相切，半径 = 阶段范围 */
  R.orbitSteps = (ctx, el) => {
    const radii = nums(el, "radii"); const x0 = 140, y = 560;
    radii.forEach((r, i) => {
      ctx.save(); ctx.strokeStyle = i === radii.length - 1 ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.75)"; ctx.lineWidth = 2; if (i === radii.length - 1) ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.arc(x0 + r, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      const t = -0.6 - i * 0.25; glowDot(ctx, x0 + r + Math.cos(t) * r, y + Math.sin(t) * r, 6, "#ffffff", 14);
    });
  };

  /* P11 终点发光曲线 */
  R.kpiEndpoint = (ctx) => {
    const pts = [[560, 640], [700, 640], [820, 700], [900, 760], [1000, 700], [1140, 520], [1380, 420]];
    const g = ctx.createLinearGradient(560, 0, 1380, 0); g.addColorStop(0, "#5a3fd8"); g.addColorStop(1, "#b08cff");
    line(ctx, pts, g, 6, 10);
    const halo = ctx.createRadialGradient(1380, 420, 4, 1380, 420, 120); halo.addColorStop(0, "rgba(255,240,180,.95)"); halo.addColorStop(0.3, "rgba(255,170,230,.55)"); halo.addColorStop(1, "rgba(200,120,255,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(1380, 420, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.arc(1380, 420, 20, 0, Math.PI * 2); ctx.fill();
  };

  /* P12 唯一亮格 */
  R.singleCell = (ctx, el) => {
    const cols = 6, rows = 4, s = 300, x0 = 60, y0 = -60; const [lc, lr] = nums(el, "cell");
    ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 2;
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) { ctx.fillStyle = "rgba(255,255,255,.015)"; ctx.fillRect(x0 + c * s + 2, y0 + r * s + 2, s - 4, s - 4); }
    const cx = x0 + lc * s + s / 2, cy = y0 + lr * s + s / 2;
    const g = ctx.createRadialGradient(cx, cy, s * 0.3, cx, cy, s * 1.3); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    ctx.fillStyle = "#0a0a0a"; ctx.fillRect(x0 + lc * s, y0 + lr * s, s, s);
    for (let i = 0; i < 12; i += 1) { const t = (i / 12) * Math.PI * 2; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(cx + Math.cos(t) * 60, cy + Math.sin(t) * 60, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  };

  /* P13 曲线路线图 */
  R.curveRoadmap = (ctx) => {
    const bg = ctx.createLinearGradient(0, 0, 1920, 1080); bg.addColorStop(0, "#0b0b2a"); bg.addColorStop(1, "#1a1240"); ctx.fillStyle = bg; ctx.fillRect(0, 0, 1920, 1080);
    ctx.strokeStyle = "rgba(160,140,255,.18)"; ctx.lineWidth = 1.2;
    for (let i = -20; i <= 20; i += 1) { ctx.beginPath(); ctx.moveTo(960 + i * 60, 760); ctx.lineTo(960 + i * 220, 1080); ctx.stroke(); }
    for (let k = 0; k < 6; k += 1) { const y = 760 + Math.pow(k / 5, 1.6) * 320; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }
    const pts = [[0, 640], [260, 600], [420, 620], [700, 540], [900, 560], [1140, 400], [1360, 380], [1560, 220], [1920, 160]];
    const g = ctx.createLinearGradient(0, 0, 1920, 0); g.addColorStop(0, "#f2a6c8"); g.addColorStop(1, "#8a6cff");
    line(ctx, pts, g, 4, 16);
    [[260, 600], [900, 560], [1560, 220]].forEach(([x, y]) => glowDot(ctx, x, y, 8, "#ffffff", 34));
  };

  /* P14 贡献热力：单色相 5 级亮度 */
  R.heatmap = (ctx, el) => {
    const levels = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"]; const years = (el.dataset.years || "").split(",");
    const cell = 26, gap = 6, x0 = 140, months = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
    years.forEach((yr, k) => {
      const top = 170 + k * 300; const r = rng(100 + k); const hot = 10 + Math.floor(r() * 30);
      months.forEach((m, i) => text(ctx, m, x0 + i * 4.33 * (cell + gap), top - 22, 20, "#8b949e"));
      const weeks = Number(el.dataset[`weeks${k}`] || 52);
      for (let w = 0; w < 52; w += 1) for (let d = 0; d < 7; d += 1) {
        let lv = 0; if (w < weeks) { const burst = Math.exp(-((w - hot) ** 2) / 40); const v = r() * 0.8 + burst * 0.9; lv = v > 1.15 ? 4 : v > 0.9 ? 3 : v > 0.7 ? 2 : v > 0.5 ? 1 : 0; }
        ctx.fillStyle = w < weeks ? levels[lv] : "rgba(22,27,34,.4)"; ctx.beginPath(); ctx.roundRect(x0 + w * (cell + gap), top + d * (cell + gap), cell, cell, 4); ctx.fill();
      }
    });
    levels.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(1600 + i * 34, 64, 26, 26, 4); ctx.fill(); });
  };

  const run = () => document.querySelectorAll("canvas[data-render]").forEach((el) => {
    const fn = R[el.dataset.render]; if (!fn) return;
    const ctx = el.getContext("2d"); ctx.clearRect(0, 0, el.width, el.height); fn(ctx, el);
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run);
})();
