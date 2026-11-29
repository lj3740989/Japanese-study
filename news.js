// 기사 읽기: 기사 형식으로 새로 쓴 글 + 단어 뜻 + 문장 해석·문법 설명 + 확인 문제
(function(){
const NL=['N4','N3','N2'];
const st=()=>{try{const u=JSON.parse(localStorage.getItem('jp_news')||'{}');return u}catch(e){return{}}};
const save=u=>{try{localStorage.setItem('jp_news',JSON.stringify(u))}catch(e){}};
let U=st();U.lv=U.lv||null;U.done=U.done||{};
let cur=null,openAll=false,furi=true,ans={};
const BYID={};(window.NEWS||[]).forEach(a=>{a.base=1;BYID[a.id]=a});
window.NEWS_DAY=(d,arr)=>{arr.forEach(a=>{a.date=d;BYID[a.id]=a})};
const MAN=()=>window.NEWS_MANIFEST||[];
const dayOf=id=>{for(const m of MAN())if(m.a.some(x=>x.id===id))return m.d;return null};
function loadDay(d){return new Promise((ok,ng)=>{const s=document.createElement('script');s.src='data/news/'+d+'.js';s.onload=ok;s.onerror=ng;document.head.appendChild(s)})}
const order=lv=>[...MAN().flatMap(m=>m.a.filter(x=>x.lv===lv).map(x=>x.id)),...(window.NEWS||[]).filter(a=>a.lv===lv).map(a=>a.id)];
const DAYN=['일','월','화','수','목','금','토'];
const dlabel=d=>{const t=new Date(d+'T00:00:00');return `${t.getMonth()+1}월 ${t.getDate()}일 (${DAYN[t.getDay()]})`};
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=s=>window.ruby?window.ruby(s):E(s);
const plain=s=>String(s).replace(/\{[^}]*\}/g,'').replace(/[⟪⟫​]/g,'');
const key=s=>plain(s);
function sentHtml(a,s,k){
const body=R(s.jp).replace(/⟪(.*?)⟫/g,(m,inner)=>{const w=key(inner.replace(/<rt>.*?<\/rt>/g,'').replace(/<[^>]+>/g,''));return `<button class="nw" data-nw="${E(w)}">${inner}</button>`});
return `<div class="ns"><p class="jp${furi?'':' nofuri'}">${body}</p><div class="nsb"><button class="say" data-nsay="${k}">듣기</button><button class="say" data-nt="${k}">해석</button>${window.SENT?SENT.btn({jp:s.jp,ko:s.ko,src:'기사: '+plain(a.t),lv:a.lv}):''}</div>
<div class="nst" id="nst${k}"${openAll?'':' hidden'}><p>${E(s.ko)}</p>${(s.g||[]).map(g=>`<p class="ng"><b class="jp">${E(g[0])}</b> ${E(g[1])}</p>`).join('')}</div></div>`}
function list(){
const cl=window.getLV?getLV():'N4';const lv=U.pick||(NL.includes(cl)?cl:'N4');
const arts=NEWS.filter(a=>a.lv===lv);const days=MAN().map(m=>({d:m.d,a:m.a.filter(x=>x.lv===lv),l:(m.l||[]).filter(x=>x.lv===lv)})).filter(m=>m.a.length||m.l.length);
const litem=x=>`<a class="nitem nlink" href="${E(x.url)}" target="_blank" rel="noopener"><span class="ncat">실제 기사 · ${E(x.src)}</span><span class="jp nti">${E(x.t)}</span><span class="nko">${E(x.ko)}${x.tip?' · '+E(x.tip):''} ↗</span></a>`;
const item=a=>`<button class="nitem" data-nopen="${a.id}"><span class="ncat">${E(a.cat)}</span><span class="jp nti">${plain(a.t)}</span><span class="nko">${E(a.tk)}${U.done[a.id]?' · ✓ 읽음':''}</span></button>`;
app.innerHTML=`<h1>기사 읽기</h1><p class="lead">뉴스 형식으로 새로 쓴 글이에요. 밑줄 친 단어를 누르면 뜻이 나오고, 문장마다 "해석"을 누르면 번역과 문법 설명을 볼 수 있어요. 다 읽고 나면 실제 일본 뉴스 사이트로 이어서 읽어 보세요.</p>
<div class="chips">${NL.map(l=>`<button class="chip${l===lv?' on':''}" data-nlv="${l}">${l}${l==='N4'?' (N5 학습자도)':''}</button>`).join('')}</div>
${days.length?days.slice(0,U.more?60:7).map((m,i)=>`<h2>${i===0?'최신 기사 · ':''}${dlabel(m.d)}</h2><div class="nlist">${m.a.map(item).join('')}${m.l.length?`<p class="sub" style="margin:6px 0 0">오늘의 실제 기사 추천 (새 탭에서 열려요. 모르는 단어는 <a href="#reader">붙여넣기 읽기 도우미</a>로)</p>`+m.l.map(litem).join(''):''}</div>`).join('')+(days.length>7&&!U.more?'<p><button class="btn ghost" data-nmore="1">지난 기사 더 보기</button></p>':''):''}
<h2>기본 기사</h2><div class="nlist">${arts.map(item).join('')}</div>
<div class="box" style="margin-top:16px"><b>실제 뉴스로 읽기</b>여기서 연습한 뒤에는 <a href="https://www3.nhk.or.jp/news/easy/" target="_blank" rel="noopener">NHK NEWS WEB EASY</a>(후리가나가 달린 쉬운 뉴스)를 매일 한 편씩 읽어 보세요. 모르는 단어는 <a href="#reader">붙여넣기 읽기 도우미</a>로 확인할 수 있어요.</div>`}
function view(id){if(window.DAY&&!DAY.get('nv_'+id)){DAY.inc('nv_'+id);DAY.inc('news')}
let a=BYID[id];if(!a){const d=dayOf(id);if(!d){cur=null;return list()}app.innerHTML='<p class="lead">기사를 불러오는 중…</p>';loadDay(d).then(()=>{if(BYID[id])view(id);else list()}).catch(()=>{app.innerHTML='<p class="lead">기사를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>'});return}
cur=a;ans={};
app.innerHTML=`<p><button class="btn ghost" data-nback="1">← 기사 목록</button></p>
<div class="sub">${a.lv} · ${E(a.cat)}${a.date?' · '+dlabel(a.date):''}</div><h1 class="jp${furi?'':' nofuri'}" style="line-height:1.7">${R(a.t)}</h1><p class="lead">${E(a.tk)}</p>
<div class="row" style="margin:0 0 12px"><button class="btn ghost" data-nfuri="1">${furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost" data-nall="1">${openAll?'해석 모두 닫기':'해석 모두 보기'}</button><button class="btn ghost" data-nplay="1">전체 듣기</button></div>${window.rateHtml?rateHtml():''}<div class="note" id="snd"></div>
<article class="passage nart">${a.sents.map((s,k)=>sentHtml(a,s,k)).join('')}</article>
<h2>이 기사의 단어</h2><div class="nwl">${Object.entries(a.words).map(([w,[r,m]])=>`<button class="nwi" data-nw="${E(w)}"><span class="jp">${E(w)}</span><span class="sub">${E(r)}</span><span>${E(m)}</span></button>`).join('')}</div>
<h2>내용 확인</h2>${a.qs.map((q,k)=>`<div class="qblock"><p class="qq jp${furi?'':' nofuri'}">문제 ${k+1}. ${R(q.q)}</p><div class="opts one">${q.o.map((o,j)=>({o,j})).sort(()=>Math.random()-.5).map(({o,j})=>`<button class="jp" data-nq="${k}" data-nj="${j}">${R(o)}</button>`).join('')}</div><div id="nfb${k}"></div></div>`).join('')}
<h2>실제 뉴스로 더 읽기</h2><div class="box">${a.links.map(([t,u])=>`<p><a href="${E(u)}" target="_blank" rel="noopener">${E(t)} →</a></p>`).join('')}<p class="sub">위 사이트에서 비슷한 주제의 기사를 찾아 읽어 보세요. 모르는 단어는 <a href="#reader">붙여넣기 읽기 도우미</a>에 붙여 넣으면 뜻을 볼 수 있어요.</p></div>
<div class="row" style="margin-top:12px"><button class="btn" data-nnext="1">다음 기사</button></div>
<div class="npop" id="npop" hidden></div>`;window.scrollTo(0,0)}
function pop(w){const a=cur;const p=document.getElementById('npop');if(!a||!p)return;const v=a.words[w];if(!v){p.hidden=true;return}
const sx=a.sents.find(x=>plain(x.jp).includes(w));if(window.MY)MY.lastPop={w,r:v[0],m:v[1],ex:sx?plain(sx.jp):'',exko:sx?sx.ko:'',src:'기사: '+plain(a.t||a.title||'')};
p.innerHTML=`<div class="npc"><div><span class="jp" style="font-size:24px">${E(w)}</span> <span class="sub">${E(v[0])}</span></div><div style="margin:4px 0 8px">${E(v[1])}</div><div class="row">${window.MY?MY.btn(w):''}<button class="btn ghost" data-nsayw="${E(v[0])}">발음 듣기</button><button class="btn ghost" data-nclose="1">닫기</button></div></div>`;p.hidden=false}
window.newsPage=function(){if(typeof nav==='function')nav('news');const h=(location.hash||'').split('/');if(h[1])view(h[1]);else{cur=null;list()}};
document.addEventListener('click',e=>{
const t=e.target.closest('button');if(!t||!document.querySelector('#app')?.contains(t)&&!t.closest('.npop'))return;const d=t.dataset;
if(d.nlv){U.pick=d.nlv;list();return}
if(d.nopen){location.hash='news/'+d.nopen;return}
if(d.nback){location.hash='news';return}
if(d.nfuri){furi=!furi;view(cur.id);return}
if(d.nall){openAll=!openAll;view(cur.id);return}
if(d.nplay){window.playSeq&&playSeq(cur.sents.map(s=>['N',s.jp.replace(/[⟪⟫]/g,'')]));return}
if(d.nsay!==undefined){window.playSeq&&playSeq([['N',cur.sents[+d.nsay].jp.replace(/[⟪⟫]/g,'')]]);return}
if(d.nt!==undefined){const x=document.getElementById('nst'+d.nt);if(x)x.hidden=!x.hidden;return}
if(d.nw){pop(d.nw);return}
if(d.nsayw){window.playSeq&&playSeq([['N',d.nsayw]]);return}
if(d.nclose){document.getElementById('npop').hidden=true;return}
if(d.nq!==undefined){const k=+d.nq;if(ans[k]!==undefined)return;const j=+d.nj;ans[k]=j;const q=cur.qs[k];if(window.SRS){const wq={passage:cur.sents.map(s=>s.jp.replace(/[⟪⟫]/g,'')).join(''),trans:cur.sents.map(s=>s.ko).join(' '),q:R(q.q),o:q.o,a:q.a,why:q.why||'',sec:'독해',lv:cur.lv};j===q.a?SRS.okWrong(wq):SRS.addWrong(wq,'news')}
t.parentElement.querySelectorAll('button').forEach(b=>{const bj=+b.dataset.nj;if(bj===q.a)b.classList.add('right');else if(b===t)b.classList.add('wrong')});
document.getElementById('nfb'+k).innerHTML=`<div class="box${j===q.a?'':' tip'}"><b>${j===q.a?'정답!':'아쉬워요'}</b>${E(q.why||'')}</div>`;
if(Object.keys(ans).length===cur.qs.length){U.done[cur.id]=1;save(U)}return}
if(d.nnext){const o=order(cur.lv);const i=o.indexOf(cur.id);location.hash='news/'+o[(i+1)%o.length];return}
if(d.nmore){U.more=1;list();return}
});
if((location.hash||'').startsWith('#news'))newsPage();
})();
