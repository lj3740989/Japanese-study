// 작문·일기: 레벨별 주제 작문 + 매일 일기. 필수 표현 확인, 자동 점검(문체·한글·띄어쓰기·자주 하는 문법 실수), 자기 점검, 모범 답안, 지난 기록
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);const P=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const KEY='kaidan-write',LVO=['N5','N4','N3','N2'];
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
let ES=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ES))}catch(e){}};
const today=()=>window.DAY?DAY.tday():new Date().toISOString().slice(0,10);
const topics=()=>window.SAKUBUN||[];const topic=id=>topics().find(t=>t.id===id);
const fmt=ms=>{const d=new Date(ms);return`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`};
// 글자 수: 공백·줄바꿈 제외
const count=s=>String(s||'').replace(/\s/g,'').length;
const STYLE={polite:'です・ます체',plain:'보통체(だ・である)'};

// ---------- 저장 ----------
function upsert(o){let e=o.id&&ES.find(x=>x.id===o.id);const now=Date.now();
  if(!e){e={d:now,chk:[],...o,id:'w'+now.toString(36)+Math.random().toString(36).slice(2,6)};ES.unshift(e)}else Object.assign(e,o);
  e.u=now;e.n=count(e.text);
  // 하루에 한 번만 학습 기록에 더해요(글이 20자 이상일 때)
  if(e.n>=20&&e.lastDay!==today()){e.lastDay=today();window.DAY&&DAY.inc('write')}
  if(ES.length>500)ES=ES.slice(0,500);save();return e}
function del(id){ES=ES.filter(x=>x.id!==id);save()}

// ---------- 자동 점검 ----------
const POLITE=/(です|ます|ました|ません|ましょう|でした|でしょう|ください|ませんでした|ございます|ません)(か|ね|よ|よね|が|けど|けれど|けれども)?$/;
function sentences(t){return String(t).split(/(?<=[。！？!?])|\n/).map(s=>s.trim()).filter(Boolean)}
function styleOf(s){const z=s.replace(/[。！？!?」』）)\s]+$/,'');if(z.length<5||/^(はじめまして|よろしく|ありがとう|おはよう|こんにちは|こんばんは|おやすみ|さようなら|お元気で)/.test(z)||/(へ|より)$/.test(z)||!/[。！？!?]$/.test(s))return null;if(/[」』]$/.test(s.replace(/[。！？!?]+$/,''))&&!/[」』]。?$/.test(s))return null;return POLITE.test(z)?'polite':'plain'}
function quick(text,t){const out=[],n=count(text),sents=sentences(text);
  const add=(lv,msg)=>out.push({lv,msg});
  if(!n)return out;
  if(t&&t.len){if(n<t.len[0])add('warn',`목표보다 ${t.len[0]-n}자 짧아요. (${n}자 / 목표 ${t.len[0]}~${t.len[1]}자)`);else if(n>t.len[1]*1.5)add('tip',`목표(${t.len[1]}자)보다 꽤 길어요. 길어도 괜찮지만, 시험에서는 정해진 길이 안에서 쓰는 연습도 필요해요.`);else add('ok',`글자 수 ${n}자 — 목표 범위예요.`)}
  if(/[가-힣]/.test(text))add('warn','한글이 섞여 있어요. 모르는 말은 일본어로 바꾸거나, 쉬운 말로 돌려서 써 보세요.');
  const st={polite:[],plain:[]};sents.forEach(s=>{const k=styleOf(s);if(k)st[k].push(s)});
  if(st.polite.length&&st.plain.length){const few=st.polite.length<st.plain.length?st.polite:st.plain,k=few===st.polite?'です・ます체':'보통체';
    add('warn',`です・ます체와 보통체가 섞여 있어요(です・ます ${st.polite.length}문장, 보통체 ${st.plain.length}문장). 한 가지로 맞춰 보세요. 다른 문체 문장(${k}): 「${E(few.slice(0,2).map(s=>s.length>24?s.slice(0,24)+'…':s).join('」「'))}」`)}
  else if(t&&t.st&&(st.polite.length||st.plain.length)){const main=st.polite.length?'polite':'plain';if(main!==t.st)add('tip',`이 주제는 ${STYLE[t.st]}로 쓰는 연습이에요. 지금 글은 ${STYLE[main]}예요.`);else add('ok',`문체가 ${STYLE[main]}로 통일되어 있어요.`)}
  if(n>30&&!/[。！？!?]/.test(text))add('warn','문장 끝에 。를 찍어 주세요.');
  if(/[ぁ-んァ-ヶ一-龯][.,](?!\d)/.test(text))add('tip','일본어 문장 부호는 。(마침표)와 、(쉼표)를 써요.');
  const sp=(text.match(/[ぁ-んァ-ヶ一-龯ー][ 　]+(?=[ぁ-んァ-ヶ一-龯])/g)||[]).length;if(sp>=2)add('tip',`띄어쓰기가 ${sp}곳 있어요. 일본어는 단어 사이를 띄우지 않아요.`);
  const dp=text.match(/をを|がが|にに/);if(dp)add('warn',`「${dp[0]}」 — 조사가 두 번 들어간 것 같아요.`);
  const lv=t?t.lv:A().getLV();if(lv!=='N5'&&n>=60){const jp=(text.match(/[ぁ-んァ-ヶ一-龯々]/g)||[]).length,kj=(text.match(/[一-龯々]/g)||[]).length;if(jp&&kj/jp<.08)add('tip','한자가 거의 없어요. 배운 한자는 한자로 써 보세요(読みやすさ도 좋아져요).')}
  const so=sents.filter(s=>/^そして/.test(s)).length;if(so>=3)add('tip',`「そして」로 시작하는 문장이 ${so}개예요. それから・また・それに・でも 등으로 바꿔 보세요.`);
  return out}
// 형태소 분석으로 찾는 자주 하는 실수
function deep(text,TK){TK=TK||window.__TK;if(!TK)return null;const out=[],seen=new Set();
  for(const line of String(text).split('\n')){let tk;try{tk=TK.tokenize(line)}catch(e){continue}
    for(let i=0;i<tk.length-1;i++){const a=tk[i],b=tk[i+1],c=tk[i+2]||{};const ctx=tk.slice(Math.max(0,i-2),i+3).map(x=>x.surface_form).join('');
      const push=(k,msg)=>{if(seen.has(k))return;seen.add(k);out.push({lv:'warn',msg})};
      if(a.pos==='形容詞'&&a.conjugated_form==='基本形'&&b.surface_form==='だ'&&!/^(と|って|ろう|から|けど|が)/.test(c.surface_form||''))push('ad'+a.surface_form,`「${E(a.surface_form)}だ」 — い형용사 뒤에는 だ를 붙이지 않아요. 「${E(a.surface_form)}」 또는 「${E(a.surface_form)}です」로 써요.`);
      if(a.pos==='形容詞'&&a.conjugated_form==='基本形'&&b.surface_form==='でし'&&c.surface_form==='た')push('ap'+a.surface_form,`「${E(a.surface_form)}でした」 — い형용사의 과거는 「${E(a.surface_form.replace(/い$/,'かった'))}です」예요.`);
      if(a.pos==='動詞'&&a.conjugated_form==='基本形'&&b.surface_form==='です')push('vd'+a.surface_form,`「${E(a.surface_form)}です」 — 동사 사전형에는 です를 붙이지 않아요. ます형(${E(a.basic_form)} → ～ます)으로 바꿔 보세요.`);
      if(a.surface_form==='だ'&&a.pos==='助動詞'&&b.surface_form==='です')push('dd'+i,`「だです」 — だ와 です는 함께 쓰지 않아요. 둘 중 하나만 써요.`);
      if(a.surface_form==='じゃ'&&b.basic_form==='ない'&&c.surface_form==='でし')push('jd'+i,`「じゃないでした」 — 「じゃありませんでした」 또는 「じゃなかったです」로 써요.`);
      if(a.word_type==='UNKNOWN'&&/[ぁ-ん一-龯]{2,}/.test(a.surface_form)&&!/^[ァ-ヶー]+$/.test(a.surface_form))push('uk'+a.surface_form,`「${E(a.surface_form)}」 — 사전에서 찾지 못한 말이에요. 오타가 아닌지 확인해 보세요. (${E(ctx)})`)}}
  return out}

// ---------- 화면 ----------
let V={tab:null,draft:null,check:null,model:false,furi:true};
function lvNow(){const u=A().ui();return LVO.includes(u.wrlv)?u.wrlv:(LVO.includes(A().getLV())?A().getLV():'N5')}
function listPage(){const app=document.getElementById('app');A().nav('sakubun');const lv=lvNow();
  const TS=topics().filter(t=>t.lv===lv),mine=ES.slice().sort((a,b)=>b.u-a.u),dia=ES.filter(e=>e.k==='d');
  const dToday=dia.find(e=>e.day===today());
  app.innerHTML=`<h1>작문 · 일기</h1><p class="lead">배운 단어와 문법을 직접 써 보는 곳이에요. 쓰고 나면 문체·글자 수·자주 하는 실수를 자동으로 점검하고, 모범 답안과 비교해 볼 수 있어요. 쓴 글은 이 기기에 저장돼요(백업에 포함).</p>
<a class="step" href="#sakubun/d" style="margin-bottom:14px"><span class="n jp">日</span><span><span class="h3">오늘의 일기${dToday?' · 이어 쓰기':''}</span><span class="p">${dToday?`오늘 ${dToday.n}자 썼어요`:'오늘의 질문에 답하면서 짧게 써 보세요'} · 지금까지 ${dia.length}편</span></span><span class="pct">${dToday?'✓':''}</span></a>
<h2>주제 작문</h2><div class="chips">${LVO.map(l=>`<button class="chip${l===lv?' on':''}" data-wrlv="${l}">${l}</button>`).join('')}</div>
<div class="path">${TS.map(t=>{const n=ES.filter(e=>e.tid===t.id).length;return`<a class="step" href="#sakubun/t/${t.id}"><span class="n jp">${E(P(t.jp).slice(0,1))}</span><span><span class="h3">${E(t.t)} <span class="jp sub">${E(P(t.jp))}</span></span><span class="p">${E(STYLE[t.st])} · ${t.len[0]}~${t.len[1]}자</span></span><span class="pct">${n?n+'편':''}</span></a>`}).join('')}</div>
${mine.length?`<h2>내가 쓴 글</h2><div class="wrlist">${mine.slice(0,30).map(entryRow).join('')}</div>${mine.length>30?`<p class="note">최근 30편만 보여요. 전체 ${mine.length}편.</p>`:''}`:''}`}
function entryRow(e){const t=e.k==='t'&&topic(e.tid);const title=e.k==='d'?`일기 · ${e.day}`:(t?`${t.lv} ${t.t}`:'작문');
  return`<div class="wrrow"><a href="#sakubun/e/${e.id}"><b>${E(title)}</b><span class="sub"> ${e.n||0}자 · ${fmt(e.u)} 수정</span><br><span class="jp wrpre">${E(String(e.text||'').replace(/\s+/g,' ').slice(0,60))}</span></a><button class="btn ghost sm" data-wrdel="${e.id}" aria-label="삭제">삭제</button></div>`}

function diaryQ(lv,shift){const L=(window.DIARYQ||{})[lv]||[];if(!L.length)return null;const d=new Date();const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);return L[(doy+(shift||0))%L.length]}
function grammarOfDay(lv,shift){const G=lv==='N5'?window.GRAMMAR:(window[lv]||{}).GRAMMAR;if(!G)return null;const all=G.flatMap(g=>g[1]||[]).filter(x=>x&&x.t&&x.ex&&x.ex.length);if(!all.length)return null;const d=new Date();const k=(d.getFullYear()*400+d.getMonth()*32+d.getDate()+(shift||0)*7)%all.length;return all[k]}

function editor(e,t){const app=document.getElementById('app');A().nav('sakubun');
  const isD=e.k==='d',lv=isD?e.lv:t.lv;const sh=V.shift||0;
  const q=isD?(e.q?[e.q,e.qko||'']:diaryQ(lv,sh)):null;const g=isD?grammarOfDay(lv,sh):null;
  const used=x=>{const s=P(e.text).replace(/\s/g,'');return x.m.some(m=>s.includes(m))};
  const others=(isD?ES.filter(x=>x.k==='d'&&x.id!==e.id):ES.filter(x=>x.tid===t.id&&x.id!==e.id)).sort((a,b)=>b.u-a.u);
  app.innerHTML=`<p><a href="#sakubun">← 작문 · 일기</a></p>
<h1>${isD?`일기 <span class="sub">${E(e.day||today())}</span>`:`${E(t.t)} <span class="jp sub">${R(t.jp)}</span>`}</h1>
${isD?`<div class="box"><b>오늘의 질문 (${lv})</b><span class="jp" style="font-size:18px">${R(q?q[0]:'今日のことを自由に書きましょう。')}</span><br><span class="sub">${E(q?q[1]:'오늘 있었던 일을 자유롭게 써 보세요.')}</span>
${!e.text?`<div class="row"><button class="btn ghost sm" data-wrq="1">다른 질문</button>${LVO.map(l=>`<button class="chip${l===lv?' on':''}" data-wrdlv="${l}">${l}</button>`).join('')}</div>`:''}</div>
${g?`<div class="box"><b>써 보면 좋은 문법</b><span class="jp">${E(g.t)}</span> <span class="sub">${E(g.m||'')}</span><br><span class="jp sub">예: ${E(g.ex[0][0])}</span></div>`:''}`
:`<div class="box"><b>과제 · ${E(STYLE[t.st])} · ${t.len[0]}~${t.len[1]}자</b>${E(t.task)}</div>
<div class="box"><b>필수 표현 (쓰면 ✓)</b><ul class="wrmust">${t.must.map((x,i)=>`<li id="wm${i}" class="${used(x)?'on':''}"><span class="ck">${used(x)?'✓':''}</span><span class="jp">${E(x.p)}</span> <span class="sub">${E(x.ko)}</span><br><span class="jp sub">예: ${R(x.ex)}</span></li>`).join('')}</ul></div>
<details class="box"><summary>도움 단어 ${t.words.length}개</summary><div class="wrwords">${t.words.map(([w,r,m])=>`<span class="wrw"><span class="jp">${E(w)}</span><span class="sub">${E(r)} · ${E(m)}</span>${window.MY?`<button class="btn ghost sm" data-wrmy="${E(w)}|${E(r)}|${E(m)}">${MY.has(w)?'✓ 단어장':'+ 단어장'}</button>`:''}</span>`).join('')}</div></details>`}
<textarea id="wrta" class="wrta jp" lang="ja" rows="${isD?8:10}" placeholder="${isD?'ここに日本語で書きましょう。':'ここに書きましょう。'}">${E(e.text||'')}</textarea>
<div class="wrbar"><span id="wrn" class="sub">${count(e.text)}자${isD?'':` / 목표 ${t.len[0]}~${t.len[1]}자`}</span><span id="wrsv" class="sub">${e.u?'저장됨':''}</span></div>
<div class="row"><button class="btn" data-wrchk="1">점검하기</button><button class="btn ghost" data-wrsay="1">내 글 듣기</button><button class="btn ghost" data-wrrd="1">읽기 도우미로 열기</button></div>
<div id="wrres">${V.check?resHtml(V.check):''}</div>
${isD?'':`<div class="box"><b>자기 점검</b>${t.chk.map((c,i)=>`<label class="wrck"><input type="checkbox" data-wrck="${i}"${(e.chk||[]).includes(i)?' checked':''}> ${E(c)}</label>`).join('')}</div>
<div class="box"><b>모범 답안</b>${V.model?`<div class="row" style="margin:6px 0"><button class="btn ghost sm" data-wrfuri="1">${V.furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost sm" data-wrmsay="1">듣기</button></div>
<div class="passage jp${V.furi?'':' nofuri'}">${t.model.split('\n').map(R).join('<br>')}</div><details style="margin-top:8px"><summary>번역 보기</summary><p>${E(t.ko).replace(/\n/g,'<br>')}</p></details><p class="note">모범 답안은 정답이 아니라 한 가지 예예요. 표현을 하나 골라 내 글에 써 보세요.</p>`
:`<p class="sub">먼저 직접 써 본 다음에 비교하면 훨씬 기억에 남아요.</p><button class="btn ghost" data-wrmodel="1">모범 답안 보기</button>`}</div>`}
${others.length?`<h2>${isD?'지난 일기':'이 주제로 쓴 다른 글'}</h2><div class="wrlist">${others.slice(0,20).map(entryRow).join('')}</div>`:''}
<div class="row"><a class="btn ghost" href="#sakubun">목록으로</a>${!isD&&e.id?`<button class="btn ghost" data-wrnew="${t.id}">이 주제로 새로 쓰기</button>`:''}</div>`;
  V.cur={e,t}}
function resHtml(r){if(!r.length)return`<div class="box"><b>점검 결과</b>특별히 눈에 띄는 문제는 없어요. 자기 점검 항목도 확인해 보세요.</div>`;
  const ic={ok:'✓',warn:'!',tip:'·'};return`<div class="box"><b>점검 결과</b><ul class="wrres">${r.map(x=>`<li class="w-${x.lv}"><span class="ck">${ic[x.lv]}</span><span>${x.msg}</span></li>`).join('')}</ul><p class="note">자동 점검은 자주 하는 실수만 찾아요. 문법이 모두 맞는지까지 보장하지는 않으니, 모범 답안과 비교하고 읽기 도우미로 한 번 더 확인해 보세요.</p></div>`}

function curEntry(){const c=V.cur;return c&&c.e}
function persist(nav){const c=V.cur;if(!c)return;const ta=document.getElementById('wrta');if(!ta)return;const text=ta.value;
  if(!c.e.id&&!text.trim())return;
  const o={...c.e,text};const e=upsert(o);c.e=e;
  if(!nav&&!/\/e\//.test(location.hash)){history.replaceState(null,'','#sakubun/e/'+e.id)}
  const s=document.getElementById('wrsv');if(s)s.textContent='저장됨'}
let tmr=null;
async function runCheck(){const c=V.cur;if(!c)return;persist();const text=c.e.text||'';const t=c.t||null;
  let r=quick(text,t);
  if(t){const s=P(text).replace(/\s/g,'');const u=t.must.filter(x=>x.m.some(m=>s.includes(m)));r.push({lv:u.length===t.must.length?'ok':'tip',msg:`필수 표현 ${u.length}/${t.must.length}개 사용${u.length<t.must.length?' — 안 쓴 것: '+t.must.filter(x=>!u.includes(x)).map(x=>'「'+E(x.p)+'」').join(' '):''}`})}
  V.check=r;const box=document.getElementById('wrres');if(box)box.innerHTML=resHtml(r)+'<p class="note" id="wrdeep">문법 실수 찾는 중… (처음 한 번은 사전을 불러오느라 조금 걸려요)</p>';
  let TK=null;try{if(window.loadTokenizer)TK=await Promise.race([window.loadTokenizer(),new Promise((_,r)=>setTimeout(()=>r('t'),90000))])}catch(e){}
  const d=deep(text,TK&&TK.tokenize?TK:null);if(V.cur!==c)return;
  if(d)r=r.concat(d);V.check=r;const b2=document.getElementById('wrres');if(b2)b2.innerHTML=resHtml(r)+(d?'':'<p class="note">문법 실수 찾기는 지금 쓸 수 없어요(사전을 불러오지 못했어요). 기본 점검만 했어요.</p>')}

window.sakubunPage=function(){if(V.cur&&document.getElementById('wrta')){clearTimeout(tmr);persist(true)}const h=(location.hash||'').slice(1).split('?')[0].split('/');
  if((h[1]==='t'||h[1]==='n')&&topic(h[2])){const t=topic(h[2]);V.check=null;V.model=false;
    const prev=ES.filter(e=>e.tid===t.id).sort((a,b)=>b.u-a.u)[0];
    if(prev&&h[1]==='t'){location.replace('#sakubun/e/'+prev.id);return}
    editor({k:'t',tid:t.id,lv:t.lv,text:''},t);return}
  if(h[1]==='d'){const lv=V.dlv||lvNow();const ex=ES.find(e=>e.k==='d'&&e.day===today());if(ex){location.replace('#sakubun/e/'+ex.id);return}
    V.check=null;const q=diaryQ(lv,V.shift||0);editor({k:'d',lv,day:today(),q:q?q[0]:'',qko:q?q[1]:'',text:''},null);return}
  if(h[1]==='e'){const e=ES.find(x=>x.id===h[2]);if(e){if(!V.cur||V.cur.e.id!==e.id){V.check=null;V.model=false}editor(e,e.k==='t'?topic(e.tid):null);return}}
  V.cur=null;V.check=null;listPage()};

document.addEventListener('input',ev=>{const t=ev.target;if(t.id!=='wrta'||!V.cur)return;
  const n=document.getElementById('wrn'),c=V.cur;if(n)n.textContent=count(t.value)+'자'+(c.t?` / 목표 ${c.t.len[0]}~${c.t.len[1]}자`:'');
  if(c.t){const s=P(t.value).replace(/\s/g,'');c.t.must.forEach((x,i)=>{const li=document.getElementById('wm'+i);if(!li)return;const on=x.m.some(m=>s.includes(m));li.classList.toggle('on',on);li.querySelector('.ck').textContent=on?'✓':''})}
  const sv=document.getElementById('wrsv');if(sv)sv.textContent='저장 중…';clearTimeout(tmr);tmr=setTimeout(persist,700)});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-wrlv],[data-wrdel],[data-wrchk],[data-wrsay],[data-wrrd],[data-wrmodel],[data-wrfuri],[data-wrmsay],[data-wrnew],[data-wrq],[data-wrdlv],[data-wrmy]');if(!b)return;const d=b.dataset;
  if(d.wrlv){const u=A().ui();u.wrlv=d.wrlv;A().saveUi();listPage();return}
  if(d.wrdel){if(!confirm('이 글을 지울까요? 지운 글은 되돌릴 수 없어요.'))return;del(d.wrdel);if(V.cur&&V.cur.e.id===d.wrdel){V.cur=null;location.hash='sakubun'}else window.sakubunPage();return}
  if(d.wrchk){runCheck();return}
  if(d.wrsay){const ta=document.getElementById('wrta');if(ta&&ta.value.trim())A().say(ta.value);return}
  if(d.wrrd){persist();const ta=document.getElementById('wrta');try{sessionStorage.setItem('jp_reader',ta?ta.value:'')}catch(e){}location.hash='reader';return}
  if(d.wrmodel){persist();V.model=true;rer();return}
  if(d.wrfuri){V.furi=!V.furi;rer();return}
  if(d.wrmsay){const c=V.cur;if(c&&c.t)A().say(P(c.t.model));return}
  if(d.wrnew){location.hash='sakubun/n/'+d.wrnew;return}
  if(d.wrq){V.shift=(V.shift||0)+1;rer(true);return}
  if(d.wrdlv){V.dlv=d.wrdlv;rer(true);return}
  if(d.wrmy){const[w,r,m]=d.wrmy.split('|');if(window.MY&&MY.add({w,r,m,src:'작문'})){b.textContent='✓ 단어장'}return}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.wrck!=null&&V.cur){persist();const e=V.cur.e;if(!e.id)return;const i=+t.dataset.wrck;const s=new Set(e.chk||[]);t.checked?s.add(i):s.delete(i);upsert({id:e.id,chk:[...s]})}});
function rer(diaryReset){const c=V.cur;if(!c)return;persist();
  if(diaryReset&&c.e.k==='d'&&!c.e.text){const lv=V.dlv||c.e.lv;const q=diaryQ(lv,V.shift||0);c.e={...c.e,lv,q:q?q[0]:'',qko:q?q[1]:''}}
  const y=window.scrollY;editor(c.e,c.t);window.scrollTo(0,y)}
window.addEventListener('storage',e=>{if(e.key===KEY)ES=load()});
if((location.hash||'').startsWith('#sakubun'))window.sakubunPage();
window.WRITE={count:()=>ES.length,reload:()=>{ES=load()}};
}
