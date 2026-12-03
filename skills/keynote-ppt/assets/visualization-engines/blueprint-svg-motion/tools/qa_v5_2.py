from __future__ import annotations

import asyncio
import hashlib
import json
import math
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup
from PIL import Image, ImageChops, ImageDraw, ImageStat
import cairosvg
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / "examples-v5"
OUT = ROOT / "qa-v5.2"
OUT.mkdir(parents=True, exist_ok=True)
SLUGS = [p.parent.name for p in sorted(EX.glob("*/index.html"))]
PROGRESS_POINTS = [i / 20 for i in range(21)]
CRITICAL = {
    "01-capacitive-touch": [0.0, 0.5, 1.0],
    "02-gaussian-blur": [0.0, 0.5, 1.0],
    "03-cubic-bezier": [0.0, 0.25, 0.5],
    "04-rasterization": [0.0, 0.5, 1.0],
    "05-crt-electron-beam": [0.0, 0.25, 0.5, 0.75, 1.0],
    "06-hard-disk-drive": [0.0, 0.2, 0.55, 0.8, 1.0],
    "07-tn-lcd": [0.0, 0.5, 1.0],
    "08-rolling-shutter": [0.0, 0.5, 1.0],
    "09-dynamic-speaker": [0.0, 0.25, 0.75, 1.0],
    "10-iris-aperture": [0.0, 0.5, 1.0],
}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def duplicate_attributes(html: str) -> list[dict[str, Any]]:
    issues = []
    # Script contents are ignored. Opening tags are enough for duplicate HTML/SVG attrs.
    stripped = re.sub(r"<script\b.*?</script>", "", html, flags=re.I | re.S)
    for m in re.finditer(r"<([A-Za-z][\w:-]*)(\s[^<>]*?)?/?>", stripped, flags=re.S):
        tag = m.group(1)
        attrs = re.findall(r"([:\w-]+)\s*=", m.group(2) or "")
        lower = [a.lower() for a in attrs]
        dup = sorted({a for a in lower if lower.count(a) > 1})
        if dup:
            issues.append({"tag": tag, "attrs": dup, "snippet": m.group(0)[:240]})
    return issues


def static_audit() -> dict[str, Any]:
    result: dict[str, Any] = {"checks": {}, "files": {}}
    expected = {f"{i:02d}-{name}" for i, name in enumerate([
        "capacitive-touch", "gaussian-blur", "cubic-bezier", "rasterization",
        "crt-electron-beam", "hard-disk-drive", "tn-lcd", "rolling-shutter",
        "dynamic-speaker", "iris-aperture"
    ], 1)}
    result["checks"]["tenExamples"] = set(SLUGS) == expected
    gallery = (EX / "index.html").read_text(encoding="utf-8")
    soup = BeautifulSoup(gallery, "html.parser")
    hrefs = {a.get("href") for a in soup.select("a[href]")}
    result["checks"]["galleryLinks"] = all(f"{s}/index.html" in hrefs for s in SLUGS)
    all_ok = True
    for slug in SLUGS:
        path = EX / slug / "index.html"
        html = path.read_text(encoding="utf-8")
        dup = duplicate_attributes(html)
        abs_paths = re.findall(r"/(?:mnt/data|home)/[^\s'\"]+", html)
        soup = BeautifulSoup(html, "html.parser")
        ids = [x.get("id") for x in soup.select("[id]")]
        repeated_ids = sorted({x for x in ids if ids.count(x) > 1})
        svg = soup.select_one("svg#scene")
        controls = {
            "restart": bool(soup.select_one("button#restart[aria-label]")),
            "toggle": bool(soup.select_one("button#toggle[aria-label]")),
            "slider": bool(soup.select_one("input#progress[aria-label]")),
        }
        checks = {
            "duplicateAttributes": not dup,
            "duplicateIds": not repeated_ids,
            "portablePaths": not abs_paths,
            "svgRole": bool(svg and svg.get("role") == "img"),
            "svgTitle": bool(svg and svg.select_one("title")),
            "svgDescription": bool(svg and svg.select_one("desc")),
            "controlsAccessible": all(controls.values()),
            "runtimeAPI": all(x in html for x in ["window.Explainer", "setProgress(v)", "debug()"]),
        }
        all_ok &= all(checks.values())
        result["files"][slug] = {
            "checks": checks,
            "duplicates": dup,
            "repeatedIds": repeated_ids,
            "absolutePaths": abs_paths,
            "sha256": sha256(path),
        }
    result["checks"]["allFilesStaticPass"] = all_ok
    pycache = list(ROOT.rglob("__pycache__")) + list(ROOT.rglob("*.pyc"))
    result["checks"]["noPythonCacheInPackage"] = not pycache
    result["pythonCache"] = [str(p.relative_to(ROOT)) for p in pycache]
    return result


async def svg_snapshot(page) -> list[dict[str, Any]]:
    return await page.locator("#scene").evaluate("""svg => [...svg.querySelectorAll('*')].map((el,i)=>({
      i, tag:el.tagName, id:el.id||'', text:(el.textContent||'').trim(),
      attrs:[...el.attributes].filter(a=>!['aria-valuenow','aria-valuetext'].includes(a.name)).sort((a,b)=>a.name.localeCompare(b.name)).map(a=>[a.name,a.value])
    }))""")


async def scene_png(page, path: Path) -> None:
    svg_text = await page.locator("#scene").evaluate("""svg => {
      const clone=svg.cloneNode(true);
      const originals=[svg,...svg.querySelectorAll('*')];
      const copies=[clone,...clone.querySelectorAll('*')];
      const props=['fill','stroke','stroke-width','stroke-dasharray','stroke-dashoffset','stroke-linecap','stroke-linejoin','opacity','fill-opacity','stroke-opacity','font-family','font-size','font-weight','font-style','letter-spacing','text-anchor','dominant-baseline','display','visibility','filter','clip-path','mask'];
      originals.forEach((el,i)=>{const cs=getComputedStyle(el),cp=copies[i];for(const prop of props){const v=cs.getPropertyValue(prop);if(v)cp.style.setProperty(prop,v)}});
      const bg=document.createElementNS('http://www.w3.org/2000/svg','rect');bg.setAttribute('x','0');bg.setAttribute('y','0');bg.setAttribute('width','1000');bg.setAttribute('height','650');bg.setAttribute('fill','#fbfbfb');clone.insertBefore(bg,clone.firstChild);
      clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
      clone.setAttribute('width','1000');clone.setAttribute('height','650');
      return new XMLSerializer().serializeToString(clone);
    }""")
    cairosvg.svg2png(bytestring=svg_text.encode('utf-8'), write_to=str(path), output_width=1000, output_height=650)


def image_mae(a: Path, b: Path) -> float:
    ia = Image.open(a).convert("RGB")
    ib = Image.open(b).convert("RGB")
    if ia.size != ib.size:
        return 1.0
    diff = ImageChops.difference(ia, ib)
    hist = diff.histogram()
    total = sum(v * (i % 256) for i, v in enumerate(hist))
    return total / (ia.width * ia.height * 3 * 255)


def image_has_visible_content(path: Path) -> bool:
    image = Image.open(path).convert("RGB")
    stat = ImageStat.Stat(image)
    colors = image.getcolors(maxcolors=1_000_000)
    unique = len(colors) if colors is not None else 1_000_001
    return unique > 10 and max(stat.stddev) > 2.0


async def runtime_test(page) -> dict[str, Any]:
    duration = await page.evaluate("window.DURATION")
    sample0 = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    await page.wait_for_timeout(300)
    sample1 = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    advance = (sample1["p"] - sample0["p"]) % 1
    elapsed = (sample1["t"] - sample0["t"]) / 1000
    expected = elapsed / duration
    timing_ok = abs(advance - expected) < 0.025

    await page.evaluate("Explainer.pause()")
    d0 = await page.evaluate("Explainer.debug()")
    await page.wait_for_timeout(180)
    d1 = await page.evaluate("Explainer.debug()")
    pause_ok = (not d0["rafActive"] and not d1["rafActive"] and d0["renderCount"] == d1["renderCount"])

    invalid = {}
    for label, val in [("nan", "NaN"), ("negative", "-1"), ("over", "2")]:
        await page.evaluate(f"Explainer.setProgress({val})")
        invalid[label] = await page.evaluate("Explainer.getProgress()")
    invalid_ok = invalid == {"nan": 0, "negative": 0, "over": 1}

    await page.evaluate("Explainer.setProgress(.37);Explainer.play()")
    before = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    await page.wait_for_timeout(160)
    after = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    resume_advance = (after["p"] - before["p"]) % 1
    resume_expected = ((after["t"] - before["t"]) / 1000) / duration
    resume_ok = abs(resume_advance - resume_expected) < 0.025
    # Calling play while already playing must not reset the phase.
    await page.evaluate("Explainer.play()")
    before2 = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    await page.wait_for_timeout(80)
    after2 = await page.evaluate("({p:Explainer.getProgress(),t:performance.now()})")
    play2_advance = (after2["p"] - before2["p"]) % 1
    play2_expected = ((after2["t"] - before2["t"]) / 1000) / duration
    play_twice_ok = abs(play2_advance - play2_expected) < 0.025

    await page.evaluate("Explainer.pause()")
    await page.locator("#progress").evaluate("el=>{el.value='.62';el.dispatchEvent(new Event('input',{bubbles:true}))}")
    slider_value = await page.evaluate("Explainer.getProgress()")
    slider_ok = abs(slider_value - 0.62) < 1e-9
    return {
        "duration": duration, "elapsed": elapsed, "advance": advance, "expectedAdvance": expected, "resumeExpected": resume_expected, "playTwiceExpected": play2_expected,
        "timing": timing_ok, "pauseStopsRAF": pause_ok, "invalidInputClamped": invalid_ok,
        "resumeContinuous": resume_ok, "playTwiceContinuous": play_twice_ok,
        "sliderDrivesState": slider_ok, "invalidValues": invalid,
    }


async def mechanism_test(page, slug: str) -> dict[str, Any]:
    result: dict[str, Any] = {}
    if slug == "01-capacitive-touch":
        await page.evaluate("Explainer.setProgress(0)")
        rest = await page.evaluate("Explainer.qa().metrics")
        await page.evaluate("Explainer.setProgress(.5)")
        contact = await page.evaluate("Explainer.qa().metrics")
        field = await page.locator("#f1").get_attribute("d")
        result = {
            "restGap": rest["gap"], "contactGap": contact["gap"],
            "exactContact": abs(contact["gap"]) < 1e-9,
            "restSignalRecovered": abs(rest["target"] - 1) < 1e-9,
            "fieldConnectsElectrodes": bool(field and field.startswith("M340 487") and field.endswith("660 520")),
        }
    elif slug == "02-gaussian-blur":
        await page.evaluate("Explainer.setProgress(.5)")
        q = await page.evaluate("Explainer.qa()")
        box = await page.locator("#kernel-box").evaluate("e=>({x:+e.getAttribute('x'),y:+e.getAttribute('y'),w:+e.getAttribute('width'),h:+e.getAttribute('height')})")
        out = await page.locator("#output-pixel").evaluate("e=>({x:+e.getAttribute('x'),y:+e.getAttribute('y')})")
        result = {"kernel": box, "output": out, "fiveCellSpan": box["w"] == 178 and box["h"] == 178, "aligned": q["checks"].get("kernelMatchesOutput", False)}
    elif slug == "03-cubic-bezier":
        await page.evaluate("Explainer.setProgress(.25)")
        q = await page.evaluate("Explainer.qa()")
        line = await page.locator("#l3").evaluate("e=>[+e.getAttribute('x1'),+e.getAttribute('y1'),+e.getAttribute('x2'),+e.getAttribute('y2')]")
        m = q["metrics"]
        result = {"secondLevelLine": line, "matchesDE": max(abs(line[0]-m["d"]["x"]),abs(line[1]-m["d"]["y"]),abs(line[2]-m["e"]["x"]),abs(line[3]-m["e"]["y"])) < 1e-8}
    elif slug == "04-rasterization":
        await page.evaluate("Explainer.setProgress(.5)")
        m = await page.evaluate("Explainer.qa().metrics")
        result = {"partialPixels": m["partial"], "hasPartialCoverage": m["partial"] > 0}
    elif slug == "05-crt-electron-beam":
        await page.evaluate("Explainer.setProgress(.25)")
        q = await page.evaluate("Explainer.qa()")
        d = await page.locator("#beam-path").get_attribute("d")
        result = {"path": d, "piecewiseTrajectory": bool(d and " L390 325 Q390 325 488 " in d and " L812 " in d), "tangentConsistency": q["checks"]["postFieldTangentHitsScreen"]}
    elif slug == "06-hard-disk-drive":
        phases = {}
        for key, p in [("rest",0),("seek",.2),("wait",.4),("read",.55),("return",.8),("rest2",.95)]:
            await page.evaluate(f"Explainer.setProgress({p})")
            phases[key] = await page.evaluate("Explainer.qa().metrics")
        result = {
            "phases": {k:v["phaseName"] for k,v in phases.items()},
            "readAligned": phases["read"]["read"] and abs(phases["read"]["diff"]) < 1e-7,
            "returnsToRest": phases["rest2"]["armRotation"] == 3,
        }
    elif slug == "07-tn-lcd":
        await page.evaluate("Explainer.setProgress(.5)")
        label = await page.locator("#voltage").text_content()
        result = {"label": label, "normalizedNotAbsoluteVoltage": bool(label and label.startswith("NORMALIZED DRIVE"))}
    elif slug == "08-rolling-shutter":
        await page.evaluate("Explainer.setProgress(.5)")
        q = await page.evaluate("Explainer.qa()")
        result = {"revealHeight": q["metrics"]["revealHeight"], "sceneAndCaptureSynchronized": q["checks"]["sceneMatchesRowTime"] and q["checks"]["revealMatchesScan"]}
    elif slug == "09-dynamic-speaker":
        await page.evaluate("Explainer.setProgress(.25)")
        pos = await page.evaluate("Explainer.qa().metrics")
        arrow_pos = await page.locator("#force-arrow").get_attribute("d")
        basket0 = await page.locator("#basket-rim").get_attribute("x1")
        await page.evaluate("Explainer.setProgress(.75)")
        neg = await page.evaluate("Explainer.qa().metrics")
        arrow_neg = await page.locator("#force-arrow").get_attribute("d")
        basket1 = await page.locator("#basket-rim").get_attribute("x1")
        result = {
            "fixedBasket": basket0 == basket1 == "660",
            "positiveArrow": arrow_pos == "M210 250H275",
            "negativeArrow": arrow_neg == "M275 250H210",
            "surroundTracksCone": pos["coneRim"] > 630 and neg["coneRim"] < 630,
        }
    elif slug == "10-iris-aperture":
        await page.evaluate("Explainer.setProgress(0)")
        d0 = await page.locator("#blades path").all_inner_texts() if False else await page.locator("#blades path").evaluate_all("els=>els.map(e=>e.getAttribute('d'))")
        t0 = await page.locator("#blades path").evaluate_all("els=>els.map(e=>e.getAttribute('transform'))")
        await page.evaluate("Explainer.setProgress(.5)")
        d1 = await page.locator("#blades path").evaluate_all("els=>els.map(e=>e.getAttribute('d'))")
        t1 = await page.locator("#blades path").evaluate_all("els=>els.map(e=>e.getAttribute('transform'))")
        label = await page.locator("#fnumber").text_content()
        result = {"rigidPaths": d0 == d1, "bladeTransformsMove": t0 != t1, "declaredEquivalentPupil": bool(label and label.startswith("EQUIV."))}
    return result


async def one_example(browser, slug: str) -> dict[str, Any]:
    console_errors: list[str] = []
    page_errors: list[str] = []
    network: list[str] = []
    context = await browser.new_context(viewport={"width": 1440, "height": 900})
    page = await context.new_page()
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on("request", lambda req: network.append(req.url) if not req.url.startswith("file:") and not req.url.startswith("data:") else None)
    html = (EX / slug / "index.html").read_text(encoding="utf-8")
    await page.set_content(html, wait_until="load")
    await page.wait_for_function("window.__EXPLAINER_READY__===true")

    runtime = await runtime_test(page)
    print("  runtime", slug, flush=True)
    qa_samples = []
    all_qa = True
    for p in PROGRESS_POINTS:
        await page.evaluate(f"Explainer.setProgress({p})")
        q = await page.evaluate("Explainer.qa()")
        failed = [k for k,v in q["checks"].items() if not v]
        qa_samples.append({"p": p, "failed": failed})
        all_qa &= not failed

    print("  samples", slug, flush=True)
    # Exact semantic and visual closure of the animated scene.
    p0_path = OUT / f"{slug}-closure-0.png"
    p1_path = OUT / f"{slug}-closure-1.png"
    await page.evaluate("Explainer.setProgress(0)")
    snap0 = await svg_snapshot(page)
    await scene_png(page, p0_path)
    await page.evaluate("Explainer.setProgress(1)")
    snap1 = await svg_snapshot(page)
    await scene_png(page, p1_path)
    mae = image_mae(p0_path, p1_path)
    visual_content = image_has_visible_content(p0_path) and image_has_visible_content(p1_path)
    semantic_diffs = sum(a != b for a,b in zip(snap0,snap1)) + abs(len(snap0)-len(snap1))
    closure = mae < 0.0008 and semantic_diffs == 0 and visual_content

    print("  closure", slug, mae, semantic_diffs, flush=True)
    mechanism = await mechanism_test(page, slug)
    print("  mechanism", slug, flush=True)

    # Critical screenshots for human review.
    critical_paths = []
    for cp in CRITICAL[slug]:
        dest = OUT / f"{slug}-{cp:.2f}.png"
        if cp == 0:
            shutil.copy2(p0_path, dest)
        elif cp == 1:
            shutil.copy2(p1_path, dest)
        else:
            await page.evaluate(f"Explainer.setProgress({cp})")
            await scene_png(page, dest)
        critical_paths.append(str(dest.relative_to(ROOT)))

    print("  screenshots", slug, flush=True)
    # Responsive overflow checks.
    responsive = {}
    for width in [320, 390, 768, 1440]:
        await page.set_viewport_size({"width": width, "height": 900})
        responsive[str(width)] = await page.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1")

    await context.close()
    print("  responsive", slug, flush=True)

    # Reduced motion must render a stable midpoint with no RAF loop.
    reduce_context = await browser.new_context(viewport={"width": 390, "height": 800}, reduced_motion="reduce")
    reduce_page = await reduce_context.new_page()
    await reduce_page.set_content(html, wait_until="load")
    await reduce_page.wait_for_function("window.__EXPLAINER_READY__===true")
    rd0 = await reduce_page.evaluate("Explainer.debug()")
    rp0 = await reduce_page.evaluate("Explainer.getProgress()")
    await reduce_page.wait_for_timeout(150)
    rd1 = await reduce_page.evaluate("Explainer.debug()")
    reduced_ok = (abs(rp0-.5)<1e-9 and not rd0["rafActive"] and rd0["renderCount"] == rd1["renderCount"])
    await reduce_context.close()
    print("  reduced", slug, flush=True)

    checks = {
        "qaAllProgress": all_qa,
        "runtime": all(v for k,v in runtime.items() if k in {"timing","pauseStopsRAF","invalidInputClamped","resumeContinuous","playTwiceContinuous","sliderDrivesState"}),
        "exactLoopClosure": closure,
        "visualContent": visual_content,
        "responsive": all(responsive.values()),
        "reducedMotion": reduced_ok,
        "noConsoleErrors": not console_errors,
        "noPageErrors": not page_errors,
        "offline": not network,
        "mechanism": all(v for k,v in mechanism.items() if isinstance(v,bool)),
    }
    return {
        "slug": slug, "checks": checks, "runtime": runtime, "qaSamples": qa_samples,
        "closure": {"visualMae": mae, "semanticDiffs": semantic_diffs, "visibleContent": visual_content},
        "mechanism": mechanism, "responsive": responsive, "reducedMotion": {"pass": reduced_ok, "progress": rp0, "debug0": rd0, "debug1": rd1},
        "consoleErrors": console_errors, "pageErrors": page_errors, "network": network,
        "criticalScreenshots": critical_paths,
    }


def build_contact_sheet(results: list[dict[str, Any]]) -> Path:
    thumbs = []
    for r in results:
        slug = r["slug"]
        points = CRITICAL[slug][:3]
        imgs = [Image.open(OUT / f"{slug}-{p:.2f}.png").convert("RGB") for p in points]
        # normalize thumbnails
        tw, th = 360, 234
        row = Image.new("RGB", (tw*3, th+44), "white")
        for i, im in enumerate(imgs):
            im.thumbnail((tw, th))
            x = i*tw + (tw-im.width)//2
            y = (th-im.height)//2
            row.paste(im, (x,y))
        draw = ImageDraw.Draw(row)
        draw.text((10, th+12), slug, fill="black")
        thumbs.append(row)
    sheet = Image.new("RGB", (1080, sum(x.height for x in thumbs)), "white")
    y=0
    for row in thumbs:
        sheet.paste(row,(0,y));y+=row.height
    dest=OUT/'adversarial-contact-sheet.png'
    sheet.save(dest)
    return dest


def clean_rebuild_test() -> dict[str, Any]:
    with tempfile.TemporaryDirectory(prefix="blueprint-v52-") as td:
        dst = Path(td) / "package"
        shutil.copytree(ROOT, dst, ignore=shutil.ignore_patterns("qa-v5.2", "__pycache__", "*.pyc"))
        shutil.rmtree(dst / "examples-v5", ignore_errors=True)
        proc = subprocess.run(["python", "tools/build_v5.py"], cwd=dst, capture_output=True, text=True, timeout=45)
        generated = sorted((dst / "examples-v5").glob("*/index.html"))
        hashes_match = len(generated)==10 and all(sha256(dst/"examples-v5"/p.parent.name/"index.html") == sha256(EX/p.parent.name/"index.html") for p in generated)
        # Migration must be idempotent on already-patched output.
        p1 = subprocess.run(["python", "tools/upgrade_v5_2.py"], cwd=dst, capture_output=True, text=True, timeout=30)
        before = {p.parent.name: sha256(p) for p in generated}
        p2 = subprocess.run(["python", "tools/upgrade_v5_2.py"], cwd=dst, capture_output=True, text=True, timeout=30)
        after = {p.parent.name: sha256(p) for p in generated}
        return {
            "buildReturnCode": proc.returncode, "buildStdout": proc.stdout, "buildStderr": proc.stderr,
            "tenGenerated": len(generated)==10, "hashesMatchWorkingTree": hashes_match,
            "upgrade1ReturnCode": p1.returncode, "upgrade2ReturnCode": p2.returncode,
            "idempotent": before==after,
        }


async def main() -> None:
    static = static_audit()
    async with async_playwright() as pw:
        results = []
        # A fresh browser per example avoids long-session Chromium degradation.
        import os
        run_slugs = [os.environ["QA_SLUG"]] if os.environ.get("QA_SLUG") else SLUGS
        for slug in run_slugs:
            print("QA", slug, flush=True)
            browser = await pw.chromium.launch(headless=True, executable_path="/usr/bin/chromium")
            result = await one_example(browser, slug)
            await browser.close()
            results.append(result)
            (OUT/f"partial-{slug}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    if len(results) != len(SLUGS):
        partial = OUT / f"partial-{results[0]['slug']}.json"
        print(json.dumps({"partial": str(partial), "checks": results[0]["checks"]}, ensure_ascii=False, indent=2)); return
    print("CLEAN REBUILD", flush=True)
    rebuild = clean_rebuild_test()
    print("CONTACT SHEET", flush=True)
    sheet = build_contact_sheet(results)
    overall = all(static["checks"].values()) and all(all(r["checks"].values()) for r in results) and all([
        rebuild["buildReturnCode"]==0, rebuild["tenGenerated"], rebuild["hashesMatchWorkingTree"],
        rebuild["upgrade1ReturnCode"]==0, rebuild["upgrade2ReturnCode"]==0, rebuild["idempotent"]
    ])
    payload = {"version":"5.2", "overallPass": overall, "static": static, "examples": results, "cleanRebuild": rebuild, "contactSheet": str(sheet.relative_to(ROOT)), "generatedAt": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    (OUT/"results.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"overallPass":overall,"failed":{r['slug']:[k for k,v in r['checks'].items() if not v] for r in results if not all(r['checks'].values())},"static":static['checks'],"rebuild":rebuild}, ensure_ascii=False, indent=2))
    if not overall:
        raise SystemExit(1)

if __name__ == "__main__":
    asyncio.run(main())
