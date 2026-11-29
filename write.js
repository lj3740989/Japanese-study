// 글자 쓰기 연습: 획순 애니메이션 + 따라 쓰기 + 획 순서·방향 확인
// 획순 데이터: KanjiVG (Ulrich Apel, CC BY-SA 3.0) — data/strokes/*.js 를 필요할 때만 불러와요.
(function(){
const SG=['kana','n5','n4','n3','n2'];const loaded={};
function loadGroup(g){if(loaded[g])return loaded[g];return loaded[g]=new Promise((ok,ng)=>{const s=document.createElement('script');s.src='data/strokes/'+g+'.js';s.onload=ok;s.onerror=()=>{loaded[g]=null;ng()};document.head.appendChild(s)})}
async function ensure(chars,hint){window.STROKES=window.STROKES||{};const order=hint?[hint,...SG.filter(g=>g!==hint)]:SG;
for(const g of order){if(chars.every(c=>STROKES[c]))break;try{await loadGroup(g)}catch(e){}}return chars.filter(c=>STROKES[c])}
const NS='http://www.w3.org/2000/svg';
let W=null;
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function close(){if(!W)return;W.timer&&clearTimeout(W.timer);W.root.remove();document.body.style.overflow='';W=null}
function build(){
const root=document.createElement('div');root.className='wr-bg';root.innerHTML=`<div class="wr" role="dialog" aria-modal="true" aria-label="쓰기 연습">
<div class="wr-top"><b>쓰기 연습</b><button class="wr-x" aria-label="닫기">✕</button></div>
<div class="wr-tabs"></div>
<div class="wr-box"><svg class="wr-svg" viewBox="0 0 109 109"></svg><canvas class="wr-cv"></canvas></div>
<div class="wr-msg" aria-live="polite"></div>
<div class="wr-row"><button class="btn" data-w="play">획순 보기</button><button class="btn ghost" data-w="step">한 획씩</button><button class="btn ghost" data-w="guide">밑그림 끄기</button></div>
<div class="wr-row"><button class="btn ghost" data-w="clear">지우기</button><button class="btn" data-w="check">확인</button></div>
<p class="wr-note">밑그림을 따라 획순대로 써 보세요. "확인"을 누르면 획 수와 쓰는 순서·방향이 맞는지 알려 줘요. 익숙해지면 밑그림을 끄고 써 보세요.</p>
<p class="wr-cr">획순 데이터: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> (CC BY-SA 3.0)</p></div>`;
document.body.appendChild(root);document.body.style.overflow='hidden';
root.addEventListener('click',e=>{if(e.target===root)close()});
root.querySelector('.wr-x').onclick=close;
root.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
return root}
function geom(d){const p=el('path',{d});const svg=el('svg',{});svg.style.cssText='position:absolute;width:0;height:0';document.body.appendChild(svg);svg.appendChild(p);const L=p.getTotalLength(),a=p.getPointAtLength(0),b=p.getPointAtLength(L);const sm=[];for(let i=0;i<SNP;i++){const q=p.getPointAtLength(L*i/(SNP-1));sm.push({x:q.x,y:q.y})}svg.remove();return{L,a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},sm}}
// 획 모양 비교: 같은 간격으로 SNP개 점을 뽑아 평균 거리를 재요
const SNP=16;
function resample(s){const d=[0];for(let i=1;i<s.length;i++)d.push(d[i-1]+Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y));const T=d[d.length-1]||1,out=[];let j=0;for(let i=0;i<SNP;i++){const t=T*i/(SNP-1);while(j<s.length-2&&d[j+1]<t)j++;const seg=(d[j+1]-d[j])||1,f=Math.min(1,Math.max(0,(t-d[j])/seg)),A=s[j],B=s[Math.min(j+1,s.length-1)];out.push({x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f})}return out}
function show(i){
W.i=i;W.user=[];W.cur=null;W.stepN=0;W.timer&&clearTimeout(W.timer);
const c=W.chars[i];const ps=STROKES[c];W.geo=ps.map(geom);
W.root.querySelectorAll('.wr-tabs button').forEach((b,k)=>b.classList.toggle('on',k===i));
const svg=W.svg;svg.innerHTML='';
const gd=el('g',{class:'wr-grid'},svg);el('rect',{x:1,y:1,width:107,height:107},gd);el('line',{x1:54.5,y1:1,x2:54.5,y2:108},gd);el('line',{x1:1,y1:54.5,x2:108,y2:54.5},gd);
W.guide=el('g',{class:'wr-guide'},svg);ps.forEach(d=>el('path',{d},W.guide));
W.anim=el('g',{class:'wr-anim'},svg);W.nums=el('g',{class:'wr-num'},svg);
W.guide.style.display=W.showGuide?'':'none';
msg(`${c} · ${ps.length}획`);clearCv()}
function msg(t,cls){const m=W.root.querySelector('.wr-msg');m.textContent=t;m.className='wr-msg'+(cls?' '+cls:'')}
function drawStroke(k,animate,done){const d=STROKES[W.chars[W.i]][k],g=W.geo[k];
const p=el('path',{d},W.anim);if(animate){p.style.strokeDasharray=g.L;p.style.strokeDashoffset=g.L;p.getBoundingClientRect();p.style.transition=`stroke-dashoffset ${Math.max(.35,g.L/90)}s linear`;p.style.strokeDashoffset=0}
const t=el('text',{x:Math.max(4,g.a.x-6),y:Math.max(9,g.a.y-2)},W.nums);t.textContent=k+1;
if(done)W.timer=setTimeout(done,animate?Math.max(350,g.L/90*1000)+120:0)}
function play(){W.timer&&clearTimeout(W.timer);W.anim.innerHTML='';W.nums.innerHTML='';W.stepN=0;const n=STROKES[W.chars[W.i]].length;let k=0;const next=()=>{if(!W||k>=n)return;drawStroke(k++,true,next)};next()}
function step(){const n=STROKES[W.chars[W.i]].length;if(W.stepN>=n){W.anim.innerHTML='';W.nums.innerHTML='';W.stepN=0}drawStroke(W.stepN++,true);msg(`${W.stepN} / ${n}획`)}
// 따라 쓰기
function sizeCv(){const cv=W.cv,r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cv.width=r.width*dpr;cv.height=r.height*dpr;W.scale=r.width/109;W.ink=getComputedStyle(W.root.querySelector('.wr-msg')).color;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);redraw()}
function clearCv(){W.user=[];W.cur=null;redraw()}
function redraw(){const cv=W.cv,x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.lineCap='round';x.lineJoin='round';x.lineWidth=Math.max(5,W.scale*4.2);x.strokeStyle=W.ink||'#222';
for(const s of [...W.user,...(W.cur?[W.cur]:[])]){x.beginPath();s.forEach((p,i)=>i?x.lineTo(p.x*W.scale,p.y*W.scale):x.moveTo(p.x*W.scale,p.y*W.scale));x.stroke()}}
function pt(e){const r=W.cv.getBoundingClientRect();return{x:(e.clientX-r.left)/W.scale,y:(e.clientY-r.top)/W.scale}}
function bindCv(){const cv=W.cv;
cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);W.cur=[pt(e)];redraw()});
cv.addEventListener('pointermove',e=>{if(!W.cur)return;W.cur.push(pt(e));redraw()});
const up=()=>{if(!W.cur)return;if(W.cur.length>1||W.user.length===0)W.user.push(W.cur);W.cur=null;redraw()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
function check(){const ref=W.geo,u=W.user.filter(s=>s.length>1||true);const n=ref.length;
if(!u.length){msg('먼저 칸 안에 글자를 써 보세요.','bad');return}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let ok=0;const bad=[],shape=[];
for(let k=0;k<n;k++){const s=u[k];if(!s){bad.push(k+1);continue}const a=s[0],b=s[s.length-1];const r=ref[k];
const tol=Math.max(16,Math.min(28,r.L*.35));const far=dist(r.a,r.b)>12;const dirOk=!far||(dist(a,r.a)+dist(b,r.b)<dist(a,r.b)+dist(b,r.a));const us=resample(s.length>1?s:[s[0],s[0]]);const md=us.reduce((x,p,i)=>x+dist(p,r.sm[i]),0)/SNP;const shapeOk=md<=Math.max(11,Math.min(17,r.L*.3));
if(dist(a,r.a)<=tol&&dist(b,r.b)<=tol+6&&dirOk){if(shapeOk)ok++;else{bad.push(k+1);shape.push(k+1)}}else bad.push(k+1)}
W.anim.innerHTML='';W.nums.innerHTML='';
if(u.length!==n){msg(`획 수가 달라요: 쓴 획 ${u.length} / 정답 ${n}획. 획순 보기로 확인하고 다시 써 보세요.`,'bad');return}
if(ok===n){msg(`잘 썼어요! ${n}획 모두 순서·방향·모양이 맞아요.`,'good');return}
const ord=bad.filter(k=>!shape.includes(k));msg(`${ok}/${n}획 맞음. `+(ord.length?`${ord.join(', ')}번째 획의 순서나 방향을 확인해 보세요. `:'')+(shape.length?`${shape.join(', ')}번째 획은 시작과 끝은 맞지만 모양(꺾임·휘어짐)이 달라요.`:''),'bad');
bad.forEach(k=>drawStroke(k-1,false))}
window.openWrite=async function(text,hint){
const chars=[...text].filter(c=>/[぀-ヿ一-鿿々]/.test(c)&&!/[ー]/.test(c));
if(!chars.length)return;close();
const root=build();W={root,chars:[],i:0,showGuide:true,svg:root.querySelector('.wr-svg'),cv:root.querySelector('.wr-cv'),user:[]};
msg('획순 데이터를 불러오는 중…');
const have=await ensure(chars,hint);if(!W||W.root!==root)return;
if(!have.length){msg('이 글자의 획순 데이터가 없어요.','bad');return}
W.chars=have;const tabs=root.querySelector('.wr-tabs');
tabs.innerHTML=have.length>1?have.map((c,i)=>`<button class="chip jp" data-wi="${i}">${c}</button>`).join(''):'';
tabs.onclick=e=>{const b=e.target.closest('[data-wi]');if(b)show(+b.dataset.wi)};
root.querySelector('.wr').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w;
if(a==='play')play();else if(a==='step')step();else if(a==='clear'){clearCv();W.anim.innerHTML='';W.nums.innerHTML='';msg(`${W.chars[W.i]} · ${STROKES[W.chars[W.i]].length}획`)}
else if(a==='check')check();else if(a==='guide'){W.showGuide=!W.showGuide;W.guide.style.display=W.showGuide?'':'none';b.textContent=W.showGuide?'밑그림 끄기':'밑그림 켜기'}});
bindCv();show(0);sizeCv();addEventListener('resize',()=>W&&sizeCv());root.querySelector('.wr-x').focus();play()};
})();
