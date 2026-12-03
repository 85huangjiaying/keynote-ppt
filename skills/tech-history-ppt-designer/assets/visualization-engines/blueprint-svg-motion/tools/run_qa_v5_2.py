from __future__ import annotations
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'qa-v5.2'
SLUGS=[p.parent.name for p in sorted((ROOT/'examples-v5').glob('*/index.html'))]
workers=max(1,min(int(os.environ.get('QA_WORKERS','2')),4))
OUT.mkdir(parents=True,exist_ok=True)
for p in OUT.glob('partial-*.json'): p.unlink()

def run(slug:str):
 env=os.environ.copy();env['QA_SLUG']=slug;env['PYTHONDONTWRITEBYTECODE']='1'
 proc=subprocess.run([sys.executable,'tools/qa_v5_2.py'],cwd=ROOT,env=env,capture_output=True,text=True,timeout=420)
 (OUT/f'log-{slug}.txt').write_text(proc.stdout+'\n'+proc.stderr,encoding='utf-8')
 return slug,proc.returncode

failed=[]
with ThreadPoolExecutor(max_workers=workers) as pool:
 futures=[pool.submit(run,s) for s in SLUGS]
 for fut in as_completed(futures):
  slug,code=fut.result();print(slug,'PASS' if code==0 else f'FAIL({code})',flush=True)
  if code: failed.append(slug)
if failed: raise SystemExit('Failed examples: '+', '.join(failed))
subprocess.run([sys.executable,'tools/runtime_audit_v5_2.py'],cwd=ROOT,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'},check=True,timeout=180)
subprocess.run([sys.executable,'tools/aggregate_v5_2.py'],cwd=ROOT,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'},check=True,timeout=90)
print('V5.2 adversarial QA complete')
