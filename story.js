// 레벨별 이야기: 짧은 이야기·일기·생활 대화. 후리가나·번역 전환, 단어 뜻, 문장 저장, 내용 확인 문제.
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const P=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/[⟪⟫​]/g,'');
const KIND={story:'이야기',diary:'일기',talk:'생활 대화'};const LVO=['N5','N4','N3','N2'];
const KEY='kaidan-story';
const st=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};
let U=st();U.done=U.done||{};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(U))}catch(e){}};
let cur=null,furi=true,openAll=false,ans={};
const all=()=>window.STORIES||[];
function lvNow(){const l=U.lv||A().getLV();return LVO.includes(l)?l:'N5'}
function list(){const app=document.getElementById('app');A().nav('story');const lv=lvNow();const L=all().filter(a=>a.lv===lv);
  app.innerHTML=`<h1>레벨별 이야기</h1><p class="lead">기사보다 쉬운 짧은 이야기·일기·생활 대화예요. 밑줄 친 단어를 누르면 뜻이 나오고, 마음에 드는 문장은 "☆ 문장 저장"으로 문장 카드에 모아 복습할 수 있어요.</p>
<div class="chips">${LVO.map(l=>`<button class="chip${l===lv?' on':''}" data-stlv="${l}">${l}</button>`).join('')}</div>
<div class="row"><a class="btn ghost" href="#sent">문장 카드 (${window.SENT?SENT.count():0})</a></div>
<div class="nlist">${L.map(a=>`<button class="nitem" data-stopen="${a.id}"><span class="ncat">${KIND[a.kind]}</span><span class="jp nti">${E(P(a.t))}</span><span class="nko">${E(a.tk)}${U.done[a.id]!=null?` · ✓ 읽음 (${U.done[a.id]}/${a.qs.length})`:''}</span></button>`).join('')}</div>
<p class="note">이야기는 앞으로 조금씩 늘어나요. 다 읽었다면 <a href="#news">기사 읽기</a>로 넘어가 보세요.</p>`}
function sent(a,s,k){const body=R(s.jp).replace(/⟪(.*?)⟫/g,(m,inner)=>{const w=P(inner.replace(/<rt>.*?<\/rt>/g,'').replace(/<[^>]+>/g,''));return`<button class="nw" data-stw="${E(w)}">${inner}</button>`});
  return`<div class="ns${a.kind==='talk'?' talk':''}">${s.who?`<span class="who">${E(s.who)}</span>`:''}<p class="jp${furi?'':' nofuri'}">${body}</p><div class="nsb"><button class="say" data-stsay="${k}">듣기</button><button class="say" data-stt="${k}">해석</button>${window.SENT?SENT.btn({jp:s.jp,ko:s.ko,src:'이야기: '+P(a.t),lv:a.lv}):''}</div>
<div class="nst" id="stt${k}"${openAll?'':' hidden'}><p>${E(s.ko)}</p>${(s.g||[]).map(g=>`<p class="ng"><b class="jp">${E(g[0])}</b> ${E(g[1])}</p>`).join('')}</div></div>`}
function view(id){const a=all().find(x=>x.id===id);if(!a)return list();cur=a;ans={};const app=document.getElementById('app');A().nav('story');
  if(window.DAY&&!DAY.get('sv_'+id)){DAY.inc('sv_'+id);DAY.inc('read')}
  const L=all().filter(x=>x.lv===a.lv);const nx=L[(L.indexOf(a)+1)%L.length];
  app.innerHTML=`<p class="sub"><a href="#story">← 이야기 목록</a> · ${a.lv} · ${KIND[a.kind]}</p><h1 class="jp${furi?'':' nofuri'}" style="line-height:1.7">${R(a.t)}</h1><p class="lead">${E(a.tk)}</p>
<div class="row" style="margin:0 0 12px"><button class="btn ghost" data-stfuri="1">${furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost" data-stall="1">${openAll?'해석 모두 닫기':'해석 모두 보기'}</button><button class="btn ghost" data-stplay="1">전체 듣기</button></div>${window.rateHtml?rateHtml():''}
<article class="passage nart">${a.sents.map((s,k)=>sent(a,s,k)).join('')}</article>
<h2>단어</h2><div class="nwl">${Object.entries(a.words).map(([w,[r,m]])=>`<button class="nwi" data-stw="${E(w)}"><span class="jp">${E(w)}</span><span class="sub">${E(r)}</span><span>${E(m)}</span></button>`).join('')}</div>
<h2>내용 확인</h2>${a.qs.map((q,k)=>`<div class="qblock"><p class="qq jp${furi?'':' nofuri'}">문제 ${k+1}. ${R(q.q)}</p><div class="opts one">${q.o.map((o,j)=>({o,j})).sort(()=>Math.random()-.5).map(({o,j})=>`<button class="jp" data-stq="${k}" data-stj="${j}">${R(o)}</button>`).join('')}</div><div id="stfb${k}"></div></div>`).join('')}
<div class="row" style="margin-top:12px">${nx&&nx!==a?`<button class="btn" data-stopen="${nx.id}">다음 이야기</button>`:''}<a class="btn ghost" href="#story">목록</a></div>
<div class="npop" id="stpop" hidden></div>`;window.scrollTo(0,0)}
function pop(w){const a=cur,p=document.getElementById('stpop');if(!a||!p)return;const v=a.words[w];if(!v){p.hidden=true;return}
  const sx=a.sents.find(x=>P(x.jp).includes(w));if(window.MY)MY.lastPop={w,r:v[0],m:v[1],ex:sx?P(sx.jp):'',exko:sx?sx.ko:'',src:'이야기: '+P(a.t)};
  p.innerHTML=`<div class="npc"><div><span class="jp" style="font-size:24px">${E(w)}</span> <span class="sub">${E(v[0])}</span>${window.PITCH?' '+PITCH.word(w,v[0].replace(/\s*\(.*$/,'')):''}</div><div style="margin:4px 0 8px">${E(v[1])}</div><div class="row">${window.MY?MY.btn(w):''}<button class="btn ghost" data-stsayw="${E(v[0])}">발음 듣기</button><button class="btn ghost" data-stclose="1">닫기</button></div></div>`;p.hidden=false}
window.storyPage=function(){const h=(location.hash||'').split('/');if(h[1])view(h[1]);else{cur=null;list()}};
document.addEventListener('click',e=>{if(!(location.hash||'').startsWith('#story'))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.stlv){U.lv=d.stlv;save();list();return}
  if(d.stopen){location.hash='story/'+d.stopen;return}
  if(!cur)return;
  if(d.stfuri){furi=!furi;view(cur.id);return}
  if(d.stall){openAll=!openAll;view(cur.id);return}
  if(d.stplay){window.playSeq&&playSeq(cur.sents.map(s=>['N',P(s.jp)]));return}
  if(d.stsay!=null){window.playSeq&&playSeq([['N',P(cur.sents[+d.stsay].jp)]]);return}
  if(d.stt!=null){const x=document.getElementById('stt'+d.stt);if(x)x.hidden=!x.hidden;return}
  if(d.stw){pop(d.stw);return}
  if(d.stsayw){A().say(d.stsayw);return}
  if(d.stclose){const p=document.getElementById('stpop');if(p)p.hidden=true;return}
  if(d.stq!=null){const k=+d.stq,j=+d.stj;if(ans[k]!=null)return;ans[k]=j;const q=cur.qs[k],ok=j===(q.a||0);
    t.parentElement.querySelectorAll('button').forEach(b=>{b.disabled=true;const bj=+b.dataset.stj;if(bj===(q.a||0))b.classList.add('right');else if(bj===j)b.classList.add('wrong')});
    document.getElementById('stfb'+k).innerHTML=`<div class="box${ok?'':' tip'}"><b>${ok?'정답!':'정답은 「'+R(q.o[q.a||0])+'」'}</b>${E(q.why)}</div>`;
    if(window.SRS){const wq={q:q.q,o:q.o,a:q.a||0,why:q.why,sec:'이야기',tk:null,lv:cur.lv,passage:cur.sents.map(s=>s.jp.replace(/[⟪⟫]/g,'')).join('')};ok?SRS.okWrong(wq):SRS.addWrong(wq,'story')}
    if(Object.keys(ans).length===cur.qs.length){U.done[cur.id]=cur.qs.filter((q,i)=>ans[i]===(q.a||0)).length;save()}
    return}});
if((location.hash||'').startsWith('#story'))window.storyPage();
}
