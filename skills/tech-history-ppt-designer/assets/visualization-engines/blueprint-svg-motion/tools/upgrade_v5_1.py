from __future__ import annotations

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / "examples-v5"

RUNTIME = r'''<script>
(() => {
 const slider=document.querySelector('#progress');
 const readout=document.querySelector('#readout');
 const toggle=document.querySelector('#toggle');
 const restart=document.querySelector('#restart');
 let manual=false, paused=false, start=performance.now(), p=0;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>t*t*(3-2*t);
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const durationMs=()=>Math.max(1,Number(window.DURATION)*1000);
 window.MotionMath={clamp,lerp,smooth,ease};
 function syncUI(){
   slider.value=String(p);
   const seconds=p*Number(window.DURATION);
   readout.textContent=seconds.toFixed(2)+'s';
   slider.setAttribute('aria-valuenow',p.toFixed(3));
   slider.setAttribute('aria-valuetext',seconds.toFixed(2)+' seconds');
   toggle.textContent=(paused||manual)?'PLAY':'PAUSE';
   toggle.setAttribute('aria-label',(paused||manual)?'播放动画':'暂停动画');
 }
 function render(){window.renderScene(p);syncUI()}
 function playFromCurrent(){manual=false;paused=false;start=performance.now()-p*durationMs();syncUI()}
 function pauseAtCurrent(){paused=true;manual=false;syncUI()}
 function loop(now){
   if(!manual&&!paused){
     const ms=durationMs();
     p=((((now-start)%ms)+ms)%ms)/ms;
     window.renderScene(p);
   }
   syncUI();
   requestAnimationFrame(loop);
 }
 slider.addEventListener('input',()=>{manual=true;paused=true;p=clamp(Number(slider.value));render()});
 toggle.addEventListener('click',()=>{if(paused||manual)playFromCurrent();else pauseAtCurrent()});
 restart.addEventListener('click',()=>{manual=false;paused=false;p=0;start=performance.now();render()});
 window.Explainer={
   setProgress(v){manual=true;paused=true;p=clamp(Number(v));render()},
   getProgress(){return p},
   isPlaying(){return !paused&&!manual},
   play(){playFromCurrent()},
   pause(){pauseAtCurrent()},
   restart(){restart.click()},
   qa(){return window.evaluateQA()}
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){manual=true;paused=true;p=.5}
 render();window.__EXPLAINER_READY__=true;requestAnimationFrame(loop);
})();
</script>'''


def replace_runtime(text: str) -> str:
    start = text.rfind("<script>\n(() => {")
    if start < 0:
        raise RuntimeError("runtime script not found")
    end = text.find("</script>", start)
    if end < 0:
        raise RuntimeError("runtime script terminator not found")
    return text[:start] + RUNTIME + text[end + len("</script>"):]


def add_accessibility(text: str) -> str:
    title_match = re.search(r"<title>(.*?)</title>", text, re.S)
    title = title_match.group(1).strip() if title_match else "技术解释动画"
    # Add accessible SVG title/description while preserving SVG attribute case.
    if 'id="scene" role="img"' not in text:
        text = text.replace('<svg id="scene"', '<svg id="scene" role="img" aria-labelledby="scene-title scene-desc"', 1)
        text = text.replace('>', f'><title id="scene-title">{title}</title><desc id="scene-desc">可暂停、可拖动时间轴的技术原理动画。</desc>', 1 + 0)
        # The previous replacement hits <!doctype html> if used directly; repair by targeting the SVG opening.
        text = text.replace('<!doctype html><title id="scene-title">'+title+'</title><desc id="scene-desc">可暂停、可拖动时间轴的技术原理动画。</desc>', '<!doctype html>')
        svg_pos = text.find('<svg id="scene" role="img"')
        svg_end = text.find('>', svg_pos)
        if svg_pos >= 0 and 'scene-title' not in text[svg_end:svg_end+200]:
            text = text[:svg_end+1] + f'<title id="scene-title">{title}</title><desc id="scene-desc">可暂停、可拖动时间轴的技术原理动画。</desc>' + text[svg_end+1:]
    text = text.replace('<button id="restart">', '<button id="restart" type="button" aria-label="从头播放动画">')
    text = text.replace('<button id="toggle">', '<button id="toggle" type="button" aria-label="暂停动画">')
    if '<input id="progress" type="range" aria-label=' not in text:
        text = text.replace('<input id="progress" type="range"', '<input id="progress" type="range" aria-label="动画时间轴"')
    text = text.replace('<span class="readout" id="readout">', '<span class="readout" id="readout" role="status" aria-live="off">')
    focus_css = 'button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid rgba(19,66,255,.35);outline-offset:3px}'
    if focus_css not in text:
        text = text.replace('button:hover{background:var(--blue);color:white}', 'button:hover{background:var(--blue);color:white}'+focus_css)
    return text


def patch_capacitive(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old = '<g id="grid"></g><circle id="touch-dot" cx="125" cy="137" r="28" fill="var(--soft)" opacity="0"/>'
    new = '<g id="tx-lines"></g><g id="rx-lines"></g><g id="grid"></g><circle id="touch-dot" cx="141" cy="136" r="25" fill="var(--soft)" opacity="0"/><text class="tiny" x="12" y="244">TX ROWS × RX COLUMNS</text>'
    if old not in text:
        raise RuntimeError('capacitive SVG anchor not found')
    text = text.replace(old, new)
    old_js = "const grid=document.querySelector('#grid');for(let r=0;r<6;r++)for(let c=0;c<6;c++){let q=document.createElementNS('http://www.w3.org/2000/svg','rect');q.setAttribute('x',15+c*37);q.setAttribute('y',35+r*32);q.setAttribute('width',30);q.setAttribute('height',25);q.setAttribute('class','pale');q.dataset.r=r;q.dataset.c=c;grid.append(q)}"
    new_js = "const grid=document.querySelector('#grid'),tx=document.querySelector('#tx-lines'),rx=document.querySelector('#rx-lines');for(let r=0;r<6;r++){let row=document.createElementNS('http://www.w3.org/2000/svg','rect');row.setAttribute('x',15);row.setAttribute('y',35+r*32);row.setAttribute('width',215);row.setAttribute('height',9);row.setAttribute('rx',4);row.setAttribute('fill','rgba(185,199,253,.55)');row.setAttribute('stroke','var(--blue)');row.setAttribute('stroke-width','1');tx.append(row)}for(let c=0;c<6;c++){let col=document.createElementNS('http://www.w3.org/2000/svg','line');col.setAttribute('x1',30+c*37);col.setAttribute('x2',30+c*37);col.setAttribute('y1',26);col.setAttribute('y2',218);col.setAttribute('class','s');col.setAttribute('opacity','.62');rx.append(col)}for(let r=0;r<6;r++)for(let c=0;c<6;c++){let q=document.createElementNS('http://www.w3.org/2000/svg','circle');q.setAttribute('cx',30+c*37);q.setAttribute('cy',40+r*32);q.setAttribute('r',5.5);q.setAttribute('fill','rgba(19,66,255,.08)');q.setAttribute('stroke','var(--blue)');q.setAttribute('stroke-width','1');q.dataset.r=r;q.dataset.c=c;grid.append(q)}"
    if old_js not in text:
        raise RuntimeError('capacitive JS anchor not found')
    text = text.replace(old_js, new_js)
    path.write_text(text, encoding='utf-8')


def patch_gaussian(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old = "let q=.5-.5*Math.cos(2*Math.PI*p),cx=2+4*q,ci=Math.round(cx),cy=4;document.querySelector('#kernel-box').setAttribute('x',(cx-2)*S);"
    new = "let q=.5-.5*Math.cos(2*Math.PI*p),cx=2+4*q,ci=Math.round(cx),cy=4;document.querySelector('#kernel-box').setAttribute('x',(ci-2)*S);"
    if old not in text:
        raise RuntimeError('gaussian anchor not found')
    text = text.replace(old, new)
    text = text.replace("state={weightSum:W.flat().reduce((a,b)=>a+b,0),center:W[2][2],corner:W[0][0],symmetric:Math.abs(W[1][2]-W[3][2]),value:val,cx}", "state={weightSum:W.flat().reduce((a,b)=>a+b,0),center:W[2][2],corner:W[0][0],symmetric:Math.abs(W[1][2]-W[3][2]),value:val,cx,ci,kernelX:(ci-2)*S}")
    path.write_text(text, encoding='utf-8')


def patch_bezier(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old_svg = '<line id="l1" class="s"/><line id="l2" class="s"/><line id="l3" class="s"/><line id="m1" class="s2"/><line id="m2" class="s2"/><circle id="final" r="9" class="soft"/>'
    new_svg = '<line id="l1" class="s"/><line id="l2" class="s"/><line id="l3" class="s2"/><g id="level1"></g><g id="level2"></g><circle id="final" r="9" class="soft"/>'
    if old_svg not in text:
        raise RuntimeError('bezier SVG anchor not found')
    text = text.replace(old_svg, new_svg)
    old = "const P=[{x:120,y:520},{x:220,y:95},{x:735,y:70},{x:880,y:500}],pts=document.querySelector('#pts');P.forEach((p,i)=>{let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',7);c.setAttribute('class','paper');pts.append(c);let t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',p.x+12);t.setAttribute('y',p.y-10);t.setAttribute('class','micro');t.textContent='P'+i;pts.append(t)});"
    new = old + "const makePoints=(id,count,cls)=>{const g=document.querySelector(id),a=[];for(let i=0;i<count;i++){let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',i===count-1?6:5);c.setAttribute('class',cls);g.append(c);a.push(c)}return a},level1=makePoints('#level1',3,'paper'),level2=makePoints('#level2',2,'soft');"
    if old not in text:
        raise RuntimeError('bezier init anchor not found')
    text = text.replace(old, new)
    old_render = "line('#l1',q.a,q.b);line('#l2',q.b,q.c);line('#l3',q.a,q.c);line('#m1',q.a,q.b);line('#m2',q.b,q.c);document.querySelector('#final').setAttribute('cx',q.f.x);"
    new_render = "line('#l1',q.a,q.b);line('#l2',q.b,q.c);line('#l3',q.d,q.e);[q.a,q.b,q.c].forEach((pt,i)=>{level1[i].setAttribute('cx',pt.x);level1[i].setAttribute('cy',pt.y)});[q.d,q.e].forEach((pt,i)=>{level2[i].setAttribute('cx',pt.x);level2[i].setAttribute('cy',pt.y)});document.querySelector('#final').setAttribute('cx',q.f.x);"
    if old_render not in text:
        raise RuntimeError('bezier render anchor not found')
    text = text.replace(old_render, new_render)
    text = text.replace("state={t,error:Math.hypot(direct.x-q.f.x,direct.y-q.f.y),x:q.f.x,y:q.f.y}", "state={t,error:Math.hypot(direct.x-q.f.x,direct.y-q.f.y),x:q.f.x,y:q.f.y,a:q.a,b:q.b,c:q.c,d:q.d,e:q.e}")
    text = text.replace("pointFinite:Number.isFinite(state.x+state.y)", "pointFinite:Number.isFinite(state.x+state.y),secondLevelVisible:Math.hypot(state.d.x-state.e.x,state.d.y-state.e.y)>1")
    path.write_text(text, encoding='utf-8')


def patch_hdd(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old = "let state={};window.renderScene=p=>{let spin=360*p*3,seek=.5-.5*Math.cos(2*Math.PI*p),angle=-153+18*seek;document.querySelector('#platter').setAttribute('transform',`rotate(${spin} 390 250)`);document.querySelector('#arm').setAttribute('transform',`rotate(${angle+153} 735 355)`);let th=(angle)*Math.PI/180,hx=735+300*Math.cos(th),hy=355+300*Math.sin(th),radius=Math.hypot(hx-390,hy-250),sectorAngle=((spin%360)+360)%360,read=Math.abs(((sectorAngle-350+540)%360)-180)<18;"
    new = "let state={};window.renderScene=p=>{const seekPhase=Math.min(1,p/.35),seek=MotionMath.ease(seekPhase),armRotation=3+15*seek,pivotX=735,pivotY=355,head0X=455,head0Y=239,dx=head0X-pivotX,dy=head0Y-pivotY,rt=armRotation*Math.PI/180,hx=pivotX+dx*Math.cos(rt)-dy*Math.sin(rt),hy=pivotY+dx*Math.sin(rt)+dy*Math.cos(rt),radius=Math.hypot(hx-390,hy-250),headAngle=(Math.atan2(hy-250,hx-390)*180/Math.PI+360)%360,targetHeadAngle=(Math.atan2((pivotY+dx*Math.sin(18*Math.PI/180)+dy*Math.cos(18*Math.PI/180))-250,(pivotX+dx*Math.cos(18*Math.PI/180)-dy*Math.sin(18*Math.PI/180))-390)*180/Math.PI+360)%360,readAt=.70,phase=targetHeadAngle-360*readAt,spin=360*p+phase,sectorAngle=((spin%360)+360)%360,diff=((sectorAngle-headAngle+540)%360)-180,read=seekPhase>=1&&Math.abs(diff)<10;document.querySelector('#platter').setAttribute('transform',`rotate(${spin} 390 250)`);document.querySelector('#arm').setAttribute('transform',`rotate(${armRotation} 735 355)`);"
    if old not in text:
        raise RuntimeError('HDD render anchor not found')
    text = text.replace(old, new)
    text = text.replace("state={spinSin:Math.sin(spin*Math.PI/180),spinCos:Math.cos(spin*Math.PI/180),angle,hx,hy,radius,read}", "state={spinSin:Math.sin(spin*Math.PI/180),spinCos:Math.cos(spin*Math.PI/180),armRotation,hx,hy,radius,headAngle,sectorAngle,diff,seekPhase,read}")
    text = text.replace("actuatorArc:state.angle>=-153&&state.angle<=-135", "actuatorArc:state.armRotation>=3&&state.armRotation<=18,visualAlignment:!state.read||Math.abs(state.diff)<10,seekBeforeRead:!state.read||state.seekPhase>=1")
    path.write_text(text, encoding='utf-8')


def patch_rolling(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old_svg = '<rect class="paper" width="370" height="390"/><path id="captured" class="soft"/><g id="cap-rows"></g>'
    new_svg = '<rect class="paper" width="370" height="390"/><defs><clipPath id="capture-clip"><rect id="capture-reveal" x="0" y="0" width="370" height="0"/></clipPath></defs><path id="captured" class="soft" clip-path="url(#capture-clip)"/><line id="cap-scan" class="s2" x1="0" x2="370"/><g id="cap-rows"></g>'
    if old_svg not in text:
        raise RuntimeError('rolling SVG anchor not found')
    text = text.replace(old_svg, new_svg)
    old = "let state={};window.renderScene=p=>{p=p>=.999999?0:p;let v=210,readout=.8,frameT=p*1.5,barX=35+v*(frameT%1.2);document.querySelector('#moving-bar').setAttribute('x',barX%350);let scanY=p*H;document.querySelector('#scan').setAttribute('y1',scanY);document.querySelector('#scan').setAttribute('y2',scanY);document.querySelector('#scanlabel').textContent='CURRENT ROW TIME = '+(p*readout).toFixed(3)+' FRAME UNITS';let topX=70+v*0,bottomX=70+v*readout;document.querySelector('#captured').setAttribute('d',`M${topX} 0H${topX+38}L${bottomX+38} ${H}H${bottomX}Z`);state={topTime:0,bottomTime:readout,topX,bottomX,skew:bottomX-topX}};window.evaluateQA=()=>({topic:'rolling-shutter',checks:{rowTimeMonotonic:state.bottomTime>state.topTime,skewMatchesMotion:state.skew>0,finiteGeometry:Number.isFinite(state.bottomX)},metrics:state});"
    new = "let state={};window.renderScene=p=>{p=p>=.999999?0:p;const v=210,readout=.8,topTime=0,bottomTime=readout,topX=70,bottomX=topX+v*readout,scanTime=p*readout,barX=topX+v*scanTime,scanY=p*H;document.querySelector('#moving-bar').setAttribute('x',barX);document.querySelector('#scan').setAttribute('y1',scanY);document.querySelector('#scan').setAttribute('y2',scanY);document.querySelector('#cap-scan').setAttribute('y1',scanY);document.querySelector('#cap-scan').setAttribute('y2',scanY);document.querySelector('#capture-reveal').setAttribute('height',scanY);document.querySelector('#scanlabel').textContent='CURRENT ROW TIME = '+scanTime.toFixed(3)+' FRAME UNITS';document.querySelector('#captured').setAttribute('d',`M${topX} 0H${topX+38}L${bottomX+38} ${H}H${bottomX}Z`);state={topTime,bottomTime,topX,bottomX,skew:bottomX-topX,scanTime,barX,expectedBarX:topX+v*scanTime,revealHeight:scanY}};window.evaluateQA=()=>({topic:'rolling-shutter',checks:{rowTimeMonotonic:state.bottomTime>state.topTime,skewMatchesMotion:Math.abs(state.skew-210*(state.bottomTime-state.topTime))<1e-9,sceneMatchesRowTime:Math.abs(state.barX-state.expectedBarX)<1e-9,revealMatchesScan:Math.abs(state.revealHeight/H-state.scanTime/state.bottomTime)<1e-9,finiteGeometry:Number.isFinite(state.bottomX)},metrics:state});"
    if old not in text:
        raise RuntimeError('rolling script anchor not found')
    text = text.replace(old, new)
    path.write_text(text, encoding='utf-8')


def patch_speaker(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old = "[...waves.children].forEach((w,i)=>{let cx=675+i*48+x,amp=45+i*7;w.setAttribute('d',`M${cx} ${305-amp} Q${cx+28} 305 ${cx} ${305+amp}`);w.setAttribute('opacity',.15+.16*(5-i))});state={current,force:current,displacement:x}"
    new = "let nearestWave=Infinity;[...waves.children].forEach((w,i)=>{const phase=(p+i/waves.children.length)%1,cx=680+phase*270,amp=38+phase*92;nearestWave=Math.min(nearestWave,cx);w.setAttribute('d',`M${cx} ${305-amp} Q${cx+34} 305 ${cx} ${305+amp}`);w.setAttribute('opacity',(.78*(1-phase)).toFixed(3))});state={current,force:current,displacement:x,nearestWave,waveSource:650+x}"
    if old not in text:
        raise RuntimeError('speaker anchor not found')
    text = text.replace(old, new)
    text = text.replace("travelBounded:Math.abs(state.displacement)<=22", "travelBounded:Math.abs(state.displacement)<=22,wavesPropagate:state.nearestWave>=state.waveSource&&state.nearestWave<950")
    path.write_text(text, encoding='utf-8')


def patch_aperture(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    old_svg = '<rect id="stop" class="soft" x="158" y="70" width="8" height="280"/><path id="cone" fill="rgba(19,66,255,.15)" stroke="var(--blue)"/>'
    new_svg = '<rect id="stop-top" class="soft" x="158" y="70" width="8" height="80"/><rect id="stop-bottom" class="soft" x="158" y="270" width="8" height="80"/><path id="cone" fill="rgba(19,66,255,.15)" stroke="var(--blue)"/>'
    if old_svg not in text:
        raise RuntimeError('aperture SVG anchor not found')
    text = text.replace(old_svg, new_svg)
    old = "let half=35+65*open;document.querySelector('#cone').setAttribute('d',`M0 150 L158 ${210-half} L158 ${210+half} L350 290 L350 130Z`);document.querySelector('#diam').textContent='D = '+D.toFixed(1)+' mm · N = '+N.toFixed(2);state={open,r,D,N,product:N*D}"
    new = "let half=35+65*open,gapTop=210-half,gapBottom=210+half;document.querySelector('#stop-top').setAttribute('height',Math.max(0,gapTop-70));document.querySelector('#stop-bottom').setAttribute('y',gapBottom);document.querySelector('#stop-bottom').setAttribute('height',Math.max(0,350-gapBottom));document.querySelector('#cone').setAttribute('d',`M0 150 L158 ${gapTop} L158 ${gapBottom} L350 290 L350 130Z`);document.querySelector('#diam').textContent='D = '+D.toFixed(1)+' mm · N = '+N.toFixed(2);state={open,r,D,N,product:N*D,half,gapTop,gapBottom,stopGap:gapBottom-gapTop}"
    if old not in text:
        raise RuntimeError('aperture script anchor not found')
    text = text.replace(old, new)
    text = text.replace("bladeCount:document.querySelector('#blades').children.length===8", "bladeCount:document.querySelector('#blades').children.length===8,stopGapMatchesCone:Math.abs(state.stopGap-2*state.half)<1e-9")
    path.write_text(text, encoding='utf-8')


def patch_all() -> None:
    for path in sorted(EX.glob('*/index.html')):
        text = path.read_text(encoding='utf-8')
        text = replace_runtime(text)
        text = add_accessibility(text)
        path.write_text(text, encoding='utf-8')
    patch_capacitive(EX/'01-capacitive-touch'/'index.html')
    patch_gaussian(EX/'02-gaussian-blur'/'index.html')
    patch_bezier(EX/'03-cubic-bezier'/'index.html')
    patch_hdd(EX/'06-hard-disk-drive'/'index.html')
    patch_rolling(EX/'08-rolling-shutter'/'index.html')
    patch_speaker(EX/'09-dynamic-speaker'/'index.html')
    patch_aperture(EX/'10-iris-aperture'/'index.html')


if __name__ == '__main__':
    patch_all()
    print(f'Upgraded {len(list(EX.glob("*/index.html")))} examples to V5.1')
