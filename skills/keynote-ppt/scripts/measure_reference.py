"""逐图像素测量：背景、主色板、光源位置与衰减、行带几何。输出 JSON 行。
用法：python measure.py out.jsonl img1 img2 ...
"""
import sys, json, os
import numpy as np
from PIL import Image

def hexc(c): return '#%02x%02x%02x' % tuple(int(max(0, min(255, x))) for x in c)
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

def kmeans(px, k=8, it=12, seed=0):
    rng = np.random.default_rng(seed)
    if len(px) < k: return px, np.ones(len(px))
    c = px[rng.choice(len(px), k, replace=False)].astype(float)
    for _ in range(it):
        d = ((px[:, None, :] - c[None]) ** 2).sum(-1); lab = d.argmin(1)
        for j in range(k):
            m = px[lab == j]
            if len(m): c[j] = m.mean(0)
    counts = np.bincount(lab, minlength=k)
    return c, counts

def hue_name(rgb):
    r, g, b = [x / 255 for x in rgb]; mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn < 0.08: return 'neutral'
    if mx == r: h = ((g - b) / (mx - mn)) % 6
    elif mx == g: h = (b - r) / (mx - mn) + 2
    else: h = (r - g) / (mx - mn) + 4
    h *= 60
    for lim, n in [(15, 'red'), (40, 'orange'), (65, 'yellow'), (160, 'green'), (195, 'cyan'), (250, 'blue'), (290, 'violet'), (335, 'magenta'), (360, 'red')]:
        if h < lim: return n

def measure(path):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(float); H, W = a.shape[:2]
    L = lum(a)
    border = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    bg = np.median(border, 0); bgL = float(lum(bg[None])[0])
    dark = bgL < 90
    # palette over "ink" pixels（与背景差异显著的像素）
    diff = np.abs(L - bgL)
    ink = a[diff > 28].reshape(-1, 3)
    if len(ink) > 40000: ink = ink[np.random.default_rng(1).choice(len(ink), 40000, replace=False)]
    pal = []
    if len(ink) > 50:
        c, n = kmeans(ink, 8)
        order = np.argsort(-n)
        tot = n.sum()
        for j in order:
            if n[j] / tot < 0.01: continue
            pal.append({'hex': hexc(c[j]), 'share': round(float(n[j] / tot), 3), 'hue': hue_name(c[j]), 'L': round(float(lum(c[j][None])[0]))})
    ink_ratio = round(float((diff > 28).mean()), 3)
    # light source: top 0.3% luminance pixels
    thr = np.percentile(L, 99.7)
    ys, xs = np.where(L >= thr)
    peak = {'x%': round(100 * xs.mean() / W, 1), 'y%': round(100 * ys.mean() / H, 1), 'hex': hexc(a[ys, xs].mean(0)), 'spread%': round(100 * float(np.hypot(xs.std(), ys.std())) / W, 1)}
    # glow source: brightest area on a heavily blurred luminance map (ignores thin text)
    from PIL import ImageFilter
    Lb = np.asarray(Image.fromarray(L.astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(4, W // 60)))).astype(float)
    ky, kx = np.unravel_index(Lb.argmax(), Lb.shape); Lp = Lb[ky, kx]
    glow = {'x%': round(100 * kx / W, 1), 'y%': round(100 * ky / H, 1), 'hex': hexc(a[max(0,ky-3):ky+4, max(0,kx-3):kx+4].reshape(-1,3).mean(0)), 'contrast': round(float(Lp - bgL))}
    L = Lb
    fall = {}
    for frac, name in [(0.5, 'r50%'), (0.2, 'r20%')]:
        target = bgL + (Lp - bgL) * frac; r = None
        for rad in range(2, int(W * 0.6), 2):
            ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
            yy = np.clip((ky + rad * np.sin(ang)).astype(int), 0, H - 1); xx = np.clip((kx + rad * np.cos(ang)).astype(int), 0, W - 1)
            if np.median(L[yy, xx]) <= target: r = rad; break
        fall[name] = round(100 * r / W, 1) if r else None
    L = lum(a)
    # row bands
    m = diff > 34; rows = m.sum(1); bands = []; start = None
    for y, v in enumerate(list(rows) + [0]):
        if v >= 2 and start is None: start = y
        if v < 2 and start is not None:
            if y - start >= 2:
                cols = np.where(m[start:y].any(0))[0]
                seg = a[start:y][m[start:y]]; Ls = lum(seg); top = seg[Ls >= np.percentile(Ls, 90)].mean(0)
                bands.append({'y%': [round(100 * start / H, 1), round(100 * y / H, 1)], 'h%': round(100 * (y - start) / H, 1), 'x%': [round(100 * cols[0] / W, 1), round(100 * cols[-1] / W, 1)], 'peak': hexc(top)})
            start = None
    # merge tiny gaps → at most 30 bands
    if len(bands) > 30:
        merged = []
        for b in bands:
            if merged and b['y%'][0] - merged[-1]['y%'][1] < 1.2:
                p = merged[-1]; p['y%'][1] = b['y%'][1]; p['h%'] = round(p['y%'][1] - p['y%'][0], 1); p['x%'] = [min(p['x%'][0], b['x%'][0]), max(p['x%'][1], b['x%'][1])]
            else: merged.append(dict(b))
        bands = merged[:30]
    # mass center of ink (composition weight)
    yi, xi = np.where(m)
    mass = {'x%': round(100 * xi.mean() / W, 1), 'y%': round(100 * yi.mean() / H, 1)} if len(xi) else None
    # quadrant luminance (where is the light)
    q = {}
    for nm, sl in {'TL': (slice(0, H // 2), slice(0, W // 2)), 'TR': (slice(0, H // 2), slice(W // 2, W)), 'BL': (slice(H // 2, H), slice(0, W // 2)), 'BR': (slice(H // 2, H), slice(W // 2, W))}.items():
        q[nm] = round(float(L[sl].mean()))
    sat = (a.max(2) - a.min(2)) / 255
    return {'file': os.path.basename(path), 'size': [W, H], 'bg': hexc(bg), 'bgL': round(bgL), 'dark': bool(dark), 'ink_ratio': ink_ratio,
            'saturated_share': round(float((sat > 0.35).mean()), 3), 'palette': pal, 'peak': peak, 'glow': glow, 'falloff': fall, 'mass': mass, 'quadL': q, 'bands': bands}

if __name__ == '__main__':
    out = open(sys.argv[1], 'w')
    for p in sys.argv[2:]:
        try: out.write(json.dumps(measure(p), ensure_ascii=False) + '\n')
        except Exception as e: out.write(json.dumps({'file': os.path.basename(p), 'error': str(e)}) + '\n')
    out.close()
