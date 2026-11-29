// 문장 카드: 이야기·기사·회화의 문장을 통째로 저장하고, 뜻 떠올리기와 빈칸 채우기로 간격 반복 복습해요.
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const P=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/[⟪⟫​]/g,'');
const KEY='kaidan-sent',DAYMS=864e5;
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
let S=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const idOf=jp=>{const s=P(jp);let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 's'+(h>>>0).toString(36)};
const REG=[];
function has(jp){const id=idOf(jp);return S.some(x=>x.id===id)}
function add(o){const id=idOf(o.jp);if(S.some(x=>x.id===id))return false;
  const key=(String(o.jp).match(/⟪(.*?)⟫/)||[])[1]||o.key||null;
  S.unshift({id,jp:String(o.jp).replace(/[⟪⟫]/g,''),key:key?P(key):null,ko:o.ko||'',src:o.src||'',lv:o.lv||A().getLV(),d:Date.now(),u:Date.now(),iv:0,ef:2.5,due:Date.now(),reps:0,lap:0});
  if(S.length>1000)S=S.slice(0,1000);save();window.DAY&&DAY.inc('sentadd');return true}
function btn(o){const k=REG.push(o)-1;return has(o.jp)?`<button class="say sv on" disabled>★ 저장됨</button>`:`<button class="say sv" data-sadd="${k}">☆ 문장 저장</button>`}
const dueList=()=>S.filter(x=>(x.due||0)<=Date.now()).sort((a,b)=>a.due-b.due);
// 빈칸 만들기: 표시된 핵심 단어가 있으면 그것, 없으면 한자가 들어간 말 하나
function segs(jp){const out=[];const re=/((?:[一-龯々〆ヵヶ]+\{[^}]*\})+)/g;let m;while((m=re.exec(jp)))out.push(m[1]);return out}
// 보기 후보: 같은 단계 단어장에서 모양이 비슷한 말(글자 수·한자/가나 구성)을 골라요
const VP={};
function vocabPool(lv,ans){if(!VP[lv]){const V=lv==='N5'?window.VOCAB:(window[lv]||{}).VOCAB;const out=[];(V||[]).forEach(g=>String(g[1]).split('\n').forEach(l=>{const w=(l.split('|')[0]||'').trim();if(w&&!/[～〜・/（(]/.test(w))out.push(w)}));VP[lv]=out}
  const kind=s=>/^[一-龯々]+$/.test(s)?'k':/^[一-龯々]+[ぁ-ん]+$/.test(s)?'kk':/^[ァ-ヶー]+$/.test(s)?'ka':/^[ぁ-ん]+$/.test(s)?'h':'m';
  const k=kind(ans);return VP[lv].filter(w=>kind(w)===k&&Math.abs(w.length-ans.length)<=1&&w!==ans).sort(()=>Math.random()-.5).slice(0,40)}
function sim(w,ans){let s=0;if(w.length===ans.length)s+=2;if(/[一-龯]/.test(w)===/[一-龯]/.test(ans))s+=1;if(w.slice(-1)===ans.slice(-1))s+=1;return s}
function cloze(x){const jp=x.jp;let target=null;
  if(x.key){const pat=new RegExp([...x.key].map(ch=>ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:\\{[^}]*\\})?').join(''));const m=jp.match(pat);if(m)target=m[0]}
  if(!target){const c=segs(jp).filter(s=>P(s).length>=2);if(c.length)target=c[Math.floor(Math.random()*c.length)]}
  if(!target)return null;
  const ans=P(target);const pool=vocabPool(x.lv,ans);
  for(const y of S)if(y.id!==x.id){if(y.key&&y.key!==ans)pool.push(y.key);for(const s of segs(y.jp))if(P(s)!==ans&&P(s).length>=2)pool.push(s)}
  const uniq=[...new Set(pool.map(P))].filter(w=>w!==ans&&!x.jp.includes(w)).sort((p,q)=>sim(q,ans)-sim(p,ans)+(Math.random()-.5)*1.5).slice(0,2);
  if(uniq.length<2)return null;
  const o=[P(target),...uniq].sort(()=>Math.random()-.5);
  return{html:R(jp.replace(target,'＿＿＿')),o,a:o.indexOf(P(target)),ans:target}}
function grade(x,q){const now=Date.now();x.reps++;x.last=now;x.u=now;
  if(q===1){x.lap++;x.iv=0;x.ef=Math.max(1.3,x.ef-.2);x.due=now+10*60e3}
  else{x.iv=x.iv<1?(q===4?3:1):x.iv<3?(q===4?6:3):Math.round(x.iv*(q===2?1.2:q===4?x.ef*1.3:x.ef));x.ef=Math.max(1.3,x.ef+(q===4?.15:q===2?-.15:0));x.due=now+x.iv*DAYMS}
  save();window.DAY&&DAY.inc('sent')}
let RV=null;
function listPage(){const app=document.getElementById('app');A().nav('sent');const due=dueList();
  app.innerHTML=`<h1>문장 카드</h1><p class="lead">단어만이 아니라 그 단어가 쓰인 문장을 통째로 외워요. 이야기·기사·회화에서 "☆ 문장 저장"을 누르면 여기 모여요.</p>
<div class="box"><b>오늘 복습 ${due.length}장 · 전체 ${S.length}장</b>문장을 보고 뜻을 떠올리는 카드와, 핵심 단어가 빠진 빈칸 카드가 섞여 나와요. 맞힐수록 다음 복습이 멀어져요.</div>
<div class="row">${due.length?`<button class="btn" data-sstart="1">복습 시작 (${Math.min(due.length,20)}장)</button>`:'<span class="sub">오늘 복습할 문장이 없어요.</span>'}<a class="btn ghost" href="#story">이야기 읽으러 가기</a></div>
${S.length?`<h2>저장한 문장</h2><div class="sclist">${S.map(x=>`<div class="scrow"><div class="jp">${R(x.jp)}</div><div class="sub">${E(x.ko)}</div><div class="sub">${E(x.src)} · ${x.lv} · 다음 복습 ${x.due<=Date.now()?'오늘':Math.ceil((x.due-Date.now())/DAYMS)+'일 뒤'}</div><div class="row"><button class="say" data-ssay="${x.id}">듣기</button><button class="say" data-sdel="${x.id}">삭제</button></div></div>`).join('')}</div>`:''}`}
function revPage(){const app=document.getElementById('app');A().nav('sent');
  if(!RV||RV.k>=RV.ids.length){app.innerHTML=`<h1>문장 카드 복습</h1><div class="box"><b>끝났어요</b>${RV?RV.ids.length:0}장을 복습했어요.</div><div class="row"><a class="btn" href="#sent">문장 카드로</a></div>`;RV=null;return}
  const x=S.find(y=>y.id===RV.ids[RV.k]);if(!x){RV.k++;return revPage()}
  if(RV.c===undefined){RV.c=RV.k%2===1?cloze(x):null;RV.flip=false;RV.ans=null}
  const c=RV.c;const head=`<p class="sub"><a href="#sent">← 문장 카드</a> · ${RV.k+1} / ${RV.ids.length}</p>`;
  if(c){const done=RV.ans!=null;app.innerHTML=head+`<p class="sub">빈칸에 들어갈 말은?</p><div class="scard"><p class="jp sbig">${c.html}</p><p class="sub">${E(x.ko)}</p></div>
<div class="opts">${c.o.map((o,i)=>`<button class="jp${done?(i===c.a?' right':i===RV.ans?' wrong':''):''}" data-scl="${i}"${done?' disabled':''}>${E(o)}</button>`).join('')}</div>
${done?`<div class="box${RV.ans===c.a?'':' tip'}"><b>${RV.ans===c.a?'정답!':'정답은 「'+E(c.o[c.a])+'」'}</b><span class="jp">${R(x.jp)}</span></div><div class="row"><button class="say" data-ssay="${x.id}">듣기</button><button class="btn" data-snext="1">다음</button></div>`:''}`;return}
  app.innerHTML=head+`<p class="sub">문장을 읽고 뜻을 떠올려 보세요.</p><div class="scard"><p class="jp sbig">${R(x.jp)}</p>${RV.flip?`<p class="sko">${E(x.ko)}</p><p class="sub">${E(x.src)}</p>`:''}</div>
<div class="row"><button class="say" data-ssay="${x.id}">듣기</button>${RV.flip?'':'<button class="btn" data-sflip="1">뜻 보기</button>'}</div>
${RV.flip?`<div class="row sgr">${[[1,'다시'],[2,'어려움'],[3,'알맞음'],[4,'쉬움']].map(([q,t])=>`<button class="btn${q===3?'':' ghost'}" data-sgr="${q}">${t}</button>`).join('')}</div>`:''}`}
function hubHtml(){const d=dueList().length;return`<div class="hub"><h3>문장 카드</h3><p class="big">${d}<small>장 복습</small> · ${S.length}<small>장 저장</small></p><p class="sub">이야기·기사·회화에서 저장한 문장을 뜻 떠올리기와 빈칸 채우기로 복습해요.</p><div class="row"><a class="btn${d?'':' ghost'}" href="#sent">문장 카드 열기</a></div></div>`}
window.sentPage=function(){if((location.hash||'').startsWith('#sent/rev')&&RV)revPage();else{RV=null;listPage()}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-sadd],[data-sstart],[data-ssay],[data-sdel],[data-sflip],[data-sgr],[data-scl],[data-snext]');if(!b)return;const d=b.dataset;
  if(d.sadd!=null){const o=REG[+d.sadd];if(o&&add(o)){b.textContent='★ 저장됨';b.classList.add('on');b.disabled=true}return}
  if(d.ssay){const x=S.find(y=>y.id===d.ssay);if(x)A().say(P(x.jp));return}
  if(d.sdel){if(!confirm('이 문장을 지울까요?'))return;S=S.filter(x=>x.id!==d.sdel);save();listPage();return}
  if(d.sstart){RV={ids:dueList().slice(0,20).map(x=>x.id),k:0};if(location.hash==='#sent/rev')revPage();else location.hash='sent/rev';return}
  if(!RV)return;const x=S.find(y=>y.id===RV.ids[RV.k]);
  if(d.sflip){RV.flip=true;revPage();return}
  if(d.sgr&&x){grade(x,+d.sgr);RV.k++;RV.c=undefined;revPage();return}
  if(d.scl!=null&&RV.c&&RV.ans==null&&x){RV.ans=+d.scl;grade(x,RV.ans===RV.c.a?3:1);revPage();return}
  if(d.snext){RV.k++;RV.c=undefined;revPage();window.scrollTo(0,0)}});
window.addEventListener('storage',e=>{if(e.key===KEY)S=load()});
window.SENT={add,has,btn,hubHtml,count:()=>S.length,due:()=>dueList().length,reload:()=>{S=load()}};
if((location.hash||'').startsWith('#sent'))window.sentPage();
}
