// 레벨 진단: N5부터 한 단계씩 어휘·문법·독해·청해를 조금씩 풀고, 맞힌 비율로 추천 레벨과 약한 영역, 학습 계획을 보여 줘요.
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const LVO=['N5','N4','N3','N2'];
const SEC={v:'어휘',g:'문법',r:'독해',l:'청해'};
const PASS=.66;
// 단계마다: 어휘 3(한자 읽기 2 + 문맥 1), 문법 3, 독해 1, 청해 2
const PLAN=[['v','kanjiyomi',2],['v','bunmyaku',1],['g','keishiki',3],['r','tanbun',1],['l',['kadai','sokuji'],1],['l',['point','sokuji'],1]];
let T=null;
function pick(lv,k,n){const ks=Array.isArray(k)?k:[k];for(const kk of ks){const g=A().groupsAt(lv,kk);if(g&&g.length){return A().shuffle(g).slice(0,n).map(grp=>grp[0])}}return[]}
function build(lv){const qs=[];for(const[s,k,n]of PLAN){if(s==='l'&&T.nosound)continue;pick(lv,k,n).forEach(q=>qs.push({...q,sec:s,lv}))}return A().shuffle(qs.filter(q=>q.sec!=='r')).concat(qs.filter(q=>q.sec==='r'))}
function start(nosound){T={nosound,lv:0,qs:[],k:0,ans:null,res:{}};T.qs=build(LVO[0]);location.hash='diag/test';if((location.hash||'')==='#diag/test')page()}
function acc(r){return r&&r.n?r.c/r.n:0}
function lvAcc(lv){const R=T.res[lv]||{};let c=0,n=0;for(const s in R){c+=R[s].c;n+=R[s].n}return n?c/n:0}
function rate(x){return Math.round(x*100)}
function intro(){const app=document.getElementById('app');A().nav('diag');const h=(A().ui().diag||[]);
  app.innerHTML=`<h1>레벨 진단</h1><p class="lead">N5부터 한 단계씩 어휘·문법·독해·청해 문제를 조금씩 풀어요. 한 단계에서 3분의 2 이상 맞히면 다음 단계로 올라가고, 그보다 적으면 거기서 멈춰요. 10~20분 정도 걸려요.</p>
<div class="box"><b>진단 방법</b>단계마다 9문제(어휘 3 · 문법 3 · 독해 1 · 청해 2)예요. 결과로 추천 레벨, 영역별 정답률, 약한 영역에 맞춘 학습 계획을 보여 줘요. 모르는 문제는 찍지 말고 "모르겠어요"를 눌러야 결과가 정확해요.</div>
<div class="row"><button class="btn" data-dgo="1">진단 시작 (소리 켜고)</button><button class="btn ghost" data-dgo="0">소리 없이 (청해 빼고)</button></div>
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
function record(q,ok){const R=T.res[q.lv]=T.res[q.lv]||{};const r=R[q.sec]=R[q.sec]||{c:0,n:0};r.n++;if(ok)r.c++;
  if(window.SRS){const w={...q,sec:'레벨 진단 · '+SEC[q.sec],tk:null};ok?SRS.okWrong(w):SRS.addWrong(w,'diag')}}
function stageEnd(){const lv=LVO[T.lv],a=lvAcc(lv);
  if(a>=PASS&&T.lv<LVO.length-1&&A().LVD[LVO[T.lv+1]]){T.lv++;T.qs=build(LVO[T.lv]);T.k=0;T.ans=null;T.played=false;
    document.getElementById('app').innerHTML=`<h1>${lv} 단계 통과</h1><div class="box"><b>정답률 ${rate(a)}%</b>다음은 ${LVO[T.lv]} 단계예요. 조금 더 어려워져요.</div><div class="row"><button class="btn" data-dcont="1">${LVO[T.lv]} 단계 시작</button><button class="btn ghost" data-dstop="1">여기서 결과 보기</button></div>`;return}
  result()}
function result(){const app=document.getElementById('app');A().nav('diag');
  const tested=LVO.filter(l=>T.res[l]);const accs=Object.fromEntries(tested.map(l=>[l,lvAcc(l)]));
  let rec=tested.find(l=>accs[l]<PASS)||tested[tested.length-1]||'N5';const allPass=tested.every(l=>accs[l]>=PASS);
  const basic=accs.N5!=null&&accs.N5<.4;
  // 약한 영역: 추천 레벨과 그 아래 단계에서 영역별 정답률
  const secAcc={};for(const l of tested.slice(0,tested.indexOf(rec)+1))for(const s in T.res[l]){const r=T.res[l][s];const x=secAcc[s]=secAcc[s]||{c:0,n:0};x.c+=r.c;x.n+=r.n}
  const weak=Object.keys(SEC).filter(s=>secAcc[s]&&secAcc[s].n&&acc(secAcc[s])<.6).sort((p,q)=>acc(secAcc[p])-acc(secAcc[q]));
  const O=A().ORDERS[rec]||[];const mod=k=>O.find(m=>A().MODS[m].kind===k);
  const LINK={v:[[`#${mod('vocab')||''}`,`${rec} 단어`],['#types','유형별 연습: 한자 읽기·문맥 규정']],g:[[`#${mod('grammar')||''}`,`${rec} 문법`],['#compare','헷갈리는 문법 비교']],r:[['#story','레벨별 이야기'],['#read','독해 연습']],l:[['#listen','청해 연습'],['#shadow','쉐도잉']]};
  const ui=A().ui();ui.diag=ui.diag||[];ui.diag.push({d:Date.now(),rec,lv:Object.fromEntries(tested.map(l=>[l,rate(accs[l])])),weak});if(ui.diag.length>20)ui.diag=ui.diag.slice(-20);A().saveUi();
  const goal=weak.length>=2?60:30;
  app.innerHTML=`<h1>진단 결과</h1>
<div class="dgres"><div class="dgrec"><span class="sub">추천 레벨</span><b>${rec}</b><span class="sub">${allPass?`${rec}까지 모두 통과했어요. ${rec} 실전 연습과 모의고사로 마무리하세요.`:basic?'가나와 기초 단어부터 차근차근 시작하는 걸 추천해요.':`${rec} 단계를 공부할 차례예요.`}</span></div></div>
<h2>단계별 정답률</h2><div class="dgtbl">${tested.map(l=>`<div class="dgr"><b>${l}</b><div class="dgbar big"><i style="width:${rate(accs[l])}%" class="${accs[l]>=PASS?'ok':''}"></i></div><span>${rate(accs[l])}%</span></div><div class="dgsec">${Object.keys(SEC).filter(s=>T.res[l][s]).map(s=>`<span>${SEC[s]} ${T.res[l][s].c}/${T.res[l][s].n}</span>`).join('')}</div>`).join('')}</div>
<p class="note">통과 기준은 단계별로 3분의 2 이상 맞히기예요. 문제 수가 적어서(단계당 9문제) 대략적인 위치를 알려 주는 진단이에요.${T.nosound?' 이번에는 청해를 빼고 진단했어요.':''}</p>
<h2>약한 영역</h2>${weak.length?weak.map(s=>`<div class="box tip"><b>${SEC[s]} · 정답률 ${rate(acc(secAcc[s]))}%</b><div class="row">${LINK[s].filter(x=>x[0]!=='#').map(([h,t])=>`<a class="btn ghost" href="${h}">${E(t)}</a>`).join('')}</div></div>`).join(''):'<p class="sub">눈에 띄게 약한 영역은 없어요. 고르게 공부하면 돼요.</p>'}
<h2>추천 학습 계획</h2><div class="box"><b>하루 ${goal}분 · ${rec}</b>
<p>1. 복습 카드부터 (매일 5~10분): 새 단어·한자는 하루 ${goal>=60?15:10}장씩 늘려요.</p>
<p>2. ${weak[0]?SEC[weak[0]]+' 집중':'유형별 연습'} (10~20분): 위의 약한 영역 버튼부터 해요.</p>
<p>3. ${weak.includes('l')||!weak.length?'청해·쉐도잉':'읽기'} (10분): ${weak.includes('l')?'짧은 대화를 듣고 따라 말하기':'이야기나 기사 한 편'}.</p>
${goal>=60?'<p>4. 주 1회 모의고사로 실력 확인.</p>':''}</div>
<div class="row">${rec!==A().getLV()?`<button class="btn" data-dset="${rec}" data-dgoal="${goal}">${rec}로 공부 시작 (하루 ${goal}분)</button>`:`<button class="btn" data-dset="${rec}" data-dgoal="${goal}">이 계획으로 시작 (하루 ${goal}분)</button>`}<a class="btn ghost" href="#diag">처음으로</a></div>
<p class="note">틀린 문제는 오답노트에 "레벨 진단"으로 들어갔어요.</p>`;T=null}
window.diagPage=function(){const h=location.hash||'';if(h.startsWith('#diag/test')&&T)page();else{T=null;intro()}};
document.addEventListener('click',ev=>{if(!(location.hash||'').startsWith('#diag'))return;const b=ev.target.closest('[data-dgo],[data-dqa],[data-dunk],[data-dnext],[data-dplay],[data-dcont],[data-dstop],[data-dset]');if(!b)return;const d=b.dataset;
  if(d.dgo!=null){start(d.dgo==='0');return}
  if(d.dset){const ui=A().ui();ui.goal=+d.dgoal||ui.goal;A().saveUi();A().setLevel(d.dset);return}
  if(!T)return;const q=T.qs[T.k];
  if(d.dplay&&q&&q.audio){A().playSeq(q.audio);return}
  if((d.dqa!=null||d.dunk)&&T.ans==null&&q){T.ans=d.dunk?-1:+d.dqa;record(q,T.ans===q.a);page();return}
  if(d.dnext){T.k++;T.ans=null;T.played=false;page();window.scrollTo(0,0);return}
  if(d.dcont){page();return}
  if(d.dstop){result();return}});
if((location.hash||'').startsWith('#diag'))window.diagPage();
}
