// 복습 시스템: 간격 반복 카드(SRS) · 내 단어장 · 통합 오답노트
// 기록은 이 기기의 브라우저(localStorage)에만 저장돼요. 기록 코드 백업에 함께 들어가요.
{
const A=()=>window.APP;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const MIN=60000,DMS=86400000;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

// ---------- 카드 기록 ----------
// cards[key]={iv:간격(일),ef:쉬움 정도,due:다음 복습 시각,reps:성공 횟수,lap:잊은 횟수,last:마지막 복습}
let cards=load('kaidan-srs',{});let meta=load('kaidan-srsmeta',{});
const saveC=()=>store('kaidan-srs',cards),saveM=()=>store('kaidan-srsmeta',meta);
const reload=()=>{cards=load('kaidan-srs',{});meta=load('kaidan-srsmeta',{});my=load('kaidan-my',[]);wrong=load('kaidan-wrong',[])};
// 다음 간격 계산: g=0 모르겠음, 1 어려움, 2 보통, 3 쉬움
function next(c,g){c=c||{iv:0,ef:2.5,reps:0,lap:0};const n={...c};
if(g===0){n.lap=(c.reps?c.lap+1:c.lap);n.reps=0;n.iv=0;n.ef=Math.max(1.3,c.ef-.2);n.due=Date.now()+10*MIN;return n}
if(!c.reps&&!c.iv){n.iv=[0,1,3,7][g]}
else if(!c.reps){n.iv=g===1?1:g===2?Math.max(2,c.iv||1):4}
else{const b=Math.max(1,c.iv);n.iv=g===1?Math.max(b+1,Math.round(b*1.2)):g===2?Math.max(b+1,Math.round(b*c.ef)):Math.max(b+2,Math.round(b*c.ef*1.3))}
n.ef=Math.max(1.3,c.ef+(g===1?-.15:g===3?.15:0));n.reps=c.reps+1;n.due=Date.now()+n.iv*DMS;return n}
const ivText=c=>!c.iv?'10분':c.iv<30?c.iv+'일':c.iv<365?Math.round(c.iv/30)+'개월':Math.round(c.iv/365*10)/10+'년';
// 학습 단계 기록: okn=맞힌 날짜 수, okd=마지막으로 맞힌 날, f0=처음 맞힌 시각, mg=맞혔을 때 직전 복습과의 최대 간격(일)
function track(prev,n,g){const now=Date.now();if(g>0){if(n.okd!==today()){n.okn=(prev&&prev.okn||0)+1;n.okd=today()}if(!n.f0)n.f0=now;if(prev&&prev.last)n.mg=Math.max(n.mg||0,(now-prev.last)/DMS)}n.last=now;return n}
function grade(key,g){const prev=cards[key];const n=track(prev,next(prev,g),g);cards[key]=n;return n}
function review(key,g,isNew){grade(key,g);saveC();
const d=meta.day===today()?meta:(meta={day:today(),newDone:0,rev:0,hist:meta.hist||{}});if(!isNew)d.rev++;d.hist[today()]=(d.hist[today()]||0)+1;saveM();window.DAY&&DAY.inc('card')}
// 외움 판정: 날짜 간격을 두고 여러 번 맞혀서 다음 복습이 7일 이상 뒤로 잡힌 카드
// 단계: 0 미학습 · 1 학습 중 · 2 복습 중(다른 날 또 맞힘) · 3 암기 완료(3일 이상 다른 날에 맞히고, 처음 맞힌 지 7일 이상) · 4 장기 기억(30일 넘게 지나서도 맞힘)
// 옛 기록(okn 없음)은 맞힌 날을 1일로 봐요
function stage(key){const c=cards[key];if(!c)return 0;const okn=c.okn!=null?c.okn:(c.reps?1:0);if(!c.reps||okn<2)return 1;
if(okn>=3&&c.f0&&Date.now()-c.f0>=7*DMS)return (c.mg||0)>=30?4:3;return 2}
const STAGE=['미학습','학습 중','복습 중','암기 완료','장기 기억'];
const learned=key=>stage(key)>=3;
const seen=key=>!!cards[key];
// 퀴즈에서 맞히고 틀린 것도 카드에 반영: 새 카드이거나 복습 날짜가 된 카드만 (같은 날 반복으로 외움이 되지 않게)
function onQuiz(m,id,ok){const k=m+':'+id,c=cards[k];
if(!c){if(ok){const n=track(null,{...next(null,2),iv:1,due:Date.now()+DMS},2);cards[k]=n}else grade(k,0);saveC();return}
if(!ok){grade(k,0);saveC();return}
if(c.due<=Date.now()){grade(k,2);saveC()}}

// ---------- 내 단어장 ----------
let my=load('kaidan-my',[]);const saveMy=()=>store('kaidan-my',my);
const myKey=w=>'my:'+w;
const MY={lastPop:null,has:w=>my.some(x=>x.w===w),
add(o){if(!o||!o.w)return false;const i=my.findIndex(x=>x.w===o.w);if(i>=0){my[i]={...my[i],...Object.fromEntries(Object.entries(o).filter(([k,v])=>v))};saveMy();return false}
my.unshift({w:o.w,r:o.r||'',m:o.m||'',ex:o.ex||'',exko:o.exko||'',src:o.src||'',d:Date.now()});saveMy();if(!cards[myKey(o.w)]){cards[myKey(o.w)]={iv:0,ef:2.5,reps:0,lap:0,due:Date.now()};saveC()}return true},
del(w){my=my.filter(x=>x.w!==w);delete cards[myKey(w)];saveMy();saveC()}};
window.MY=MY;
// 팝업의 "+ 단어장" 버튼 HTML (읽기 도우미·기사 읽기에서 씀)
MY.btn=w=>MY.has(w)?`<button class="btn ghost" disabled>✓ 단어장에 있어요</button>`:`<button class="btn ghost" data-myadd="1">+ 단어장에 저장</button>`;

// ---------- 카드 내용 ----------
function info(key){const i=key.indexOf(':'),m=key.slice(0,i),id=key.slice(i+1);
if(m==='my'){const x=my.find(v=>v.w===id);if(!x)return null;return{kind:'my',lv:'내 단어',jp:x.w,read:x.r,ko:x.m||'(뜻을 적지 않았어요)',ex:x.ex?[x.ex,x.exko]:null,say:x.r||x.w,src:x.src}}
const M=A().MODS[m];if(!M)return null;const x=M.by[id];if(!x)return null;const lv=M.lv||'N5';
if(M.kind==='kana')return{kind:'kana',lv:M.name,jp:x.jp,read:x.ro,ko:x.ko,note:x.mn,say:x.say};
if(M.kind==='vocab')return{kind:'vocab',lv:lv+' 단어',jp:x.jp,read:x.read,ko:x.ko,say:x.say};
if(M.kind==='kanji')return{kind:'kanji',lv:lv+' 한자',jp:x.jp,read:`음 ${x.on} · 훈 ${x.kun}`,ko:x.ko,ex:x.ex&&x.ex.w?[`${x.ex.w}（${x.ex.r}）`,x.ex.k]:null,say:x.say};
if(M.kind==='grammar'){const e=(x.o.ex||[])[0];return{kind:'grammar',lv:lv+' 문법',jp:x.jp,read:'',ko:x.ko,note:x.o.d,ex:e?[e[0],e[2]]:null,say:x.say}}
return null}

// ---------- 오늘의 카드 ----------
const NEWOPT=[5,10,15,20,30];
const newPerDay=()=>A().ui().srsNew||10;
const CAP={15:30,30:60,60:150};const revCap=()=>CAP[A().ui().goal]||60;
const revDone=()=>meta.day===today()?(meta.rev||0):0;
const revLeft=()=>Math.max(0,revCap()-revDone()+(meta.day===today()?(meta.extra||0):0));
const newLeft=()=>Math.max(0,newPerDay()-(meta.day===today()?meta.newDone:0));
function dueList(){const now=Date.now();return Object.entries(cards).filter(([k,c])=>c.due<=now&&info(k)).sort((a,b)=>a[1].due-b[1].due).map(([k])=>k)}
// 새 카드: 지금 레벨의 학습 순서(가나→단어→한자→문법)대로, 아직 카드가 없는 것
// 가나가 남아 있으면 가나 먼저, 그다음은 단어 6 : 한자 2.5 : 문법 1.5 비율로 섞어요
function newList(n){const ap=A(),lv=ap.getLV(),ord=ap.ORDERS[lv];const un=m=>ap.MODS[m].items.map(x=>m+':'+x.id).filter(k=>!cards[k]);
const kana=ord.filter(m=>ap.MODS[m].kind==='kana').flatMap(un);if(kana.length)return kana.slice(0,n);
const pools={};for(const m of ord){const kd=ap.MODS[m].kind;if(kd!=='kana')pools[kd]=(pools[kd]||[]).concat(un(m))}
const W={vocab:.6,kanji:.25,grammar:.15},out=[],cnt={};let guard=0;
while(out.length<n&&guard++<n*4){let best=null,bs=-1e9;for(const kd in pools){if(!pools[kd].length)continue;const sc=(W[kd]||.1)*(out.length+1)-(cnt[kd]||0);if(sc>bs){bs=sc;best=kd}}if(!best)break;out.push(pools[best].shift());cnt[best]=(cnt[best]||0)+1}return out}
function newMix(n){const ap=A(),c={};newList(n).forEach(k=>{const kd=ap.MODS[k.slice(0,k.indexOf(':'))].kind;c[kd]=(c[kd]||0)+1});return c}
let SS=null;// 진행 중인 카드 세션
function startSession(keys,label){SS={q:keys.slice(),i:0,flip:false,done:0,label,again:{}};if(location.hash!=='#cards')location.hash='cards';else cardsPage()}
window.cardsPage=function(){const ap=A();ap.nav('review');const app=document.getElementById('app');
if(SS&&SS.i<SS.q.length){const key=SS.q[SS.i],x=info(key);if(!x){SS.i++;return cardsPage()}const c=cards[key]||{iv:0,ef:2.5,reps:0,lap:0};const isNew=!cards[key]||(!c.reps&&!c.last);
app.innerHTML=`<div class="quiz srs"><div class="score"><span>${E(SS.label)} · ${E(x.lv)}${isNew?' · <b class="newb">새 카드</b>':''}</span><span>${SS.i+1} / ${SS.q.length}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${SS.i/SS.q.length*100}%"></i></div>
<div class="card q fc${SS.flip?' on':''}"><span class="k jp" style="font-size:${x.jp.length>6?30:x.jp.length>3?44:64}px">${E(x.jp)}</span>
${SS.flip?`<div class="fcb">${x.read?`<div class="jp fcr">${E(x.read)}</div>`:''}<div class="fcm">${E(x.ko)}</div>${x.note?`<div class="sub">${E(x.note)}</div>`:''}${x.ex?`<div class="fce"><span class="jp">${E(x.ex[0])}</span>${x.ex[1]?`<br><span class="sub">${E(x.ex[1])}</span>`:''}</div>`:''}${x.src?`<div class="sub">출처: ${E(x.src)}</div>`:''}<button class="say" data-srsay="1">발음 듣기</button></div>`:`<p class="sub" style="margin:10px 0 0">뜻과 읽기를 먼저 떠올려 보세요.</p>`}</div>
${SS.flip?`<div class="grade">${['모르겠음','어려움','보통','쉬움'].map((t,g)=>`<button class="g${g}" data-srg="${g}"><b>${t}</b><span>${ivText(next(cards[key],g))}</span></button>`).join('')}</div><p class="note">다음 복습까지의 시간이에요. 정직하게 고를수록 잘 외워져요.</p>`:`<div class="row" style="justify-content:center"><button class="btn" data-srflip="1">카드 뒤집기</button></div>`}
<div class="row"><button class="btn ghost" data-srstop="1">그만하기</button></div></div>`;return}
if(SS){const n=SS.done;SS=null;app.innerHTML=`<h1>오늘 카드 끝!</h1><p class="lead">${n}장을 복습했어요. 내일 또 복습할 카드가 생기면 여기에 모여요.</p><div class="row"><a class="btn" href="#review">복습 홈으로</a><a class="btn ghost" href="#home">학습 홈으로</a></div>`;return}
reviewHub()};

// ---------- 복습 홈 (복습 메뉴) ----------
function reviewHub(){const ap=A(),app=document.getElementById('app');const due=dueList(),nl=newLeft(),lv=ap.getLV(),rl=revLeft();const st=[0,0,0,0,0];Object.keys(cards).forEach(k=>st[stage(k)]++);
const total=Object.keys(cards).length,lrn=Object.keys(cards).filter(learned).length;
const wOpen=wrong.filter(w=>!w.done),wLv=wOpen.filter(w=>w.lv===lv);const weak=ap.weakList();
const h=(meta.hist||{});const last7=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*DMS);const k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();return[d.getDate(),h[k]||0]});const mx=Math.max(1,...last7.map(x=>x[1]));
app.innerHTML=`<h1>복습</h1><p class="lead">외운 것을 잊기 직전에 다시 보는 "간격 반복" 방식이에요. 맞힐수록 다음 복습이 1일 → 3일 → 1주 → 몇 주 뒤로 멀어지고, 잊으면 다시 가까워져요.</p>
<div class="hubs">
<div class="hub"><h3>오늘의 카드</h3><p class="big">${Math.min(due.length,rl)}<small>장 복습</small> · ${nl}<small>장 새 카드</small></p>
${due.length>rl?`<p class="note">밀린 카드 ${due.length}장 중 오늘 목표(하루 ${revCap()}장)만큼만 해요. ${rl?`나머지 ${due.length-rl}장은 내일 이어서 나와요.`:'오늘 목표 복습량을 다 했어요.'}</p>`:''}
<div class="row">${due.length&&rl?`<button class="btn" data-srstart="due">복습 시작</button>`:''}${due.length&&!rl?`<button class="btn ghost" data-srstart="more">그래도 20장 더 복습</button>`:''}${nl?`<button class="btn${due.length?' ghost':''}" data-srstart="new">새 카드 ${nl}장 (${lv})</button>`:''}${(!due.length||!rl)&&!nl?'<span class="sub">오늘 할 카드를 모두 끝냈어요!</span>':''}</div>
<div class="chips srnew"><span class="sub">하루 새 카드</span>${NEWOPT.map(n=>`<button class="chip${newPerDay()===n?' on':''}" data-srnew="${n}">${n}</button>`).join('')}</div>
<div class="stg">${[1,2,3,4].map(i=>`<span><b>${st[i]}</b>${STAGE[i]}</span>`).join('')}</div><p class="note">카드 ${total}장. 암기 완료 = 서로 다른 3일 이상 맞히고 처음 맞힌 지 1주가 지난 카드, 장기 기억 = 한 달 넘게 지나서도 맞힌 카드예요. 같은 날 여러 번 맞히거나 처음부터 "쉬움"을 눌러도 바로 암기 완료가 되지 않아요.</p>
<p class="sub" style="margin:10px 0 0">최근 7일 복습한 카드 수</p><div class="bars" aria-label="최근 7일 복습 수">${last7.map(([d,n])=>`<span title="${n}장"><i style="height:${n/mx*100}%"></i><em>${d}</em></span>`).join('')}</div></div>
<div class="hub"><h3>오답노트</h3><p class="big">${wLv.length}<small>문제 (${lv})</small>${wOpen.length!==wLv.length?` · 전체 ${wOpen.length}`:''}</p><p class="sub">유형별 연습·모의고사에서 틀린 문제가 모여요. 다시 풀어서 두 번 연속 맞히면 "해결"로 넘어가요.</p><div class="row"><a class="btn${wLv.length?'':' ghost'}" href="#wrong">오답노트 열기</a></div>
${weak.length?`<p class="sub" style="margin-top:10px">퀴즈에서 틀린 단어·한자·문법 ${weak.length}개</p><div class="row"><button class="btn ghost" id="rv">퀴즈로 복습</button><button class="btn ghost" data-srstart="weak">카드로 복습</button></div>`:''}</div>
<div class="hub"><h3>내 단어장</h3><p class="big">${my.length}<small>단어</small></p><p class="sub">기사 읽기·붙여넣기 읽기에서 모르는 단어를 눌러 "+ 단어장에 저장"하면 여기 모이고, 카드 복습에도 들어가요.</p><div class="row"><a class="btn${my.length?'':' ghost'}" href="#mywords">단어장 열기</a></div></div>
</div>
<h2>다른 기기로 기록 옮기기</h2><p class="lead">진도는 지금 쓰는 기기의 브라우저에만 저장돼요. 폰과 컴퓨터를 같이 쓰면, 한쪽에서 코드를 복사해서 다른 쪽에 붙여 넣으세요. 퀴즈 기록, 카드 복습 기록, 오답노트, 내 단어장, 모의고사 응시 기록, 기사 읽기 기록, 설정까지 모두 들어가요.</p>
<div class="row"><button class="btn" id="exp">기록 코드 만들기</button><button class="btn ghost" id="impshow">기록 코드 붙여 넣기</button></div>
<div id="xbox"></div>
<h2>기록 지우기</h2><div class="row"><button class="btn ghost" id="reset">학습 기록 전부 지우기</button></div><div id="rsmsg" class="note"></div>`}
window.reviewHub=reviewHub;

// ---------- 통합 오답노트 ----------
let wrong=load('kaidan-wrong',[]);const saveW=()=>store('kaidan-wrong',wrong);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const qid=q=>q.kind==='input'?hash('in|'+q.prompt+'|'+q.ans[0]):q.kind==='order'?hash('or|'+q.tok.join('|')):hash((q.passage||'').slice(0,80)+'|'+(q.notice||'').slice(0,40)+'|'+q.q+'|'+(q.audio?JSON.stringify(q.audio).slice(0,200):'')+'|'+q.o[q.a]);
// 틀린 문제 저장 (보기 순서와 정답은 그때 그대로)
// 문제 종류: 선택형(기본) · 입력형(kind:'input', prompt·ans·show) · 배열형(kind:'order', tok·ko·show)
function addWrong(q,src){if(!q||!(q.o||q.kind))return;const id=qid(q),lv=q.lv||A().getLV();let w=wrong.find(x=>x.id===id);
if(w){w.cnt++;w.ok=0;w.done=false;w.at=Date.now();w.src=src}
else{const base={why:q.why||'',audio:q.audio||null};w={id,lv,src,tk:q.tk||null,sec:q.sec||'',at:Date.now(),cnt:1,ok:0,done:false,q:q.kind==='input'?{...base,kind:'input',prompt:q.prompt,ans:q.ans,show:q.show||''}:q.kind==='order'?{...base,kind:'order',tok:q.tok,ko:q.ko||'',show:q.show||''}:{...base,q:q.q,o:q.o,a:q.a,passage:q.passage||'',notice:q.notice||'',script:q.script||null,trans:q.trans||'',raw:!!q.raw,hide:!!q.hide}};wrong.unshift(w)}
if(wrong.length>400){const keep=wrong.filter(x=>!x.done);wrong=keep.concat(wrong.filter(x=>x.done)).slice(0,400)}saveW()}
// 유형별 연습에서 맞힌 문제가 오답노트에 있으면 진도 반영
function okWrong(q){const id=qid(q),w=wrong.find(x=>x.id===id);if(!w||w.done)return;w.ok++;if(w.ok>=2){w.done=true;w.doneAt=Date.now()}saveW()}
let WR=null;
const SRCN={mock:'모의고사',drill:'유형별 연습',conv:'회화',verb:'동사 활용',read:'독해',listen:'청해',news:'기사 읽기',cmp:'문법 비교'};
const RR=s=>window.ruby?ruby(s):E(s);
function inputHtml(q){const ap=A();return`${q.audio?`<div class="row"><button class="btn" data-wrplay="1">▶ 듣기</button></div>`:''}<div class="qq jp" style="font-size:19px;line-height:2">${q.prompt}</div>
<form id="wrf" autocomplete="off"><input class="field jp" id="wri" placeholder="히라가나·한자·로마자" ${WR.answered?'disabled':''} value="${WR.answered?E(WR.val):''}" lang="ja" autocapitalize="off" spellcheck="false">${WR.answered?'':'<div class="row"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-wrskip="1">모르겠어요</button></div>'}</form>
${WR.answered?`<div class="box${WR.okNow?'':' tip'}"><b>${WR.okNow?'정답!':'정답'}</b><span class="jp">${RR(q.show)}</span>${q.why?`<br>${E(q.why)}`:''}</div>`:''}`}
function orderHtml(q){if(!WR.ord||WR.ord.i!==WR.i){let o;do{o=A().shuffle(q.tok.map((_,k)=>k))}while(q.tok.length>2&&o.every((v,k)=>v===k));WR.ord={i:WR.i,o,pick:[]}}const s=WR.ord;
return`<div class="ask">${E(q.ko)}</div><div class="ordans jp">${s.pick.length?s.pick.map((k,p)=>`<button class="tokb on" data-wrun="${p}" ${WR.answered?'disabled':''}>${RR(q.tok[k])}</button>`).join(''):'<span class="sub">조각을 눌러 문장을 만드세요</span>'}</div>
<div class="ordpool jp">${s.o.map(k=>`<button class="tokb" data-wrtk="${k}" ${s.pick.includes(k)||WR.answered?'disabled':''}>${RR(q.tok[k])}</button>`).join('')}</div>
${WR.answered?`<div class="box${WR.okNow?'':' tip'}"><b>${WR.okNow?'정답!':'정답'}</b><span class="jp">${RR(q.show)}</span>${q.why?`<br>${E(q.why)}`:''}</div>`:`<div class="row"><button class="btn" data-wrordc="1" ${s.pick.length===q.tok.length?'':'disabled'}>확인</button></div>`}`}
function wrAnswer(ok,val){WR.answered=true;WR.okNow=ok;WR.val=val;window.DAY&&DAY.inc('wrongtry');const w=WR.qs[WR.i];if(ok){WR.ok++;w.ok++;if(w.ok>=2){w.done=true;w.doneAt=Date.now()}}else{w.ok=0;w.cnt++}saveW();wrongPage()}
const listText=q=>{const st=x=>String(x||'').replace(/<[^>]+>/g,' ').replace(/\{[^}]*\}/g,'').replace(/\s+/g,' ').trim().slice(0,70);if(q.kind==='input')return(q.audio?'♪ ':'')+st(q.prompt);if(q.kind==='order')return'어순: '+st(q.ko);return q.audio&&q.audio[0]?'♪ '+st(q.audio[0][1]):st(q.q)};
window.wrongPage=function(){const ap=A();ap.nav('review');const app=document.getElementById('app');const lv=ap.getLV();
if(WR&&WR.i<WR.qs.length){const w=WR.qs[WR.i],q=w.q,t=ap.TBY[w.tk];
app.innerHTML=`<div class="quiz"><div class="score"><span>오답 다시 풀기 · ${E(w.sec)}${t?' · <span class="jp">'+E(t.jp)+'</span>':''}</span><span>${WR.i+1} / ${WR.qs.length} · 정답 ${WR.ok}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${WR.i/WR.qs.length*100}%"></i></div>
<p class="note">틀린 횟수 ${w.cnt}번 · ${SRCN[w.src]||'연습'}에서 틀림 · 연속 정답 ${w.ok}/2</p>
${q.kind==='input'?inputHtml(q):q.kind==='order'?orderHtml(q):ap.qHtml(q,{furi:true,reveal:WR.reveal,answered:WR.answered,pick:WR.pick})+`<div class="fb">${WR.answered?ap.fbHtml(q,WR.pick===q.a):''}</div>`}
<div class="row">${WR.answered?'<button class="btn" data-wrnext="1">다음 문제</button>':''}<button class="btn ghost" data-wrstop="1">오답 목록</button></div></div>`;
if(q.audio&&!WR.answered&&WR.played!==WR.i){WR.played=WR.i;setTimeout(()=>ap.playSeq(q.audio),300)}
const fm=document.getElementById('wrf');if(fm){const inp=document.getElementById('wri');inp.focus();fm.onsubmit=e=>{e.preventDefault();if(WR.answered||!inp.value.trim())return;wrAnswer(KANA.match(inp.value,q.ans),inp.value)}}return}
if(WR){const r=WR;WR=null;app.innerHTML=`<h1>다시 풀기 결과: ${r.ok} / ${r.qs.length}</h1><p class="lead">두 번 연속 맞힌 문제는 "해결"로 옮겨졌어요. 남은 문제는 며칠 뒤에 다시 풀어 보세요.</p><div class="row"><a class="btn" href="#wrong">오답 목록</a><a class="btn ghost" href="#review">복습 홈</a></div>`;return}
const f=ap.ui().wrf||'open';const list=wrong.filter(w=>w.lv===lv&&(f==='done'?w.done:!w.done));
const secs=[...new Set(list.map(w=>w.sec))];
app.innerHTML=`<h1>오답노트 · ${lv}</h1><p class="lead">유형별 연습과 모의고사에서 틀린 문제가 자동으로 모여요. 다시 풀어서 두 번 연속 맞히면 "해결됨"으로 넘어가요. 단어·한자·문법 퀴즈에서 틀린 것은 <a href="#review">복습 카드</a>에 자동으로 들어가요.</p>
<div class="chips"><button class="chip${f==='open'?' on':''}" data-wrf="open">아직 못 푼 문제 ${wrong.filter(w=>w.lv===lv&&!w.done).length}</button><button class="chip${f==='done'?' on':''}" data-wrf="done">해결됨 ${wrong.filter(w=>w.lv===lv&&w.done).length}</button></div>
${list.length?`${f==='open'?`<div class="row"><button class="btn" data-wrgo="all">전체 다시 풀기 (${list.length})</button>${secs.length>1?secs.map(s=>`<button class="btn ghost" data-wrgo="${E(s)}">${E(s)} ${list.filter(w=>w.sec===s).length}</button>`).join(''):''}</div>`:''}
<div class="wl">${list.slice(0,80).map(w=>{const t=ap.TBY[w.tk];return`<div class="wi"><div class="sub">${E(w.sec)}${t?' · '+E(t.ko):''} · 틀린 횟수 ${w.cnt}${w.done?' · 해결':''}</div><div class="jp">${E(listText(w.q))}</div><div class="sub">정답: <span class="jp">${E(String(w.q.kind?w.q.show:w.q.o[w.q.a]).replace(/<[^>]+>/g,'').replace(/\{[^}]*\}/g,''))}</span> · ${SRCN[w.src]||''}</div></div>`}).join('')}</div>`
:`<div class="empty">${f==='open'?'아직 틀린 문제가 없어요. 유형별 연습이나 모의고사를 풀면 틀린 문제가 여기에 모여요.':'아직 해결한 문제가 없어요.'}</div>`}`};

// ---------- 내 단어장 화면 ----------
window.mywordsPage=function(){const ap=A();ap.nav('review');const app=document.getElementById('app');const qq=(ap.ui().myq||'').trim();
const list=my.filter(x=>!qq||(x.w+x.r+x.m).includes(qq));
app.innerHTML=`<h1>내 단어장</h1><p class="lead">기사 읽기·붙여넣기 읽기에서 저장한 단어예요. 저장한 단어는 복습 카드에도 들어가요. 직접 추가할 수도 있어요.</p>
<div class="row">${my.length?`<button class="btn" data-srstart="my">내 단어 카드로 복습 (${my.length})</button>`:''}<button class="btn ghost" data-myform="1">직접 추가</button></div>
<div id="myform"></div>
${my.length>8?`<input class="field" id="myq" placeholder="단어·읽기·뜻으로 찾기" value="${E(qq)}">`:''}
${list.length?`<div class="wl">${list.map(x=>{const c=cards[myKey(x.w)];return`<div class="wi my"><div><span class="jp" style="font-size:20px">${E(x.w)}</span> <span class="sub">${E(x.r)}</span></div><div>${E(x.m)||'<span class="sub">뜻 없음</span>'}</div>${x.ex?`<div class="jp sub">${E(x.ex)}</div>`:''}<div class="sub">${x.src?'출처: '+E(x.src)+' · ':''}${c&&c.last?'다음 복습 '+(c.due<=Date.now()?'오늘':new Date(c.due).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})):'아직 복습 전'}</div><div class="row"><button class="say" data-mysay="${E(x.r||x.w)}">듣기</button><button class="say" data-mydel="${E(x.w)}">삭제</button></div></div>`}).join('')}</div>`
:`<div class="empty">${my.length?'찾는 단어가 없어요.':'아직 저장한 단어가 없어요. <a href="#news">기사 읽기</a>나 <a href="#reader">붙여넣기 읽기</a>에서 단어를 눌러 저장해 보세요.'}</div>`}`;
const inp=document.getElementById('myq');if(inp)inp.addEventListener('input',()=>{ap.ui().myq=inp.value;ap.saveUi();const pos=inp.selectionStart;mywordsPage();const n=document.getElementById('myq');n.focus();n.setSelectionRange(pos,pos)})};

// ---------- 버튼 처리 ----------
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset,ap=A();if(!ap)return;
if(d.myadd){const o=MY.lastPop;if(o&&MY.add(o)){t.textContent='✓ 저장했어요';t.disabled=true}else{t.textContent='✓ 단어장에 있어요';t.disabled=true}return}
if(d.srstart){startKind(d.srstart);return}
if(d.srflip){SS.flip=true;cardsPage();const x=info(SS.q[SS.i]);if(x)ap.say(x.say);return}
if(d.srsay){const x=info(SS.q[SS.i]);if(x)ap.say(x.say);return}
if(d.srg!==undefined&&SS){const key=SS.q[SS.i],g=+d.srg;const wasNew=!cards[key]||(!cards[key].reps&&!cards[key].last);review(key,g,wasNew);
if(wasNew&&SS_NEW.has(key)){SS_NEW.delete(key);meta.newDone=(meta.day===today()?meta.newDone:0)+1;meta.day=today();saveM();window.DAY&&DAY.inc('new')}
if(g===0&&(SS.again[key]=(SS.again[key]||0)+1)<=3)SS.q.push(key);// 모르면 이번 세션 끝에 다시
SS.done++;SS.i++;SS.flip=false;cardsPage();return}
if(d.srstop){SS=null;location.hash='review';return}
if(d.srnew){ap.ui().srsNew=+d.srnew;ap.saveUi();reviewHub();return}
if(d.wrf){ap.ui().wrf=d.wrf;ap.saveUi();wrongPage();return}
if(d.wrgo){const lv=ap.getLV();const qs=ap.shuffle(wrong.filter(w=>w.lv===lv&&!w.done&&(d.wrgo==='all'||w.sec===d.wrgo)));WR={qs,i:0,ok:0};wrongPage();window.scrollTo(0,0);return}
if(d.qa!==undefined&&WR&&location.hash==='#wrong'){if(WR.answered)return;WR.answered=true;window.DAY&&DAY.inc('wrongtry');WR.pick=+d.qa;const w=WR.qs[WR.i];if(WR.pick===w.q.a){WR.ok++;w.ok++;if(w.ok>=2){w.done=true;w.doneAt=Date.now()}}else{w.ok=0;w.cnt++}saveW();try{speechSynthesis.cancel()}catch(e){}wrongPage();return}
if(d.reveal&&WR&&location.hash==='#wrong'){WR.reveal=1;wrongPage();return}
if(d.qplay&&WR&&location.hash==='#wrong'){ap.playSeq(WR.qs[WR.i].q.audio);return}
if(d.wrplay&&WR){ap.playSeq(WR.qs[WR.i].q.audio);return}
if(d.wrskip&&WR&&!WR.answered){wrAnswer(false,'');return}
if(d.wrtk!==undefined&&WR){WR.ord.pick.push(+d.wrtk);wrongPage();return}
if(d.wrun!==undefined&&WR){WR.ord.pick.splice(+d.wrun,1);wrongPage();return}
if(d.wrordc&&WR&&!WR.answered){const q=WR.qs[WR.i].q,s=WR.ord;const pl=x=>String(x).replace(/\{[^}]*\}/g,'');wrAnswer(s.pick.map(k=>pl(q.tok[k])).join('')===q.tok.map(pl).join(''),'');return}
if(d.wrnext){WR.i++;WR.answered=false;WR.reveal=0;WR.val='';wrongPage();window.scrollTo(0,0);return}
if(d.wrstop){WR=null;wrongPage();return}
if(d.mysay){ap.say(d.mysay);return}
if(d.mydel){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='한 번 더 누르면 삭제';return}MY.del(d.mydel);mywordsPage();return}
if(d.myform){document.getElementById('myform').innerHTML=`<div class="box myf"><input class="field" id="mfw" placeholder="단어 (예: 経験)"><input class="field" id="mfr" placeholder="읽기 (예: けいけん)"><input class="field" id="mfm" placeholder="뜻 (예: 경험)"><input class="field" id="mfe" placeholder="예문 (선택)"><div class="row"><button class="btn" data-mysave="1">저장</button></div></div>`;return}
if(d.mysave){const v=id=>(document.getElementById(id).value||'').trim();if(!v('mfw'))return;MY.add({w:v('mfw'),r:v('mfr'),m:v('mfm'),ex:v('mfe'),src:'직접 추가'});mywordsPage();return}
});
let SS_NEW=new Set();
function startKind(k){const ap=A();let keys=[],label='';
if(k==='due'){keys=dueList().slice(0,revLeft());label='오늘의 복습'}
else if(k==='more'){if(meta.day!==today()){meta={day:today(),newDone:0,rev:0,hist:meta.hist||{}}}meta.extra=(meta.extra||0)+20;saveM();keys=dueList().slice(0,revLeft());label='추가 복습'}
else if(k==='new'){keys=newList(newLeft());label='새 카드';SS_NEW=new Set(keys)}
else if(k==='weak'){keys=ap.weakList().map(([m,id])=>m+':'+id);label='틀린 것 카드'}
else if(k==='my'){keys=my.map(x=>myKey(x.w));label='내 단어'}
if(!keys.length)return false;startSession(k==='due'||k==='new'||k==='more'?keys:ap.shuffle(keys),label);window.scrollTo(0,0);return true}
function startWrong(){const ap=A(),lv=ap.getLV();const qs=ap.shuffle(wrong.filter(w=>w.lv===lv&&!w.done));if(!qs.length)return;WR={qs,i:0,ok:0};if(location.hash!=='#wrong')location.hash='wrong';else wrongPage()}

window.SRS={stage,STAGE,revCap,revLeft,start:startKind,startWrong,newMix,wrongOpen:lv=>wrong.filter(w=>w.lv===lv&&!w.done).length,todayStat:()=>meta.day===today()?{rev:meta.rev||0,newDone:meta.newDone||0}:{rev:0,newDone:0},onQuiz,addWrong,okWrong,learned,seen,reload,dueCount:()=>dueList().length,newLeft,info,cards:()=>cards};
if(/^#(cards|wrong|mywords|review)/.test(location.hash))window.dispatchEvent(new HashChangeEvent('hashchange'));
}
