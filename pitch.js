// 피치 악센트: 단어의 높낮이 그림, 같은 소리 다른 높이 단어, 높낮이 퀴즈. 자료 출처: UniDic (data/LICENSE-UNIDIC.txt)
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const D=()=>window.PITCHD||{};
const SMALL='ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ';
function morae(k){const m=[];for(const ch of String(k)){if(SMALL.includes(ch)&&m.length)m[m.length-1]+=ch;else m.push(ch)}return m}
function get(jp,rd){const v=D()[jp+'|'+(rd||jp)];if(v==null)return null;return Array.isArray(v)?{n:v[0],alt:v[1]}:{n:v,alt:[]}}
// 각 박의 높낮이. 마지막 원소는 뒤에 붙는 조사(が 등)의 높낮이
function levels(M,n){const h=[];for(let i=0;i<M;i++)h.push(n===0?(i>0):n===1?(i===0):(i>0&&i<n));h.push(n===0);return h}
function typeOf(M,n){return n===0?['平板','평판형','첫 박만 낮고 끝까지 높아요. 뒤에 오는 조사도 높아요.']:n===1?['頭高','두고형','첫 박만 높고 바로 떨어져요.']:n===M?['尾高','미고형','마지막 박까지 높고, 뒤에 오는 조사에서 떨어져요.']:['中高','중고형',`${n}번째 박까지 높고 그다음에 떨어져요.`]}
function svg(kana,n,o={}){const m=morae(kana),M=m.length,h=levels(M,n),W=o.w||22,H=o.h||34,top=7,bot=H-15,showP=o.particle!==false;
  const cnt=showP?M+1:M,w=cnt*W;let s='',pts=[];
  for(let i=0;i<cnt;i++){const x=W/2+i*W,y=h[i]?top:bot-8;pts.push([x,y])}
  s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  pts.forEach(([x,y],i)=>{const isP=i===M;s+=`<circle cx="${x}" cy="${y}" r="3.4" ${isP?'fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.5"':'fill="currentColor"'}/>`});
  if(n>0&&n<=M){const x=W/2+(n-1)*W+W/2;s+=`<line x1="${x}" y1="${top-4}" x2="${x}" y2="${bot-2}" stroke="#d0453a" stroke-width="1.5" stroke-dasharray="2 2"/>`}
  if(!o.nolabel)m.forEach((k,i)=>{s+=`<text x="${W/2+i*W}" y="${H-1}" font-size="13" text-anchor="middle" fill="currentColor">${E(k)}</text>`});
  if(showP&&!o.nolabel)s+=`<text x="${W/2+M*W}" y="${H-1}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".55">が</text>`;
  return`<svg class="pitch" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" role="img" aria-label="악센트 ${n}">${s}</svg>`}
function word(jp,rd,o){const p=get(jp,rd);if(!p)return'';return svg(rd||jp,p.n,o)}
// 같은 읽기, 다른 악센트 (자료에서 자동으로 찾기)
let PAIRS=null;
function pairs(){if(PAIRS)return PAIRS;const by={};for(const k in D()){const[jp,rd]=k.split('|');const v=D()[k];const n=Array.isArray(v)?v[0]:v;(by[rd]=by[rd]||[]).push({jp,rd,n})}
  PAIRS=Object.values(by).filter(g=>g.length>1&&new Set(g.map(x=>x.n)).size>1).map(g=>{const seen=new Set();return g.filter(x=>!seen.has(x.n)&&seen.add(x.n))}).filter(g=>g.length>1);
  const lv=lvMap();PAIRS.sort((a,b)=>score(a,lv)-score(b,lv)||a[0].rd.length-b[0].rd.length);return PAIRS}
function lvMap(){const m={};const ap=A();if(!ap)return m;for(const L of ['N5','N4','N3','N2','N1']){const V=L==='N5'?window.VOCAB:(window[L]||{}).VOCAB;(V||[]).forEach(g=>String(g[1]).split('\n').forEach(l=>{const p=l.split('|');if(p[0]&&!m[p[0]])m[p[0]]=L}))}return m}
const LVN={N5:0,N4:1,N3:2,N2:3,N1:4};
function score(g,lv){return Math.max(...g.map(x=>LVN[lv[x.jp]]??4))}
function lvVocab(L){const V=L==='N5'?window.VOCAB:(window[L]||{}).VOCAB;const out=[];(V||[]).forEach(g=>String(g[1]).split('\n').forEach(l=>{const p=l.split('|');if(p.length>=3){const jp=p[0].trim(),rd=p[1].trim()||jp;const x=get(jp,rd);if(x&&morae(rd).length>=2&&morae(rd).length<=5)out.push({jp,rd,ko:p[2],n:x.n,alt:x.alt})}}));return out}
// ---------- 화면 ----------
let PQ=null,PMORE=false;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function sayW(t){A().say(t)}
function page(){const app=document.getElementById('app');A().nav('pitch');const P=pairs().slice(0,PMORE?80:16);
  const ex=[['さかな',0,'魚','물고기'],['ねこ',1,'猫','고양이'],['たまご',2,'卵','달걀'],['いもうと',4,'妹','여동생']];
  app.innerHTML=`<h1>피치 악센트 <span class="sub">高低アクセント</span></h1>
<p class="lead">일본어(표준어)는 강세 대신 소리의 높고 낮음으로 단어를 구별해요. 단어장 카드와 복습 카드에도 높낮이 그림이 함께 나와요.</p>
<div class="box"><b>세 가지 규칙</b>
<p>1. 첫 박과 둘째 박은 높이가 달라요(첫 박이 낮으면 둘째 박은 높아요).</p><p>2. 한 단어 안에서 한 번 내려가면 다시 올라가지 않아요.</p><p>3. 어디서 내려가는지(악센트 핵, 빨간 점선)가 단어마다 정해져 있어요. 안 내려가는 단어도 있어요.</p></div>
<h2>네 가지 모양</h2><div class="ptypes">${ex.map(([k,n,jp,ko])=>{const t=typeOf(morae(k).length,n);return`<div class="ptype"><div class="pt"><b>${t[1]}</b> <span class="jp sub">${t[0]}</span></div>${svg(k,n,{w:26,h:40})}<div class="jp">${jp} <span class="sub">${ko}</span></div><p class="sub">${t[2]}</p></div>`}).join('')}</div>
<p class="note">○는 단어 뒤에 붙는 조사(が・を 등)예요. 평판형과 미고형은 단어만 보면 같지만, 조사에서 차이가 나요.</p>
<div class="row"><button class="btn" data-pqz="1">높낮이 퀴즈 (${A().getLV()})</button></div>
<h2>같은 소리, 다른 높이</h2><p class="sub">읽기는 같지만 높낮이로 구별되는 단어들이에요. 지금 배우는 단계 단어부터 나와요.</p>
<div class="ppairs">${P.map(g=>`<div class="ppair"><div class="jp sub">${E(g[0].rd)}</div>${g.map(x=>`<button class="pw" data-psay="${E(x.rd)}"><span class="jp">${E(x.jp)}</span>${svg(x.rd,x.n)}<span class="sub">${typeOf(morae(x.rd).length,x.n)[1]}</span></button>`).join('')}</div>`).join('')}</div>
${!PMORE&&pairs().length>16?`<div class="row"><button class="btn ghost" data-pmore="1">더 보기 (${Math.min(80,pairs().length)}개까지)</button></div>`:''}
<div class="box tip"><b>알아 두세요</b>듣기 버튼은 기기의 음성 합성을 써요. 음성 합성의 높낮이는 사전과 다를 수 있으니, 높낮이는 그림을 기준으로 익혀 주세요. 또 실제 말에서는 문장 억양이나 복합어 때문에 높낮이가 바뀌기도 하고, 지역(사투리)마다 달라요. 여기 그림은 도쿄 표준어 기준이에요.</div>
<p class="note">악센트 자료: UniDic(국립국어연구소·UniDic 컨소시엄), BSD 라이선스. <a href="data/LICENSE-UNIDIC.txt" target="_blank" rel="noopener">라이선스 보기</a></p>`}
function makeQ(){const L=A().getLV();let pool=lvVocab(LVN[L]!=null?L:'N5');pool=shuffle(pool).slice(0,10);
  return{qs:pool.map(x=>{const M=morae(x.rd).length;let c=[x.n];const all=[...Array(M+1).keys()].filter(n=>n!==x.n&&!(x.alt||[]).includes(n));c=c.concat(shuffle(all).slice(0,Math.min(2,all.length)));const o=shuffle(c);return{x,o,a:o.indexOf(x.n)}}),k:0,ok:0,ans:null}}
function qpage(){const app=document.getElementById('app');A().nav('pitch');if(!PQ.qs.length){app.innerHTML='<p>이 단계에 퀴즈로 낼 단어가 없어요.</p>';return}
  if(PQ.k>=PQ.qs.length){app.innerHTML=`<h1>높낮이 퀴즈 결과</h1><div class="box"><b>${PQ.ok} / ${PQ.qs.length}</b>${PQ.ok===PQ.qs.length?'모두 맞혔어요.':'틀린 단어는 오답노트에 들어갔어요.'}</div><div class="row"><button class="btn" data-pqz="1">다시 하기</button><a class="btn ghost" href="#pitch">피치 악센트로</a></div>`;return}
  const q=PQ.qs[PQ.k],x=q.x,done=PQ.ans!=null;
  app.innerHTML=`<p class="sub"><a href="#pitch">← 피치 악센트</a> · ${PQ.k+1} / ${PQ.qs.length}</p>
<p class="sub">이 단어의 높낮이는 어느 것일까요?</p><p class="jp tkbig">${E(x.jp)} <span class="sub">${E(x.rd)} · ${E(x.ko)}</span></p>
<div class="opts">${q.o.map((n,i)=>`<button class="opt pq${done?(i===q.a?' right':(i===PQ.ans?' wrong':'')):''}" data-pans="${i}"${done?' disabled':''}>${svg(x.rd,n,{w:26,h:40})}</button>`).join('')}</div>
${done?`<div class="box${PQ.ans===q.a?'':' tip'}"><b>${PQ.ans===q.a?'정답이에요.':'아쉬워요.'}</b>${E(x.jp)}(${E(x.rd)})는 ${typeOf(morae(x.rd).length,x.n)[1]}(${typeOf(morae(x.rd).length,x.n)[0]})이에요. ${typeOf(morae(x.rd).length,x.n)[2]}${x.alt&&x.alt.length?` 다른 높낮이(${x.alt.join(', ')}번 박)로 말하는 사람도 있어요.`:''}</div><div class="row"><button class="btn ghost" data-psay="${E(x.rd)}">듣기</button><button class="btn" data-pnext="1">${PQ.k+1<PQ.qs.length?'다음':'결과 보기'}</button></div>`:''}`}
window.pitchPage=function(){if(PQ&&(location.hash||'').startsWith('#pitch/quiz'))qpage();else{PQ=null;page()}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-pqz],[data-pans],[data-pnext],[data-psay],[data-pmore]');if(!b||!(location.hash||'').startsWith('#pitch'))return;const d=b.dataset;
  if(d.psay){sayW(d.psay);return}
  if(d.pmore){PMORE=true;const y=window.scrollY;page();window.scrollTo(0,y);return}
  if(d.pqz){PQ=makeQ();if(location.hash==='#pitch/quiz')qpage();else location.hash='pitch/quiz';return}
  if(d.pans!=null&&PQ&&PQ.ans==null){const i=+d.pans,q=PQ.qs[PQ.k];PQ.ans=i;const ok=i===q.a;if(ok)PQ.ok++;window.DAY&&DAY.inc('drill');
    if(window.SRS){const wq={q:`[높낮이] ${q.x.jp}（${q.x.rd}）`,o:q.o.map(n=>`${n}번 박 뒤 내려감`.replace('0번 박 뒤 내려감','내려가지 않음(평판형)')),a:q.a,why:typeOf(morae(q.x.rd).length,q.x.n).slice(1).join(' — '),sec:'악센트',tk:null,lv:A().getLV()};ok?SRS.okWrong(wq):SRS.addWrong(wq,'pitch')}
    qpage();return}
  if(d.pnext&&PQ){PQ.k++;PQ.ans=null;qpage();window.scrollTo(0,0)}});
window.PITCH={get,svg,word,morae,typeOf,pairs};
if((location.hash||'').startsWith('#pitch'))window.pitchPage();
}
