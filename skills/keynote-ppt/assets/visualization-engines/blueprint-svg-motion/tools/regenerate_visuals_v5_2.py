from __future__ import annotations
import asyncio,json,sys
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0,str(Path(__file__).resolve().parent))
from qa_v5_2 import ROOT,EX,OUT,SLUGS,CRITICAL,scene_png,image_mae,svg_snapshot

async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium')
  for slug in SLUGS:
   print('VIS',slug,flush=True)
   page=await browser.new_page(viewport={'width':1440,'height':900})
   html=(EX/slug/'index.html').read_text(encoding='utf-8')
   await page.set_content(html,wait_until='load')
   await page.wait_for_function('window.__EXPLAINER_READY__===true')
   await page.evaluate('Explainer.setProgress(0)')
   s0=await svg_snapshot(page); a=OUT/f'{slug}-closure-0.png'; await scene_png(page,a)
   await page.evaluate('Explainer.setProgress(1)')
   s1=await svg_snapshot(page); b=OUT/f'{slug}-closure-1.png'; await scene_png(page,b)
   mae=image_mae(a,b); sem=sum(x!=y for x,y in zip(s0,s1))+abs(len(s0)-len(s1))
   part=OUT/f'partial-{slug}.json'; data=json.loads(part.read_text(encoding='utf-8'))
   data['closure']={'visualMae':mae,'semanticDiffs':sem}
   data['checks']['exactLoopClosure']=mae<0.0008 and sem==0
   for cp in CRITICAL[slug]:
    dest=OUT/f'{slug}-{cp:.2f}.png'
    if cp==0: dest.write_bytes(a.read_bytes())
    elif cp==1: dest.write_bytes(b.read_bytes())
    else:
     await page.evaluate(f'Explainer.setProgress({cp})'); await scene_png(page,dest)
   part.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
   await page.close()
   print(' ',mae,sem,flush=True)
  await browser.close()
asyncio.run(main())
