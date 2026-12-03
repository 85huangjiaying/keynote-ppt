from __future__ import annotations
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]; EX=ROOT/'examples-v5'; OUT=ROOT/'qa-v5.2'
SLUGS=[p.parent.name for p in sorted(EX.glob('*/index.html'))]
async def main():
 out={}
 async with async_playwright() as pw:
  b=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium')
  for slug in SLUGS:
   p=await b.new_page()
   await p.set_content((EX/slug/'index.html').read_text(),wait_until='load')
   await p.wait_for_function('window.__EXPLAINER_READY__')
   duration=await p.evaluate('window.DURATION')
   await p.evaluate('Explainer.setProgress(.1);Explainer.play()')
   await p.evaluate('new Promise(r=>requestAnimationFrame(()=>r()))')
   a=await p.evaluate('({p:Explainer.getProgress(),t:performance.now()})')
   await p.wait_for_timeout(700)
   await p.evaluate('new Promise(r=>requestAnimationFrame(()=>r()))')
   z=await p.evaluate('({p:Explainer.getProgress(),t:performance.now()})')
   actual=(z['p']-a['p'])%1; expected=((z['t']-a['t'])/1000)/duration
   await p.evaluate('Explainer.pause()'); d0=await p.evaluate('Explainer.debug()'); await p.wait_for_timeout(200); d1=await p.evaluate('Explainer.debug()')
   result={'duration':duration,'elapsedMs':z['t']-a['t'],'actualAdvance':actual,'expectedAdvance':expected,'absoluteError':abs(actual-expected),'timingPass':abs(actual-expected)<.008,'pauseStopsRAF':not d0['rafActive'] and not d1['rafActive'] and d0['renderCount']==d1['renderCount']}
   out[slug]=result; print(slug,result,flush=True)
   await p.close()
  await b.close()
 (OUT/'runtime-audit.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
 if not all(x['timingPass'] and x['pauseStopsRAF'] for x in out.values()): raise SystemExit(1)
asyncio.run(main())
