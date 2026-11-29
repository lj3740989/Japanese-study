// 헷갈리는 문법 비교 화면
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
let CQ=null;
const LVO=['N5','N4','N3','N2'];
function sets(){const f=A().ui().cmpf||'all';return(window.COMPARE||[]).filter(x=>f==='all'||x.lv===f)}
function startQ(list,label){const qs=A().shuffle(list.flatMap(x=>x.qs.map(q=>{const idx=A().shuffle(q.o.map((_,i)=>i));return{...q,o:idx.map(i=>q.o[i]),a:idx.indexOf(q.a),set:x}})));CQ={qs,i:0,ok:0,label,ans:null};render();window.scrollTo(0,0)}
function render(){const app=document.getElementById('app');A().nav('compare');
if(CQ&&CQ.i<CQ.qs.length){const q=CQ.qs[CQ.i],done=CQ.ans!=null;
app.innerHTML=`<div class="quiz"><div class="score"><span>${E(CQ.label)}</span><span>${CQ.i+1} / ${CQ.qs.length} · 정답 ${CQ.ok}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${CQ.i/CQ.qs.length*100}%"></i></div>
<p class="sub">${E(q.set.t)}</p><p class="qq jp" style="font-size:20px">${R(q.q)}</p>
<div class="opts one">${q.o.map((o,j)=>`<button data-cqa="${j}" class="${done?(j===q.a?'right':j===CQ.ans?'wrong':''):''}"><span class="jp">${R(o)}</span></button>`).join('')}</div>
${done?`<div class="box${CQ.ans===q.a?'':' tip'}"><b>${CQ.ans===q.a?'정답!':'정답은 '+(q.a+1)+'번'}</b>${E(q.why)}<br><span class="sub">핵심: ${E(q.set.sum)}</span></div><div class="row"><button class="btn" data-cqn="1">다음 문제</button></div>`:''}
<div class="row"><button class="btn ghost" data-cqx="1">목록으로</button></div></div>`;return}
if(CQ){const r=CQ;CQ=null;app.innerHTML=`<h1>결과: ${r.ok} / ${r.qs.length}</h1><p class="lead">틀린 문제는 오답노트에 들어갔어요. 설명을 다시 읽고 한 번 더 풀어 보세요.</p><div class="row"><button class="btn" data-cqx="1">목록으로</button><a class="btn ghost" href="#wrong">오답노트</a></div>`;return}
const f=A().ui().cmpf||'all',L=sets();
app.innerHTML=`<h1>헷갈리는 문법 비교</h1><p class="lead">한국어로는 똑같이 번역되는데 일본어로는 구별해서 써야 하는 문형을 묶었어요. 차이점 → 예문 → 자주 하는 실수 → 비교 문제 순서로 보세요.</p>
<div class="chips">${['all',...LVO.filter(l=>(window.COMPARE||[]).some(x=>x.lv===l))].map(l=>`<button class="chip${f===l?' on':''}" data-cmpf="${l}">${l==='all'?'전체':l}</button>`).join('')}</div>
<div class="row"><button class="btn" data-cqall="1">이 목록 문제 섞어서 풀기 (${L.reduce((a,x)=>a+x.qs.length,0)})</button></div>
${L.map((x,k)=>`<details class="g cmp"><summary><span><span class="jp">${E(x.t)}</span> <span class="sub">${x.lv}</span></span><span></span></summary><div class="gb">
<p class="cmps">${E(x.sum)}</p>
${x.items.map(it=>`<div class="cmpi"><h4 class="jp">${E(it.p)}</h4><p>${E(it.use)}</p>${it.ex.map(e=>`<div class="ex"><span class="jp">${R(e[0])}</span><button class="say" data-say="${E(e[0].replace(/\{[^}]*\}/g,''))}">듣기</button><span class="rd"></span><span>${E(e[1])}</span></div>`).join('')}</div>`).join('')}
<div class="box tip"><b>자주 하는 실수</b>${x.mist.map(m=>`<div class="jp-mix">· ${E(m)}</div>`).join('')}</div>
<div class="row"><button class="btn" data-cqs="${E(x.id)}">비교 문제 ${x.qs.length}개 풀기</button></div></div></details>`).join('')}`}
window.comparePage=()=>{CQ=null;render()};
document.getElementById('app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!A())return;
if(d.cmpf){A().ui().cmpf=d.cmpf;A().saveUi();render();return}
if(d.cqall){startQ(sets(),'문법 비교 섞어 풀기');return}
if(d.cqs){const x=COMPARE.find(s=>s.id===d.cqs);startQ([x],x.t);return}
if(d.cqa!==undefined&&CQ&&CQ.ans==null){const j=+d.cqa,q=CQ.qs[CQ.i];CQ.ans=j;const ok=j===q.a;if(ok)CQ.ok++;
window.DAY&&(DAY.inc('drill'),ok&&DAY.inc('drillok'),DAY.acc(q.set.lv,'문법',ok));
if(window.SRS){const qq={q:R(q.q),o:q.o,a:q.a,why:q.why+' (핵심: '+q.set.sum+')',sec:'문법',tk:null};if(ok)SRS.okWrong(qq);else SRS.addWrong({...qq,lv:q.set.lv},"cmp")}
render();return}
if(d.cqn){CQ.i++;CQ.ans=null;render();window.scrollTo(0,0);return}
if(d.cqx){CQ=null;render();return}
});
if(location.hash==='#compare')window.dispatchEvent(new HashChangeEvent('hashchange'));
}
