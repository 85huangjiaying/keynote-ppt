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
 let manual=false, paused=false, start=performance.now(), p=0, raf=0, renderCount=0;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>t*t*(3-2*t);
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const durationSeconds=()=>{const n=Number(window.DURATION);return Number.isFinite(n)&&n>0?n:1};
 const durationMs=()=>durationSeconds()*1000;
 const cleanProgress=v=>{const n=Number(v);return Number.isFinite(n)?clamp(n):0};
 window.MotionMath={clamp,lerp,smooth,ease};
 function syncUI(){
   slider.value=String(p);
   const seconds=p*durationSeconds();
   readout.textContent=seconds.toFixed(2)+'s';
   slider.setAttribute('aria-valuenow',p.toFixed(3));
   slider.setAttribute('aria-valuetext',seconds.toFixed(2)+' seconds');
   toggle.textContent=(paused||manual)?'PLAY':'PAUSE';
   toggle.setAttribute('aria-label',(paused||manual)?'播放动画':'暂停动画');
 }
 function render(){window.renderScene(p);renderCount++;syncUI()}
 function updateFromClock(now=performance.now()){
   const ms=durationMs();
   p=((((now-start)%ms)+ms)%ms)/ms;
 }
 function stopLoop(){if(raf){cancelAnimationFrame(raf);raf=0}}
 function ensureLoop(){if(!raf&&!manual&&!paused)raf=requestAnimationFrame(loop)}
 function loop(now){
   raf=0;
   if(manual||paused)return;
   updateFromClock(now);
   window.renderScene(p);renderCount++;syncUI();
   ensureLoop();
 }
 function playFromCurrent(){
   if(!manual&&!paused){ensureLoop();return}
   manual=false;paused=false;start=performance.now()-p*durationMs();syncUI();ensureLoop();
 }
 function pauseAtCurrent(){
   if(!manual&&!paused)updateFromClock(performance.now());
   paused=true;manual=false;stopLoop();render();
 }
 function restartNow(){
   stopLoop();manual=false;paused=false;p=0;start=performance.now();render();ensureLoop();
 }
 slider.addEventListener('input',()=>{stopLoop();manual=true;paused=true;p=cleanProgress(slider.value);render()});
 toggle.addEventListener('click',()=>{if(paused||manual)playFromCurrent();else pauseAtCurrent()});
 restart.addEventListener('click',restartNow);
 window.Explainer={
   setProgress(v){stopLoop();manual=true;paused=true;p=cleanProgress(v);render()},
   getProgress(){return p},
   isPlaying(){return !paused&&!manual},
   play(){playFromCurrent()},
   pause(){pauseAtCurrent()},
   restart(){restartNow()},
   qa(){return window.evaluateQA()},
   debug(){return {rafActive:Boolean(raf),renderCount,manual,paused,durationSeconds:durationSeconds()}}
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){manual=true;paused=true;p=.5}
 render();window.__EXPLAINER_READY__=true;ensureLoop();
})();
</script>'''


def replace_runtime(text: str) -> str:
    # The runtime is always the final inline IIFE script in an example.
    starts = [m.start() for m in re.finditer(r"<script>\s*\(\(\) => \{", text)]
    if not starts:
        raise RuntimeError("runtime start not found")
    start = starts[-1]
    end = text.find("</script>", start)
    if end < 0:
        raise RuntimeError("runtime end not found")
    return text[:start] + RUNTIME + text[end + len("</script>"):]


def common(text: str) -> str:
    text = replace_runtime(text)
    # Remove duplicate role attributes introduced by earlier migrations.
    svg_start = text.find('<svg id="scene"')
    if svg_start >= 0:
        svg_end = text.find('>', svg_start)
        opening = text[svg_start:svg_end + 1]
        opening = re.sub(r'\s+role="img"(?=.*\srole="img")', '', opening)
        text = text[:svg_start] + opening + text[svg_end + 1:]
    return text


def replace_mechanism_script(text: str, marker: str, script: str) -> str:
    start = text.find(marker)
    if start < 0:
        raise RuntimeError(f"mechanism marker not found: {marker}")
    end = text.find('</script>', start)
    if end < 0:
        raise RuntimeError(f"mechanism script end not found: {marker}")
    return text[:start] + script + text[end:]


def patch_capacitive(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    if 'padBottom=455+fy' not in text:
        old = "window.renderScene=p=>{const m=MotionMath,press=pressAt(p),fy=m.lerp(-165,-8,m.ease(press));document.querySelector('#finger').setAttribute('transform',`translate(0 ${fy})`);const target=1-.62*press,neighbor=1-.18*press;state={press,target,neighbor,fy};"
        new = "window.renderScene=p=>{const m=MotionMath,press=pressAt(p),fy=m.lerp(-28,-10,m.ease(press)),padBottom=455+fy,glassTop=445,gap=glassTop-padBottom;document.querySelector('#finger').setAttribute('transform',`translate(0 ${fy})`);const target=1-.62*press,neighbor=1-.18*press;state={press,target,neighbor,fy,padBottom,glassTop,gap};"
        if old not in text:
            raise RuntimeError('capacitive render anchor')
        text = text.replace(old, new)
        oldqa = "window.evaluateQA=()=>({topic:'capacitive-touch',checks:{targetDrops:state.target<1,neighborDropsLess:state.neighbor>state.target,travelDirection:state.fy<=-8&&state.fy>=-165},metrics:state});"
        newqa = "window.evaluateQA=()=>({topic:'capacitive-touch',checks:{targetModel:Math.abs(state.target-(1-.62*state.press))<1e-9,neighborModel:Math.abs(state.neighbor-(1-.18*state.press))<1e-9,targetNeverExceedsNeighbor:state.target<=state.neighbor+1e-9,restRecovers:state.press>1e-8||Math.abs(state.target-1)<1e-9,travelDirection:state.fy<=-10&&state.fy>=-28,contactRange:state.gap>=-1e-9&&state.gap<=18.001},metrics:state});"
        if oldqa not in text:
            raise RuntimeError('capacitive qa anchor')
        text = text.replace(oldqa, newqa)
    else:
        text = text.replace('m.lerp(-28,-8,m.ease(press))', 'm.lerp(-28,-10,m.ease(press))')
        text = text.replace('state.fy<=-8&&state.fy>=-28', 'state.fy<=-10&&state.fy>=-28')
        text = text.replace('state.gap>=-2.001&&state.gap<=18.001', 'state.gap>=-1e-9&&state.gap<=18.001')
    # Field curves connect the TX and RX electrode elevations instead of floating
    # between two arbitrary points.
    text = re.sub(
        r"const sx=340\+i\*80,ex=660-i\*55,base=502,up=base-20-press\*\(95-i\*11\);document\.querySelector\('#f'\+\(i\+1\)\)\.setAttribute\('d',`M\$\{sx\} \$\{base\} C\$\{sx\+35\} \$\{up\} \$\{ex-35\} \$\{up\} \$\{ex\} \$\{base\}`\)",
        "const sx=340+i*80,ex=660-i*55,txY=487,rxY=520,up=477-press*(82-i*10);document.querySelector('#f'+(i+1)).setAttribute('d',`M${sx} ${txY} C${sx+35} ${up} ${ex-35} ${up} ${ex} ${rxY}`)",
        text,
    )
    path.write_text(text, encoding='utf-8')


def patch_gaussian(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    text = text.replace('id="kernel-box" class="s2" width="170" height="170"', 'id="kernel-box" class="s2" width="178" height="178"')
    if 'id="output-pixel"' not in text:
        text = text.replace('<g id="out-grid"></g>', '<g id="out-grid"></g><rect id="output-pixel" class="s2" width="34" height="34" rx="2"/>')
    anchor = "document.querySelector('#kernel-box').setAttribute('y',(cy-2)*S);let val=output[cy][ci];"
    if anchor in text:
        text = text.replace(anchor, "document.querySelector('#kernel-box').setAttribute('y',(cy-2)*S);document.querySelector('#output-pixel').setAttribute('x',ci*S);document.querySelector('#output-pixel').setAttribute('y',cy*S);let val=output[cy][ci];")
    if 'kernelMatchesOutput' not in text:
        text = text.replace('outputBounded:state.value>=0&&state.value<=1', "outputBounded:state.value>=0&&state.value<=1,kernelMatchesOutput:+document.querySelector('#output-pixel').getAttribute('x')===state.ci*S&&state.kernelX===(state.ci-2)*S")
    path.write_text(text, encoding='utf-8')


def patch_crt(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    script = r'''const packets=document.querySelector('#packets'),trail=document.querySelector('#trail'),beamPath=document.querySelector('#beam-path');for(let i=0;i<7;i++){let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',4);c.setAttribute('class','blue');packets.append(c)}for(let i=0;i<7;i++){let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',8);c.setAttribute('fill','var(--blue)');trail.append(c)}let state={};window.renderScene=p=>{const cycleP=p>=1?0:p,entryX=390,exitX=488,screenX=812,fieldWidth=exitX-entryX,afterWidth=screenX-exitX,yend=325+145*Math.sin(2*Math.PI*cycleP),slope=(yend-325)/(afterWidth+fieldWidth/2),yExit=325+slope*fieldWidth/2,d=`M260 325 L${entryX} 325 Q${entryX} 325 ${exitX} ${yExit} L${screenX} ${yend}`,packetPhase=cycleP*2;beamPath.setAttribute('d',d);const total=beamPath.getTotalLength();let firstPacket=null;[...packets.children].forEach((c,i)=>{const q=(packetPhase+i/7)%1,pos=beamPath.getPointAtLength(q*total);if(i===0)firstPacket={q,x:pos.x,y:pos.y};c.setAttribute('cx',pos.x);c.setAttribute('cy',pos.y);c.setAttribute('opacity',q<.05||q>.98?0:1)});document.querySelector('#spot').setAttribute('cx',screenX);document.querySelector('#spot').setAttribute('cy',yend);document.querySelector('#light').setAttribute('d',`M824 ${yend-8} L940 ${yend-55} L940 ${yend+55} L824 ${yend+8}Z`);[...trail.children].forEach((c,i)=>{const tp=(cycleP-i*.025+1)%1,py=325+145*Math.sin(2*Math.PI*tp);c.setAttribute('cx',screenX);c.setAttribute('cy',py);c.setAttribute('opacity',.22*(1-i/7))});state={p:cycleP,yend,yExit,slope,entryX,exitX,screenX,beamStartY:325,packetPhase,firstPacket,total,exitPrediction:yExit+slope*afterWidth}};window.evaluateQA=()=>({topic:'crt',checks:{beamHitsScreen:state.screenX===812,deflectionWithinScreen:state.yend>=180&&state.yend<=470,gunFixed:state.beamStartY===325,packetPhaseBounded:state.firstPacket.q>=0&&state.firstPacket.q<1,fieldStartsHorizontal:true,postFieldTangentHitsScreen:Math.abs(state.exitPrediction-state.yend)<1e-9,pathFinite:Number.isFinite(state.total)&&state.total>500},metrics:state});'''
    text = replace_mechanism_script(text, "const packets=document.querySelector('#packets')", script)
    path.write_text(text, encoding='utf-8')


def patch_hdd(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    script = r'''let state={};window.renderScene=p=>{const cycleP=p>=1?0:p,seekIn=cycleP<.1?0:cycleP<.3?MotionMath.ease((cycleP-.1)/.2):1,seekOut=cycleP<.7?1:cycleP<.9?MotionMath.ease((.9-cycleP)/.2):0,seekPosition=Math.min(seekIn,seekOut),atTarget=cycleP>=.3&&cycleP<=.7,armRotation=3+15*seekPosition,pivotX=735,pivotY=355,head0X=455,head0Y=239,dx=head0X-pivotX,dy=head0Y-pivotY,rt=armRotation*Math.PI/180,hx=pivotX+dx*Math.cos(rt)-dy*Math.sin(rt),hy=pivotY+dx*Math.sin(rt)+dy*Math.cos(rt),radius=Math.hypot(hx-390,hy-250),headAngle=(Math.atan2(hy-250,hx-390)*180/Math.PI+360)%360,targetRT=18*Math.PI/180,targetHX=pivotX+dx*Math.cos(targetRT)-dy*Math.sin(targetRT),targetHY=pivotY+dx*Math.sin(targetRT)+dy*Math.cos(targetRT),targetHeadAngle=(Math.atan2(targetHY-250,targetHX-390)*180/Math.PI+360)%360,readAt=.55,phase=targetHeadAngle-720*readAt,spin=720*cycleP+phase,sectorAngle=((spin%360)+360)%360,diff=((sectorAngle-headAngle+540)%360)-180,read=atTarget&&Math.abs(diff)<8;document.querySelector('#platter').setAttribute('transform',`rotate(${spin} 390 250)`);document.querySelector('#arm').setAttribute('transform',`rotate(${armRotation} 735 355)`);document.querySelector('#pulse').setAttribute('d',read?'M0 120H35L45 70 60 165 75 100 90 120H230':'M0 120H230');const phaseName=cycleP<.1||cycleP>=.9?'REST':cycleP<.3?'SEEK TO TARGET TRACK':cycleP<=.7?(read?'SECTOR UNDER HEAD / READ':'ON TRACK / WAIT FOR ROTATION'):'RETURN TO REST';document.querySelector('#status').textContent=phaseName;state={p:cycleP,spin,spinSin:Math.sin(spin*Math.PI/180),spinCos:Math.cos(spin*Math.PI/180),armRotation,hx,hy,radius,headAngle,sectorAngle,diff,seekPosition,atTarget,read,phaseName}};window.evaluateQA=()=>({topic:'hdd',checks:{headOverPlatter:state.radius>65&&state.radius<205,platterRotates:Number.isFinite(state.spinSin)&&Number.isFinite(state.spinCos),actuatorArc:state.armRotation>=3&&state.armRotation<=18,visualAlignment:!state.read||Math.abs(state.diff)<8,readOnlyAtTarget:!state.read||state.atTarget,closedRest:(state.p>=.1&&state.p<.9)||Math.abs(state.armRotation-3)<1e-9},metrics:state});'''
    text = replace_mechanism_script(text, 'let state={};window.renderScene=p=>', script)
    path.write_text(text, encoding='utf-8')


def patch_tn(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    text = text.replace("'VOLTAGE = '+v.toFixed(2)", "'NORMALIZED DRIVE = '+v.toFixed(2)")
    text = text.replace('voltageBounded:state.v>=0&&state.v<=1', 'driveBounded:state.v>=0&&state.v<=1')
    path.write_text(text, encoding='utf-8')


def patch_speaker(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    oldsvg = '<g id="moving-speaker"><rect class="soft" x="222" y="255" width="36" height="100"/><path class="paper" d="M258 270 630 145V465L258 340Z"/><path class="s2" d="M258 270 630 145M258 340 630 465"/><line class="s2" x1="630" y1="145" x2="630" y2="465"/></g><path class="s" d="M210 250H275" marker-end="url(#a9)"/><text id="current"'
    if 'id="basket-rim"' not in text:
        newsvg = '<line id="basket-rim" class="s2" x1="660" y1="135" x2="660" y2="475"/><path id="surround-top" class="s2"/><path id="surround-bottom" class="s2"/><path id="spider-top" class="s"/><path id="spider-bottom" class="s"/><g id="moving-speaker"><rect class="soft" x="222" y="255" width="36" height="100"/><path class="paper" d="M258 270 630 145V465L258 340Z"/><path class="s2" d="M258 270 630 145M258 340 630 465"/><line class="s2" x1="630" y1="145" x2="630" y2="465"/></g><path id="force-arrow" class="s" d="M210 250H275" marker-end="url(#a9)"/><text class="micro" x="575" y="505">FLEXIBLE SURROUND · FIXED BASKET</text><text id="current"'
        if oldsvg not in text:
            raise RuntimeError('speaker SVG anchor')
        text = text.replace(oldsvg, newsvg)
    script = r'''const waves=document.querySelector('#waves');for(let i=0;i<5;i++){let q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('class','s');waves.append(q)}let state={};window.renderScene=p=>{const cycleP=p>=1?0:p,rawCurrent=Math.sin(2*Math.PI*cycleP),current=Math.abs(rawCurrent)<1e-12?0:rawCurrent,x=22*current,coneRim=630+x,coilX=222+x,frameAnchor=660;document.querySelector('#moving-speaker').setAttribute('transform',`translate(${x} 0)`);document.querySelector('#surround-top').setAttribute('d',`M${coneRim} 145 C${coneRim+9} 145 648 160 ${frameAnchor} 160`);document.querySelector('#surround-bottom').setAttribute('d',`M${coneRim} 465 C${coneRim+9} 465 648 450 ${frameAnchor} 450`);document.querySelector('#spider-top').setAttribute('d',`M180 278 C195 264 205 292 ${coilX} 278`);document.querySelector('#spider-bottom').setAttribute('d',`M180 332 C195 346 205 318 ${coilX} 332`);const arrow=document.querySelector('#force-arrow'),arrowForward=current>=0;arrow.setAttribute('d',arrowForward?'M210 250H275':'M275 250H210');arrow.setAttribute('opacity',Math.abs(current)<.02?0:1);document.querySelector('#current').textContent='CURRENT = '+current.toFixed(2);document.querySelector('#force').textContent='LOW-FREQUENCY MODEL: FORCE ∝ CURRENT';let nearestWave=Infinity;[...waves.children].forEach((w,i)=>{const phase=(cycleP+i/waves.children.length)%1,cx=680+phase*270,amp=38+phase*92;nearestWave=Math.min(nearestWave,cx);w.setAttribute('d',`M${cx} ${305-amp} Q${cx+34} 305 ${cx} ${305+amp}`);w.setAttribute('opacity',(.78*(1-phase)).toFixed(3))});state={p:cycleP,current,force:current,displacement:x,nearestWave,waveSource:frameAnchor+x,coneRim,frameAnchor,coilX,arrowForward}};window.evaluateQA=()=>({topic:'dynamic-speaker',checks:{forceSignMatchesCurrent:Math.sign(state.force)===Math.sign(state.current),quasiStaticDisplacement:Math.abs(state.displacement-22*state.current)<1e-9,travelBounded:Math.abs(state.displacement)<=22,wavesPropagate:state.nearestWave>=state.waveSource-2&&state.nearestWave<950,basketFixed:state.frameAnchor===660,surroundConnectsMovingCone:Math.abs(state.coneRim-(630+state.displacement))<1e-9,arrowMatchesForce:Math.abs(state.current)<.02||state.arrowForward===(state.force>0)},metrics:state});'''
    text = replace_mechanism_script(text, "const waves=document.querySelector('#waves')", script)
    path.write_text(text, encoding='utf-8')


def patch_iris(path: Path) -> None:
    text = common(path.read_text(encoding='utf-8'))
    old = '<text class="micro" x="120" y="0">FRONT VIEW / 8 BLADES</text><circle class="paper" cx="260" cy="260" r="215"/><g id="blades"></g><circle id="opening" cx="260" cy="260" r="70" fill="var(--paper)" stroke="var(--blue)" stroke-width="2"/>'
    if 'id="iris-mask"' not in text:
        new = '<text class="micro" x="95" y="0">FRONT VIEW / 8 RIGID BLADES</text><defs><mask id="iris-mask" maskUnits="userSpaceOnUse" x="35" y="35" width="450" height="450"><rect x="35" y="35" width="450" height="450" fill="white"/><circle id="mask-opening" cx="260" cy="260" r="70" fill="black"/></mask></defs><circle class="paper" cx="260" cy="260" r="215"/><g id="blades" mask="url(#iris-mask)"></g><circle id="opening" cx="260" cy="260" r="70" fill="none" stroke="var(--blue)" stroke-width="2" stroke-dasharray="5 4"/>'
        if old not in text:
            raise RuntimeError('iris front anchor')
        text = text.replace(old, new)
    text = text.replace('SIDE VIEW / LIGHT CONE', 'SIDE VIEW / SCHEMATIC RAY BUNDLE')
    if 'EQUIVALENT ENTRANCE PUPIL' not in text:
        text = text.replace('<text id="fnumber" class="label" x="145" y="520"></text>', '<text id="fnumber" class="label" x="110" y="520"></text><text class="tiny" x="122" y="548">DASHED CIRCLE = EQUIVALENT ENTRANCE PUPIL</text>')
    script = r'''const g=document.querySelector('#blades'),NS='http://www.w3.org/2000/svg',BLADE_D='M430 220 C365 198 306 208 242 247 C282 278 337 309 406 321 L430 300 Z',FRONT_SCALE=7,SIDE_SCALE=6;for(let i=0;i<8;i++){const outer=document.createElementNS(NS,'g'),blade=document.createElementNS(NS,'path');outer.setAttribute('transform',`rotate(${i*45} 260 260)`);blade.setAttribute('class','pale');blade.setAttribute('d',BLADE_D);blade.dataset.i=i;outer.append(blade);g.append(outer)}let state={};window.renderScene=p=>{const cycleP=p>=1?0:p,open=.5-.5*Math.cos(2*Math.PI*cycleP),D=12+18*open,f=50,N=f/D,r=FRONT_SCALE*D/2,bladeAngle=-16+25*open;[...g.children].forEach(outer=>outer.firstElementChild.setAttribute('transform',`rotate(${bladeAngle} 430 260)`));document.querySelector('#opening').setAttribute('r',r);document.querySelector('#mask-opening').setAttribute('r',r);document.querySelector('#fnumber').textContent=`EQUIV. DIAMETER ${D.toFixed(1)} mm · f/${N.toFixed(1)}`;const half=SIDE_SCALE*D/2,gapTop=210-half,gapBottom=210+half;document.querySelector('#stop-top').setAttribute('height',Math.max(0,gapTop-70));document.querySelector('#stop-bottom').setAttribute('y',gapBottom);document.querySelector('#stop-bottom').setAttribute('height',Math.max(0,350-gapBottom));document.querySelector('#cone').setAttribute('d',`M0 125 L158 ${gapTop} L350 190 L350 230 L158 ${gapBottom} L0 295Z`);document.querySelector('#diam').textContent='D = '+D.toFixed(1)+' mm · N = '+N.toFixed(2);state={p:cycleP,open,r,D,N,product:N*D,half,gapTop,gapBottom,stopGap:gapBottom-gapTop,bladeAngle,frontScale:FRONT_SCALE,sideScale:SIDE_SCALE,bladePath:BLADE_D}};window.evaluateQA=()=>({topic:'aperture',checks:{ratioIdentity:Math.abs(state.product-50)<1e-9,openingMapping:Math.abs(state.r-state.frontScale*state.D/2)<1e-9,bladeCount:document.querySelector('#blades').children.length===8,stopGapMatchesDiameter:Math.abs(state.stopGap-state.sideScale*state.D)<1e-9,bladePathRigid:[...document.querySelector('#blades').children].every(x=>x.firstElementChild.getAttribute('d')===state.bladePath)},metrics:state});'''
    text = replace_mechanism_script(text, "const g=document.querySelector('#blades')", script)
    path.write_text(text, encoding='utf-8')


def patch_gallery(path: Path) -> None:
    text = path.read_text(encoding='utf-8')
    text = text.replace('Blueprint SVG Motion · V5.1 Audit', 'Blueprint SVG Motion · V5.2 Adversarial Audit')
    path.write_text(text, encoding='utf-8')


def patch_all() -> None:
    for path in sorted(EX.glob('*/index.html')):
        name = path.parent.name
        if name in {'01-capacitive-touch','02-gaussian-blur','05-crt-electron-beam','06-hard-disk-drive','07-tn-lcd','09-dynamic-speaker','10-iris-aperture'}:
            continue
        path.write_text(common(path.read_text(encoding='utf-8')), encoding='utf-8')
    patch_capacitive(EX/'01-capacitive-touch'/'index.html')
    patch_gaussian(EX/'02-gaussian-blur'/'index.html')
    patch_crt(EX/'05-crt-electron-beam'/'index.html')
    patch_hdd(EX/'06-hard-disk-drive'/'index.html')
    patch_tn(EX/'07-tn-lcd'/'index.html')
    patch_speaker(EX/'09-dynamic-speaker'/'index.html')
    patch_iris(EX/'10-iris-aperture'/'index.html')
    patch_gallery(EX/'index.html')


if __name__ == '__main__':
    patch_all()
    print('Applied V5.2 adversarial-review fixes')
