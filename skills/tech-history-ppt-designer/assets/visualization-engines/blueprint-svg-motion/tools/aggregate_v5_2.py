from __future__ import annotations
import json, time
from pathlib import Path
from qa_v5_2 import ROOT, OUT, SLUGS, static_audit, clean_rebuild_test, build_contact_sheet

partials=[]
for slug in SLUGS:
    p=OUT/f'partial-{slug}.json'
    if not p.exists(): raise SystemExit(f'missing {p}')
    partials.append(json.loads(p.read_text(encoding='utf-8')))
static=static_audit()
wall=json.loads((OUT/'runtime-audit.json').read_text(encoding='utf-8'))
wall_pass=all(v['timingPass'] and v['pauseStopsRAF'] for v in wall.values())
rebuild=clean_rebuild_test()
sheet=build_contact_sheet(partials)
rebuild_checks=[rebuild['buildReturnCode']==0,rebuild['tenGenerated'],rebuild['hashesMatchWorkingTree'],rebuild['upgrade1ReturnCode']==0,rebuild['upgrade2ReturnCode']==0,rebuild['idempotent']]
overall=all(static['checks'].values()) and all(all(r['checks'].values()) for r in partials) and wall_pass and all(rebuild_checks)
payload={'version':'5.2','overallPass':overall,'static':static,'examples':partials,'wallClockAudit':wall,'cleanRebuild':rebuild,'contactSheet':str(sheet.relative_to(ROOT)),'generatedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())}
(OUT/'results.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'overallPass':overall,'static':static['checks'],'failed':{r['slug']:[k for k,v in r['checks'].items() if not v] for r in partials if not all(r['checks'].values())},'wallClockPass':wall_pass,'cleanRebuild':rebuild},ensure_ascii=False,indent=2))
raise SystemExit(0 if overall else 1)
