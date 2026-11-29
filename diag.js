// 레벨 진단: N5부터 한 단계씩 어휘·문법·독해·청해를 조금씩 풀고, 맞힌 비율로 추천 레벨과 약한 영역, 학습 계획을 보여 줘요.
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const LVO=['N5','N4','N3','N2','N1'];
const SEC={v:'어휘',g:'문법',r:'독해',l:'청해'};
const PASS=.66;
// 단계마다: 어휘 3(한자 읽기 2 + 문맥 1), 문법 3, 독해 1, 청해 2
const PLANS={quick:[['v','kanjiyomi',2],['v','bunmyaku',1],['g','keishiki',3],['r','tanbun',1],['l',['kadai','sokuji'],1],['l',['point','sokuji'],1]],
 precise:[['v','kanjiyomi',2],['v','hyoki',1,'iikae'],['v','bunmyaku',1],['v','iikae',1],['g','keishiki',4],['g','narabe',1],['r','tanbun',2],['r','chubun',1],['l','kadai',2],['l',['point','sokuji'],2],['l','sokuji',1]]};
// 판정이 애매할 때 더 푸는 확인 문제 6개
const EXTRA=[['v','kanjiyomi',1],['v','bunmyaku',1],['g','keishiki',2],['r','tanbun',1],['l',['kadai','point'],1]];
// 정답률의 80% 신뢰 범위(윌슨 구간). 문제 수가 적을수록 범위가 넓어요.
function wilson(c,n,z=1.2816){if(!n)return[0,1];const p=c/n,d=1+z*z/n,m=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[Math.max(0,m-h),Math.min(1,m+h)]}
const sig=q=>{const s=String(q.q||'')+String((q.o||[])[q.a]||'');let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return(h>>>0).toString(36)};
let T=null;
function pick(lv,k,n){const ks=Array.isArray(k)?k:[k];const seen=new Set(A().ui().diagSeen||[]);
  for(const kk of ks){const g=(A().groupsAt(lv,kk)||[]).map(grp=>grp[0]).filter(q=>q&&!T.used.has(sig(q)));if(!g.length)continue;
    // 전에 진단에서 본 문제는 뒤로 미뤄요
    const s=A().shuffle(g).sort((a,b)=>seen.has(sig(a))-seen.has(sig(b))).slice(0,n);s.forEach(q=>T.used.add(sig(q)));return s}return[]}
function build(lv,plan){const qs=[];for(const[s,k,n,fb]of (plan||PLANS[T.mode])){if(s==='l'&&T.nosound)continue;let got=pick(lv,k,n);if(got.length<n&&fb)got=got.concat(pick(lv,fb,n-got.length).filter(q=>!qs.some(x=>x.q===q.q)));got.forEach(q=>qs.push({...q,sec:s,lv}))}const u=new Set();for(let i=qs.length-1;i>=0;i--){const key=String(qs[i].q)+'|'+qs[i].o.join('|');if(u.has(key))qs.splice(i,1);else u.add(key)}return A().shuffle(qs.filter(q=>q.sec!=='r')).concat(qs.filter(q=>q.sec==='r'))}
function start(nosound,mode){T={nosound,mode:mode||'quick',lv:0,qs:[],k:0,ans:null,res:{},ext:{},used:new Set()};T.qs=build(LVO[0]);location.hash='diag/test';if((location.hash||'')==='#diag/test')page()}
function acc(r){return r&&r.n?r.c/r.n:0}
function lvCN(lv){const R=T.res[lv]||{};let c=0,n=0;for(const s in R){c+=R[s].c;n+=R[s].n}return[c,n]}
function lvAcc(lv){const R=T.res[lv]||{};let c=0,n=0;for(const s in R){c+=R[s].c;n+=R[s].n}return n?c/n:0}
function rate(x){return Math.round(x*100)}
function intro(){const app=document.getElementById('app');A().nav('diag');const h=(A().ui().diag||[]);
  app.innerHTML=`<h1>레벨 진단</h1><p class="lead">N5부터 한 단계씩 어휘·문법·독해·청해 문제를 조금씩 풀어요. 한 단계에서 3분의 2 이상 맞히면 다음 단계로 올라가고, 그보다 적으면 거기서 멈춰요. 10~20분 정도 걸려요.</p>
<div class="box"><b>진단 방법</b>두 가지 방식이 있어요. 어느 쪽이든 판정이 애매하면(통과 기준 근처) 그 단계에서 확인 문제 6개를 더 풀어서 정확도를 높여요. 결과로 추천 레벨, 영역별 정답률, 약한 영역에 맞춘 학습 계획을 보여 줘요. 모르는 문제는 찍지 말고 "모르겠어요"를 눌러야 결과가 정확해요.</div>
<div class="dgmodes"><button class="dgmode" data-dgo="precise"><b>정밀 진단</b><span>단계마다 18문제 · 20~35분</span><span class="sub">어휘 5 · 문법 5 · 독해 3 · 청해 5. 영역별 약점까지 믿을 만하게 볼 수 있어요.</span></button>
<button class="dgmode" data-dgo="quick"><b>빠른 진단</b><span>단계마다 9문제 · 10~15분</span><span class="sub">대략적인 레벨만 빨리 알고 싶을 때.</span></button></div>
<label class="dgsnd"><input type="checkbox" id="dgnosnd"> 소리를 낼 수 없어요 (청해 빼고 진단)</label>
${h.length?`<h2>지난 진단</h2><div class="dghist">${h.slice(-5).reverse().map(x=>`<div class="dgrow"><b>${E(x.rec)}</b> <span class="sub">${new Date(x.d).toLocaleDateString('ko-KR')}</span> <span class="sub">${LVO.filter(l=>x.lv&&x.lv[l]!=null).map(l=>`${l} ${x.lv[l]}%`).join(' · ')}</span></div>`).join('')}</div>`:''}
<p class="note">진단은 몇 번이든 다시 할 수 있어요. 한두 달 공부한 뒤 다시 해 보면 달라진 점을 볼 수 있어요.</p>`}
function page(){const app=document.getElementById('app');A().nav('diag');if(!T)return intro();
  const lv=LVO[T.lv];if(T.k>=T.qs.length)return stageEnd();
  const q=T.qs[T.k],done=T.ans!=null,tot=T.qs.length;
  const st={furi:true,answered:done,pick:T.ans,sel:null};
  const html=A().qHtml(q,st).replace(/data-qa="/g,'data-dqa="').replace(/data-qplay="1"/g,'data-dplay="1"').replace(/<button class="btn ghost" data-reveal="1">[^<]*<\/button>/g,'');
  app.innerHTML=`<p class="sub">레벨 진단 · ${lv} 단계 · ${T.k+1} / ${tot} · ${SEC[q.sec]}</p><div class="dgbar"><i style="width:${Math.round(T.k/tot*100)}%"></i></div>
${html}${done?A().fbHtml(q,T.ans===q.a)+`<div class="row"><button class="btn" data-dnext="1">다음</button></div>`:`<div class="row"><button class="btn ghost" data-dunk="1">모르겠어요</button></div>`}`;
  if(q.audio&&!done&&!T.played){T.played=true;setTimeout(()=>A().playSeq(q.audio),300)}}
function record(q,ok){const ui0=A().ui();ui0.diagSeen=[...(ui0.diagSeen||[]),sig(q)].slice(-600);const R=T.res[q.lv]=T.res[q.lv]||{};const r=R[q.sec]=R[q.sec]||{c:0,n:0};r.n++;if(ok)r.c++;
  if(window.SRS){const w={...q,sec:'레벨 진단 · '+SEC[q.sec],tk:null};ok?SRS.okWrong(w):SRS.addWrong(w,'diag')}}
function stageEnd(){const lv=LVO[T.lv],a=lvAcc(lv);const[c,n]=lvCN(lv);const[lo,hi]=wilson(c,n);
  if(!T.ext[lv]&&lo<PASS&&hi>PASS){const more=build(lv,EXTRA);if(more.length){T.ext[lv]=1;T.qs=T.qs.concat(more);
    document.getElementById('app').innerHTML=`<h1>확인 문제</h1><div class="box"><b>${lv} 정답률 ${rate(a)}% (${c}/${n})</b>통과 기준 바로 근처라서 판정이 애매해요. 확인 문제 ${more.length}개를 더 풀고 결정할게요.</div><div class="row"><button class="btn" data-dcont="1">이어서 풀기</button></div>`;return}}
  if(a>=PASS&&T.lv<LVO.length-1&&A().LVD[LVO[T.lv+1]]){T.lv++;T.qs=build(LVO[T.lv]);T.k=0;T.ans=null;T.played=false;
    document.getElementById('app').innerHTML=`<h1>${lv} 단계 통과</h1><div class="box"><b>정답률 ${rate(a)}%</b>다음은 ${LVO[T.lv]} 단계예요. 조금 더 어려워져요.</div><div class="row"><button class="btn" data-dcont="1">${LVO[T.lv]} 단계 시작</button><button class="btn ghost" data-dstop="1">여기서 결과 보기</button></div>`;return}
  result()}
function result(){const app=document.getElementById('app');A().nav('diag');
  const tested=LVO.filter(l=>T.res[l]);const accs=Object.fromEntries(tested.map(l=>[l,lvAcc(l)]));
  let rec=tested.find(l=>accs[l]<PASS)||tested[tested.length-1]||'N5';const allPass=tested.every(l=>accs[l]>=PASS);
  // 다음 단계가 거의 안 되고(35% 미만) 바로 아래 단계도 아슬아슬하게(75% 미만) 통과했다면, 아래 단계를 마무리하는 쪽을 추천
  let finish=null;{const i=tested.indexOf(rec),prev=tested[i-1];if(!allPass&&prev&&accs[rec]<.35&&accs[prev]<.75){finish=rec;rec=prev}}
  const basic=accs.N5!=null&&accs.N5<.4;
  // 약한 영역: 추천 레벨과 그 아래 단계에서 영역별 정답률
  const secAcc={};const near=tested.slice(Math.max(0,tested.indexOf(rec)-1),tested.indexOf(rec)+(finish?2:1));for(const l of near)for(const s in T.res[l]){const r=T.res[l][s];const x=secAcc[s]=secAcc[s]||{c:0,n:0};x.c+=r.c;x.n+=r.n}
  // 영역 판단: 3문제 이상 푼 영역만. 정답률 60% 미만이면 약한 영역
  const weak=Object.keys(SEC).filter(s=>secAcc[s]&&secAcc[s].n>=3&&acc(secAcc[s])<.6).sort((p,q)=>acc(secAcc[p])-acc(secAcc[q]));
  const unsure=Object.keys(SEC).filter(s=>secAcc[s]&&secAcc[s].n>0&&secAcc[s].n<3&&acc(secAcc[s])<.6);
  const O=A().ORDERS[rec]||[];const mod=k=>O.find(m=>A().MODS[m].kind===k);
  const LINK={v:[[`#${mod('vocab')||''}`,`${rec} 단어`],['#types','유형별 연습: 한자 읽기·문맥 규정']],g:[[`#${mod('grammar')||''}`,`${rec} 문법`],['#compare','헷갈리는 문법 비교']],r:[['#story','레벨별 이야기'],['#read','독해 연습']],l:[['#listen','청해 연습'],['#shadow','쉐도잉']]};
  const ui=A().ui();ui.diag=ui.diag||[];ui.diag.push({d:Date.now(),rec,lv:Object.fromEntries(tested.map(l=>[l,rate(accs[l])])),weak});if(ui.diag.length>20)ui.diag=ui.diag.slice(-20);A().saveUi();
  const goal=weak.length>=2?60:30;
  app.innerHTML=`<h1>진단 결과</h1>
<div class="dgres"><div class="dgrec"><span class="sub">추천 레벨</span><b>${rec}</b><span class="sub">${allPass?`${rec}까지 모두 통과했어요. ${rec} 실전 연습과 모의고사로 마무리하세요.`:finish?`${rec}는 아슬아슬하게 통과했고 ${finish}는 아직 어려워요. ${rec}를 확실히 다진 뒤 ${finish}로 넘어가세요.`:basic?'가나와 기초 단어부터 차근차근 시작하는 걸 추천해요.':`${rec} 단계를 공부할 차례예요.`}</span></div></div>
<h2>단계별 정답률</h2><div class="dgtbl">${tested.map(l=>{const[c,n]=lvCN(l),[lo,hi]=wilson(c,n);return`<div class="dgr"><b>${l}</b><div class="dgbar big"><em style="left:${rate(lo)}%;width:${Math.max(1,rate(hi)-rate(lo))}%"></em><i style="width:${rate(accs[l])}%" class="${accs[l]>=PASS?'ok':''}"></i></div><span>${rate(accs[l])}%</span></div><div class="dgsec"><span>${c}/${n}문제${T.ext[l]?' (확인 문제 포함)':''} · 실력 범위 약 ${rate(lo)}~${rate(hi)}%</span>${Object.keys(SEC).filter(s=>T.res[l][s]).map(s=>`<span>${SEC[s]} ${T.res[l][s].c}/${T.res[l][s].n}</span>`).join('')}</div>`}).join('')}</div>
<p class="note">통과 기준은 단계별로 3분의 2 이상 맞히기예요. 회색 띠는 문제 수를 고려한 실력 범위(80% 신뢰 구간)예요. 문제를 많이 풀수록 띠가 좁아져요.${T.mode==='quick'?' 빠른 진단이라 범위가 넓어요. 더 정확히 알고 싶으면 정밀 진단을 해 보세요.':''}${T.nosound?' 이번에는 청해를 빼고 진단했어요.':''}</p>
<h2>약한 영역</h2>${unsure.length?`<p class="note">${unsure.map(s=>SEC[s]).join('·')}은(는) 푼 문제가 적어서 판단을 보류했어요. 정밀 진단을 하면 더 정확해요.</p>`:''}${weak.length?weak.map(s=>`<div class="box tip"><b>${SEC[s]} · 정답률 ${rate(acc(secAcc[s]))}%</b><div class="row">${LINK[s].filter(x=>x[0]!=='#').map(([h,t])=>`<a class="btn ghost" href="${h}">${E(t)}</a>`).join('')}</div></div>`).join(''):'<p class="sub">눈에 띄게 약한 영역은 없어요. 고르게 공부하면 돼요.</p>'}
<h2>추천 학습 계획</h2><div class="box"><b>하루 ${goal}분 · ${rec}</b>
<p>1. 복습 카드부터 (매일 5~10분): 새 단어·한자는 하루 ${goal>=60?15:10}장씩 늘려요.</p>
<p>2. ${weak[0]?SEC[weak[0]]+' 집중':'유형별 연습'} (10~20분): 위의 약한 영역 버튼부터 해요.</p>
<p>3. ${weak.includes('l')?'청해·쉐도잉 (10분): 짧은 대화를 듣고 따라 말하기':weak.includes('r')?'읽기 (10분): 레벨별 이야기나 기사 한 편':'듣기와 읽기 번갈아 (10분): 하루는 청해, 하루는 이야기 한 편'}.</p>
${goal>=60?'<p>4. 주 1회 모의고사로 실력 확인.</p>':''}</div>
<div class="row">${rec!==A().getLV()?`<button class="btn" data-dset="${rec}" data-dgoal="${goal}">${rec}로 공부 시작 (하루 ${goal}분)</button>`:`<button class="btn" data-dset="${rec}" data-dgoal="${goal}">이 계획으로 시작 (하루 ${goal}분)</button>`}<a class="btn ghost" href="#diag">처음으로</a></div>
<p class="note">틀린 문제는 오답노트에 "레벨 진단"으로 들어갔어요.</p>`;T=null}
window.diagPage=function(){const h=location.hash||'';if(h.startsWith('#diag/test')&&T)page();else{T=null;intro()}};
document.addEventListener('click',ev=>{if(!(location.hash||'').startsWith('#diag'))return;const b=ev.target.closest('[data-dgo],[data-dqa],[data-dunk],[data-dnext],[data-dplay],[data-dcont],[data-dstop],[data-dset]');if(!b)return;const d=b.dataset;
  if(d.dgo!=null){const c=document.getElementById('dgnosnd');start(!!(c&&c.checked),d.dgo);return}
  if(d.dset){const ui=A().ui();ui.goal=+d.dgoal||ui.goal;A().saveUi();A().setLevel(d.dset);return}
  if(!T)return;const q=T.qs[T.k];
  if(d.dplay&&q&&q.audio){A().playSeq(q.audio);return}
  if((d.dqa!=null||d.dunk)&&T.ans==null&&q){T.ans=d.dunk?-1:+d.dqa;record(q,T.ans===q.a);page();return}
  if(d.dnext){T.k++;T.ans=null;T.played=false;page();window.scrollTo(0,0);return}
  if(d.dcont){page();return}
  if(d.dstop){result();return}});
if((location.hash||'').startsWith('#diag'))window.diagPage();
}
