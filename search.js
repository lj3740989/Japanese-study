// 통합 검색: 일본어(한자·가나), 로마자, 한국어 뜻으로 한자·단어·문법·예문·동사·회화를 한 번에 찾아요
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const plain=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const h=s=>window.KANA?KANA.k2h(String(s||'')):String(s||'');
let IDX=null;
function build(){const ap=A(),M=ap.MODS;const I={kanji:[],vocab:[],grammar:[],ex:[],verb:[],cmp:[],conv:[]};
for(const m in M){const md=M[m],lv=md.lv||'N5';
if(md.kind==='kanji')md.items.forEach(x=>I.kanji.push({m,lv,x,jp:x.jp,rd:h((x.on||'')+' '+(x.kun||'')+' '+(x.ex&&x.ex.r||'')),ko:x.ko+' '+(x.ex&&x.ex.k||''),ex:x.ex&&x.ex.w||''}));
if(md.kind==='vocab')md.items.forEach(x=>I.vocab.push({m,lv,x,jp:x.jp,rd:h(x.read||''),ko:x.ko}));
if(md.kind==='grammar')md.items.forEach(x=>{I.grammar.push({m,lv,x,jp:x.jp,rd:h(x.jp),ko:x.ko+' '+(x.o.d||'')});(x.o.ex||[]).forEach(e=>I.ex.push({lv,src:lv+' 문법 「'+x.jp+'」',href:'#'+m,jp:e[0],rd:h(e[1]||''),ko:e[2]||''}))})}
(window.VERBS||[]).forEach(v=>I.verb.push({v,lv:v.lv,jp:v.w,rd:h(v.r),ko:v.ko}));
(window.COMPARE||[]).forEach(c=>{I.cmp.push({c,lv:c.lv,jp:c.t,rd:h(c.t),ko:c.sum});c.items.forEach(it=>it.ex.forEach(e=>I.ex.push({lv:c.lv,src:'문법 비교 「'+c.t+'」',href:'#compare',jp:plain(e[0]),rd:h(plain(e[0])),ko:e[1]})))});
(window.CONV||[]).forEach(c=>c.L.forEach(l=>{if(l.s==='j')return;const t=l.s==='n'?{jp:l.jp,ko:l.ko}:l.o.find(o=>o.ok);I.conv.push({c,lv:c.lv,jp:plain(t.jp),rd:h(plain(t.jp)),ko:t.ko,href:'#conv/'+c.id})}));
return I}
function score(it,q){const{jp,rd,ko}=it;// 작을수록 앞
if(q.jp){const a=jp===q.raw||rd===q.k?0:jp.startsWith(q.raw)||rd.startsWith(q.k)?1:jp.includes(q.raw)||(q.k&&rd.includes(q.k))?2:-1;return a<0?-1:a*1000+jp.length}
if(q.ro){const c=q.ro.find(k=>rd===k)?0:q.ro.find(k=>rd.startsWith(k))?1:q.ro.find(k=>k.length>=2&&rd.includes(k))?2:-1;return c<0?-1:c*1000+jp.length}
const t=ko||'';const i=t.indexOf(q.raw);if(i<0)return-1;const exact=t.split(/[,，·/()（）\s]+/).includes(q.raw);return(exact?0:1)*1000+i}
function find(qs){if(!IDX)IDX=build();const raw=qs.trim();if(!raw)return null;
const q={raw,jp:/[぀-ヿ一-鿿々]/.test(raw),ro:null,k:h(raw)};if(!q.jp&&/^[a-zA-Zāīūēō' -]+$/.test(raw)&&window.KANA)q.ro=KANA.cands(raw).filter(Boolean);
const out={};for(const g in IDX){out[g]=IDX[g].map(it=>[score(it,q),it]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
// 한자 한 글자를 찾으면 그 한자가 들어간 단어·예문도 보여 줘요
return out}
const LVO={N5:0,N4:1,N3:2,N2:3,N1:4};
function render(){const app=document.getElementById('app');A().nav('search');const u=A().ui();const qv=u.sq||'';
app.innerHTML=`<h1>검색</h1><form id="sqf" autocomplete="off"><input class="field" id="sq" type="search" placeholder="예: 食, たべる, taberu, 먹다" value="${E(qv)}" lang="ja"></form>
<p class="note">일본어(한자·히라가나·가타카나), 로마자, 한국어 뜻으로 찾을 수 있어요. N5~N1 단어·한자·문법·예문·동사·회화를 한 번에 찾아요.</p><div id="sres">${results(qv)}</div>`;
const inp=document.getElementById('sq');inp.focus();inp.setSelectionRange(qv.length,qv.length);let tm=null;
inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{u.sq=inp.value;A().saveUi();document.getElementById('sres').innerHTML=results(inp.value)},180)});
document.getElementById('sqf').onsubmit=e=>{e.preventDefault();inp.blur()}}
function sec(t,list,f,n=20){if(!list||!list.length)return'';return`<h2>${t} <span class="sub">${list.length}</span></h2><div class="srl">${list.slice(0,n).map(f).join('')}</div>${list.length>n?`<p class="note">${list.length-n}개 더 있어요. 검색어를 더 구체적으로 써 보세요.</p>`:''}`}
const lvb=lv=>`<span class="lvt">${lv}</span>`;
function results(qv){const r=find(qv);if(!r)return'';const tot=Object.values(r).reduce((a,x)=>a+x.length,0);if(!tot)return`<div class="empty">찾는 결과가 없어요. 다른 표기(히라가나·한자)나 한국어 뜻으로 찾아보세요.</div>`;
return sec('한자',r.kanji,x=>`<div class="sri"><span class="jp srk">${E(x.jp)}</span><span>${lvb(x.lv)} ${E(x.x.ko)}<br><span class="sub">음 ${E(x.x.on)} · 훈 ${E(x.x.kun)}${x.ex?` · ${E(x.ex)}(${E(x.x.ex.r)}, ${E(x.x.ex.k)})`:''}</span></span><span class="srb"><button class="say" data-say="${E(x.x.say)}">듣기</button><button class="say" data-write="${E(x.jp)}" data-wg="${x.lv.toLowerCase()}">쓰기</button><a class="say" href="#${x.m}">한자 단계</a></span></div>`)
+sec('단어',r.vocab,x=>`<div class="sri"><span class="jp srw">${E(x.jp)}</span><span>${lvb(x.lv)} ${E(x.x.ko)}<br><span class="sub">${E(x.x.read||'')}</span></span><span class="srb"><button class="say" data-say="${E(x.x.say)}">듣기</button><button class="say" data-smy="${E(JSON.stringify({w:x.jp.replace(/[～〜]/g,''),r:x.x.read||'',m:x.x.ko}))}">+ 단어장</button><a class="say" href="#${x.m}">단어 단계</a></span></div>`)
+sec('동사 활용',r.verb,x=>`<div class="sri"><span class="jp srw">${E(x.jp)}</span><span>${lvb(x.lv)} ${E(x.ko)} <span class="sub">${E(x.v.r)} · ${x.v.g}그룹</span><br><span class="sub jp">${window.VERB?['masu','nai','te','ta'].map(f=>VERB.conj(x.v,f).w).join(' · '):''}</span></span><span class="srb"><a class="say" href="#verbs">활용 연습</a></span></div>`,10)
+sec('문법',r.grammar,x=>`<div class="sri"><span class="jp srw">${E(x.jp)}</span><span>${lvb(x.lv)} ${E(x.x.ko)}<br><span class="sub">${E(x.x.o.d||'')}</span></span><span class="srb"><a class="say" href="#${x.m}">문법 단계</a></span></div>`,15)
+sec('문법 비교',r.cmp,x=>`<div class="sri"><span class="jp srw">${E(x.jp)}</span><span>${lvb(x.lv)} ${E(x.c.sum)}</span><span class="srb"><a class="say" href="#compare">비교 보기</a></span></div>`,10)
+sec('예문',r.ex.sort((a,b)=>(LVO[a.lv]||0)-(LVO[b.lv]||0)),x=>`<div class="sri ex1"><span><span class="jp">${E(x.jp)}</span><br><span class="sub">${E(x.ko)} · ${E(x.src)}</span></span><span class="srb"><button class="say" data-say="${E(x.jp)}">듣기</button><a class="say" href="${x.href}">보기</a></span></div>`,15)
+sec('회화 표현',r.conv,x=>`<div class="sri ex1"><span><span class="jp">${E(x.jp)}</span><br><span class="sub">${E(x.ko)} · ${x.lv} 회화 「${E(x.c.t)}」</span></span><span class="srb"><button class="say" data-say="${E(x.jp)}">듣기</button><a class="say" href="${x.href}">회화로</a></span></div>`,10)}
window.searchPage=render;
document.getElementById('app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.smy&&window.MY){const o=JSON.parse(b.dataset.smy);MY.add({...o,src:'검색'});b.textContent='✓ 저장';b.disabled=true}});
if(location.hash==='#search')window.dispatchEvent(new HashChangeEvent('hashchange'));
}
