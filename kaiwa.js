// 상황별 회화: 대화문 · 역할극 · 실전 · 문장 배열 · 빈칸 · 받아쓰기
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const plain=s=>String(s).replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const reading=s=>String(s).replace(/([一-龯々〆ヶ0-9]+)\{([^}]+)\}/g,'$2').replace(/​/g,'');
const nopunct=s=>s.replace(/[、。！？!?,.・「」（）()\s　…ー～]/g,'');
const MODES=[['study','대화문'],['role','역할극'],['free','자유 답변'],['real','실전 (음성만)'],['order','문장 배열'],['blank','빈칸 채우기'],['dict','받아쓰기']];
const RPM=['role','free','real'];
const opt=()=>{const u=A().ui();return u.cv||(u.cv={tr:true,furi:true,me:'M2'})};
const rec=()=>{const u=A().ui();return u.cvd||(u.cvd={})};
const byId=id=>(window.CONV||[]).find(c=>c.id===id);
let CV=null;
const voiceOf=(c,l)=>l.s==='m'?opt().me:(l.v||c.v);
const whoOf=(c,l)=>l.s==='m'?'나':(l.who||c.npc);
const model=l=>l.o.find(o=>o.ok);
function say(list){window.playSeq&&playSeq(list)}
// ---------- 갈림길: lab(표시)·go(이동)·j(건너뛰기) ----------
const labIdx=(c,lab)=>lab==='END'?c.L.length:c.L.findIndex(l=>l.lab===lab);
const branches=c=>{const m=c.L.find(l=>l.s==='m'&&l.o.some(o=>o.go));return m?m.o.filter(o=>o.ok&&o.go):[]};
// 한 경로의 줄 목록: [{l, o(내 차례면 고른 보기)}]
function seq(c,g){if(g===undefined)g=CV&&CV.path!=null?CV.path:(branches(c)[0]||{}).go;const out=[];let i=0,guard=0;
while(i<c.L.length&&guard++<300){const l=c.L[i];if(l.s==='j'){i=labIdx(c,l.go);continue}if(l.s==='n'){out.push({l,o:null});i++;continue}
const o=l.o.find(x=>x.ok&&g&&x.go===g)||model(l);out.push({l,o});i=o.go?labIdx(c,o.go):i+1}return out}
function bubble(c,l,jp,ko,extra){const me=l.s==='m',o=opt();return`<div class="bb ${me?'cme':'cnpc'}"><div class="bw">${E(whoOf(c,l))}</div><div class="bt"><p class="jp${o.furi?'':' nofuri'}">${R(jp)}</p>${o.tr&&ko?`<p class="sub">${E(ko)}</p>`:''}${extra||''}<span class="bbt"><button class="say" data-cvp="${E(plain(jp))}" data-cvv="${voiceOf(c,l)}">▶</button><button class="say" data-cvp="${E(plain(jp))}" data-cvv="${voiceOf(c,l)}" data-cvr="3">반복 3번</button>${window.SENT&&ko?SENT.btn({jp,ko,src:'회화: '+c.t,lv:c.lv}):''}</span></div></div>`}
function toolbar(){const o=opt(),rp=RPM.includes(CV&&CV.mode)&&CV.mode!=='role';return`<div class="chips cvt">${CV&&CV.mode==='real'?'':`<button class="chip${o.tr?' on':''}" data-cvo="tr">번역</button><button class="chip${o.furi?' on':''}" data-cvo="furi">후리가나</button>`}<span class="sub">내 목소리</span><button class="chip${o.me==='M2'?' on':''}" data-cvme="M2">남</button><button class="chip${o.me==='F2'?' on':''}" data-cvme="F2">여</button>${rp?`<button class="chip${o.rec?' on':''}" data-cvo="rec">🎤 대답 녹음 보관</button>`:''}</div>${rp&&o.rec?'<p class="note">켜 두면 🎤로 대답할 때 내 목소리가 이 기기에만 저장돼요. "내 회화 기록"에서 다시 듣거나 지울 수 있고, 백업 파일에는 들어가지 않아요.</p>':''}${window.rateHtml?rateHtml():''}`}
function pathChips(c){const b=branches(c);if(!b.length)return'';const cur=CV.path||b[0].go;return`<div class="chips"><span class="sub">경로</span>${b.map((o,k)=>`<button class="chip${cur===o.go?' on':''}" data-cvpath="${o.go}">${String.fromCharCode(65+k)}: ${E(plain(o.jp))}</button>`).join('')}</div>`}
// ---------- 목록 ----------
function list(){const app=document.getElementById('app');const u=A().ui();const f=u.cvf||A().getLV();const L=(window.CONV||[]).filter(c=>f==='all'||c.lv===f);const r=rec();const nlog=logs().length;
app.innerHTML=`<h1>상황별 회화</h1><p class="lead">대화문 → 역할극(보기 고르기) → 자유 답변(직접 쓰거나 말하기) → 실전(음성만 듣고 대답) 순서로 올라가요. "갈림길" 대화는 내 대답에 따라 다음 질문이 달라져요.</p>
<div class="chips">${['N5','N4','N3','N2','all'].filter(l=>l==='all'||(window.CONV||[]).some(c=>c.lv===l)).map(l=>`<button class="chip${f===l?' on':''}" data-cvf="${l}">${l==='all'?'전체':l}</button>`).join('')}</div>
<div class="row"><a class="btn ghost" href="#conv/_log">내 회화 기록 (${nlog})</a></div>
<div class="path">${L.map((c,i)=>{const x=r[c.id],b=branches(c);return`<a class="step cvstep${x&&x.real!=null?' done':''}" href="#conv/${c.id}">${window.SCENE?SCENE.thumb(c):''}<span class="n">${x&&x.real!=null?'✓':i+1}</span><span><span class="h3">${E(c.t)} <span class="sub">${c.lv}</span></span><span class="p">${E(c.sit)}${b.length?` · 갈림길 ${b.length}경로${x&&x.paths?` (해 본 경로 ${x.paths.length})`:''}`:''}</span></span><span class="pct">${x?[['role','역할극'],['free','자유'],['real','실전']].filter(([k])=>x[k]!=null).map(([k,t])=>`${t} ${x[k]}%`).join(' · '):'시작하기'}</span></a>`}).join('')}</div>
<p class="note">회화는 매일 하나씩 늘어나요.</p>`}
// ---------- 상황 화면 ----------
function page(id){const c=byId(id);if(!c)return list();if(!CV||CV.id!==id)CV={id,mode:'study',path:null};const app=document.getElementById('app');
const head=`<p class="sub"><a href="#conv">← 회화 목록</a> · ${c.lv}</p><h1>${E(c.t)}</h1><p class="lead">${E(c.sit)} <span class="sub">나: ${E(c.me)} · 상대: ${E(c.npc)}</span></p>${window.SCENE?`<details class="cvwho"${CV.seen?'':' open'}><summary>장면과 등장인물</summary>${SCENE.card(c)}</details>`:''}
<div class="chips cvm">${MODES.map(([k,t])=>`<button class="chip${CV.mode===k?' on':''}" data-cvmode="${k}">${t}</button>`).join('')}</div>${toolbar()}${['study','order','blank','dict'].includes(CV.mode)?pathChips(c):''}`;
app.innerHTML=head+`<div id="cvb">${body(c)}</div>`;CV.seen=true;after(c)}
function body(c){const m=CV.mode;
if(m==='study')return`<div class="row"><button class="btn" data-cvall="1">▶ 대화 전체 듣기</button></div><div class="chat">${seq(c).map(({l,o})=>l.s==='n'?bubble(c,l,l.jp,l.ko):bubble(c,l,o.jp,o.ko,l.o.filter(x=>x.ok&&x!==o&&!x.go).map(x=>`<p class="alt jp${opt().furi?'':' nofuri'}">또는 ${R(x.jp)}${opt().tr?` <span class="sub">${E(x.ko)}</span>`:''}</p>`).join(''))).join('')}</div>
<h2>핵심 표현</h2><div class="wl">${c.key.map((k,i)=>`<div class="wi"><div><span class="jp${opt().furi?'':' nofuri'}" style="font-size:18px">${R(k[0])}</span></div><div class="sub">${E(k[1])}</div><div class="row">${k[1]?`<button class="say" data-cvkey="${i}">+ 단어장에 저장</button>`:''}<button class="say" data-cvp="${E(plain(k[0]).replace(/[～・/]/g,' '))}" data-cvv="${c.v}">듣기</button></div></div>`).join('')}</div>
<div class="row" style="margin-top:12px"><button class="btn" data-cvmode="role">역할극 시작 →</button></div>`;
if(RPM.includes(m))return rpHtml(c);
if(m==='order')return orderHtml(c);
if(m==='blank')return blankHtml(c);
if(m==='dict')return dictHtml(c);return''}
function after(c){if(RPM.includes(CV.mode)&&CV.rp&&CV.rp.toPlay&&CV.rp.toPlay.length){const p=CV.rp.toPlay;CV.rp.toPlay=null;setTimeout(()=>say(p),250)}
if(CV.mode==='dict'&&CV.d&&!CV.d.played){CV.d.played=1;const l=dictLines(c)[CV.d.i];if(l)setTimeout(()=>say([[l.v,plain(l.jp)]]),250)}
const inp=document.getElementById('cvin');if(inp&&!CV.done)inp.focus();const fm=document.getElementById('cvform');if(fm)fm.onsubmit=e=>{e.preventDefault();submitInput(c,inp.value)}
const fa=document.getElementById('cvfaf');if(fa){const i2=document.getElementById('cvfa');i2.focus();fa.onsubmit=e=>{e.preventDefault();if(i2.value.trim())freeJudge(c,i2.value,'type')}}}
// ---------- 역할극 · 자유 답변 · 실전 ----------
function rpStart(c,kind){CV.rp={kind,i:0,log:[],first:0,total:0,seen:{},tried:{},mist:[],toPlay:[],path:[],turns:[],sid:String(Date.now()),reveal:{}};advance(c)}
function advance(c){const rp=CV.rp;const q=[];let guard=0;
while(rp.i<c.L.length&&guard++<300){const l=c.L[rp.i];if(l.s==='j'){rp.i=labIdx(c,l.go);continue}if(l.s!=='n')break;rp.log.push({l,jp:l.jp,ko:l.ko,k:rp.log.length});q.push([voiceOf(c,l),plain(l.jp)]);rp.i++}
if(rp.i<c.L.length){const l=c.L[rp.i];if(!rp.seen[rp.i]){rp.seen[rp.i]=1;rp.total++}if(!rp.order||rp.order.k!==rp.i)rp.order={k:rp.i,o:A().shuffle(l.o.map((_,j)=>j))};rp.fb=null}
rp.toPlay=(rp.toPlay||[]).concat(q);if(rp.i>=c.L.length)finish(c)}
function goOn(c,l,x){const rp=CV.rp;if(x.go)rp.path.push(x.go);rp.i=x.go?labIdx(c,x.go):rp.i+1;advance(c)}
function finish(c){const rp=CV.rp;if(rp.saved)return;rp.saved=1;const p=Math.round(rp.first/Math.max(1,rp.total)*100);const r=rec();const x=r[c.id]||(r[c.id]={});x.d=Date.now();x[rp.kind]=Math.max(x[rp.kind]||0,p);
if(rp.path.length){x.paths=[...new Set([...(x.paths||[]),rp.path.join('')])]}A().saveUi();window.DAY&&DAY.inc('conv');
const lg=logs();lg.unshift({sid:rp.sid,d:Date.now(),id:c.id,t:c.t,lv:c.lv,mode:rp.kind,score:p,path:rp.path.join(''),turns:rp.turns});while(lg.length>100){const old=lg.pop();IDB.delPrefix(old.sid+':').catch(()=>{})}saveLogs(lg)}
const MN={role:'역할극',free:'자유 답변',real:'실전'};
function rpHtml(c){if(!CV.rp||CV.rp.kind!==CV.mode)rpStart(c,CV.mode);const rp=CV.rp,o=opt();const real=rp.kind==='real',aids=!real;const done=rp.i>=c.L.length;
const chat=`<div class="chat">${rp.log.map(x=>{const hide=real&&!done&&x.l.s==='n'&&!rp.reveal[x.k];return`<div class="bb ${x.l.s==='m'?'cme':'cnpc'}${x.miss?' miss':''}"><div class="bw">${E(whoOf(c,x.l))}</div><div class="bt">${hide?`<p class="sub">🔊 (글자 숨김)</p>`:`<p class="jp${aids&&o.furi?'':' nofuri'}">${R(x.jp)}</p>${aids&&o.tr&&x.ko?`<p class="sub">${E(x.ko)}</p>`:''}`}${x.said?`<p class="sub">내가 한 말: ${E(x.said)}</p>`:''}<span class="bbt"><button class="say" data-cvp="${E(plain(x.jp))}" data-cvv="${voiceOf(c,x.l)}">▶</button>${hide?`<button class="say" data-cvrev="${x.k}">글자 보기</button>`:''}</span></div></div>`}).join('')}</div>`;
if(done){const p=Math.round(rp.first/Math.max(1,rp.total)*100);
return`${chat}<div class="box${p>=80?'':' tip'}"><b>대화 완료! ${MN[rp.kind]} · 처음에 맞힌 대답 ${rp.first} / ${rp.total} (${p}%)</b>${rp.path.length?`경로 ${E(rp.path.join(' → '))} · `:''}${p===100?'완벽해요.':'틀린 대답은 오답노트에 들어갔어요.'}</div>
${rp.mist.length?`<h2>해설</h2>${rp.mist.map(m=>`<div class="box tip"><b>${E(m.ask)}</b>${m.pick?`내 대답: <span class="jp">${E(plain(m.pick))}</span><br>`:''}${m.why?E(m.why)+'<br>':''}자연스러운 대답: <span class="jp">${R(m.model)}</span> <span class="sub">${E(m.ko)}</span></div>`).join('')}`:''}
<div class="row"><button class="btn" data-cvagain="1">다시 하기</button>${branches(c).length?'<span class="sub">다른 대답을 하면 다른 경로로 가요.</span>':''}${rp.kind==='role'?'<button class="btn ghost" data-cvmode="free">자유 답변으로 →</button>':rp.kind==='free'?'<button class="btn ghost" data-cvmode="real">실전으로 →</button>':''}<a class="btn ghost" href="#conv/_log">내 회화 기록</a></div>`}
const l=c.L[rp.i];const t=rp.tried[rp.i]||[];const mic=window.SPEECH?`<button class="btn ghost" type="button" data-cvfsr="1">🎤 말하기</button>`:'';
const ask=`<div class="ask"><b>내 차례</b> ${E(l.ask)}</div>`;
if(rp.kind==='role')return`${chat}${ask}
<div class="opts one">${rp.order.o.map(j=>{const x=l.o[j];const bad=t.includes(j);return`<button data-cva="${j}" class="${bad?'wrong':''}" ${bad?'disabled':''}><span class="jp${o.furi?'':' nofuri'}">${R(x.jp)}</span>${o.tr?`<small>${E(x.ko)}</small>`:''}</button>`}).join('')}</div>
${window.SPEECH?`<div class="row"><button class="btn ghost" data-cvsr="1">🎤 말해서 대답하기</button></div>`:''}${rp.srm?`<p class="note">${rp.srm}</p>`:''}
${rp.wrongNow?`<div class="box tip"><b>다시 골라 보세요</b>${E(rp.wrongNow)}</div>`:''}
<div class="row"><button class="btn ghost" data-cvagain="1">처음부터</button></div>`;
return`${real?'<p class="note">실전: 상대 말은 소리로만 나와요(▶로 다시 듣기, "글자 보기"는 힌트). 보기 없이 직접 쓰거나 말해서 대답하세요.</p>':'<p class="note">자유 답변: 보기 없이 직접 쓰거나 🎤로 말해서 대답하세요. 히라가나·한자·로마자 모두 돼요.</p>'}${chat}${ask}
<form id="cvfaf" autocomplete="off"><input class="field jp" id="cvfa" placeholder="일본어로 대답하기" lang="ja" autocapitalize="off" spellcheck="false"><div class="row"><button class="btn" type="submit">대답하기</button>${mic}<button class="btn ghost" type="button" data-cvfskip="1">모르겠어요</button></div></form>
${rp.fb?`<div class="box tip">${rp.fb}</div>`:''}
<div class="row"><button class="btn ghost" data-cvagain="1">처음부터</button></div>`}
function turn(l,said,how,ok,x){const rp=CV.rp,m=model(l);rp.turns.push({ask:l.ask,said,how,ok,model:plain((ok&&x?x:m).jp),why:!ok&&x&&!x.ok?x.why:'',rec:rp.curRec||null});rp.curRec=null}
function rpAnswer(c,j,said,how){const rp=CV.rp,l=c.L[rp.i],x=l.o[j];const t=rp.tried[rp.i]||(rp.tried[rp.i]=[]);
if(x.ok){if(!t.length)rp.first++;turn(l,said||plain(x.jp),how||'pick',true,x);rp.log.push({l,jp:x.jp,ko:x.ko,k:rp.log.length,said:how&&how!=='pick'?said:null});rp.toPlay=[[voiceOf(c,l),plain(x.jp)]];rp.wrongNow=null;goOn(c,l,x);return}
if(!t.length)wrongNote(c,l,rp.i);turn(l,said||plain(x.jp),how||'pick',false,x);
if(rp.kind==='real'){missOn(c,l,x.jp,x.why);return}
t.push(j);rp.wrongNow=x.why;rp.fb=how&&how!=='pick'?`<b>다시 해 보세요</b>내 대답: <span class="jp">${E(said)}</span><br>${E(x.why)}`:null}
// 틀린 채로 넘어가기(실전·모르겠어요): 모범 대답으로 대화를 이어가요
function missOn(c,l,pick,why){const rp=CV.rp,m=model(l);rp.mist.push({ask:l.ask,pick,why,model:m.jp,ko:m.ko});rp.log.push({l,jp:m.jp,ko:m.ko,k:rp.log.length,miss:1,said:pick?plain(pick):null});rp.toPlay=[[voiceOf(c,l),plain(m.jp)]];goOn(c,l,m)}
// 부탁·대답의 끝말(ください/お願いします/でいいです/大丈夫です…)과 앞말(はい/じゃあ…)을 떼고 핵심만 비교해요
const ENDS=['おねがいいたします','おねがいします','くださいませんか','ください','でだいじょおぶです','だいじょおぶです','でいいです','いいです','でけっこおです','にします','でおねがい','です','ます'];
const HEADS=['はい','ええ','じゃあ','では','あの','すみません'];
function core(x){const P=window.SPEECH&&SPEECH.prons&&SPEECH.prons(x);if(!P)return null;let c=P.map(t=>t.p).join('');let ch=true;while(ch){ch=false;for(const h of HEADS)if(c.startsWith(h)&&c.length>h.length+1){c=c.slice(h.length);ch=true}for(const e of ENDS)if(c.endsWith(e)&&c.length>e.length+1){c=c.slice(0,-e.length);ch=true}}return c}
function coreSim(a,b){const x=core(a),y=core(b);if(!x||!y||x.length<2)return 0;let m=0;const A=[...x],B=[...y];const T=Array.from({length:A.length+1},()=>new Array(B.length+1).fill(0));for(let i=1;i<=A.length;i++)for(let j=1;j<=B.length;j++)T[i][j]=A[i-1]===B[j-1]?T[i-1][j-1]+1:Math.max(T[i-1][j],T[i][j-1]);m=T[A.length][B.length];const v=m/Math.max(A.length,B.length);return v>=.85?Math.min(.9,v):0}
// 자유 답변 채점: 발음(읽기)으로 보기와 비교해서 가장 가까운 것을 골라요
async function freeJudge(c,text,how){const rp=CV.rp;if(!rp||rp.i>=c.L.length)return;const l=c.L[rp.i];const idx=rp.i;
let t=/^[a-zA-Zāīūēō\s'.,!?-]+$/.test(text)&&window.KANA?(KANA.cands(text)[0]||text):text;t=t.replace(/[a-z]/g,x=>x.toUpperCase()).replace(/[ａ-ｚＡ-Ｚ]/g,x=>String.fromCharCode(x.charCodeAt(0)-0xFEE0).toUpperCase());
if(window.SPEECH&&!window.__TK){rp.fb='처음 한 번만 발음 비교용 사전(약 18MB)을 받고 있어요…';rerender(c);await SPEECH.ready()}
if(CV.rp!==rp||rp.i!==idx)return;
const NEG=x=>/(ません|ないで(?!す)|なかった|なくて|ない(?!でしょう|ですか|かな|か[？?]|？|\?)|いいえ|だめ|ダメ|無理)/.test(x);const tn=NEG(t);let flip=null;
const sc=l.o.map((o,j)=>{let v=Math.max(KANA.match(t,[nopunct(plain(o.jp)),nopunct(reading(o.jp))])?1:0,window.SPEECH?SPEECH.sim(o.jp,t):0,coreSim(o.jp,t));
  // 글자가 비슷해도 긍정·부정이 반대면(食べられます↔食べられません) 같은 대답으로 보지 않아요
  if(v>=.75&&NEG(plain(o.jp))!==tn){if(o.ok&&!flip)flip=o;v=Math.min(v,.5)}return{j,o,v}});
const ok=sc.filter(x=>x.o.ok).sort((a,b)=>b.v-a.v)[0],bad=sc.filter(x=>!x.o.ok).sort((a,b)=>b.v-a.v)[0];
const tried=rp.tried[rp.i]||(rp.tried[rp.i]=[]);
if(ok&&ok.v>=.75&&(!bad||ok.v>=bad.v)){rp.fb=null;rpAnswer(c,ok.j,text,how);rerender(c);return}
if(!tried.length)wrongNote(c,l,rp.i);tried.push(-1);
if(bad&&bad.v>=.75){turn(l,text,how,false,bad.o);if(rp.kind==='real'){missOn(c,l,text,bad.o.why)}else rp.fb=`<b>다시 해 보세요</b>내 대답: <span class="jp">${E(text)}</span><br>${E(bad.o.why)}`;rerender(c);return}
turn(l,text,how,false,null);
if(flip){rp.fb=`<b>뜻이 반대예요</b>내 대답: <span class="jp">${E(text)}</span><br>글자는 비슷하지만 긍정·부정이 반대로 들려요. 이렇게 말해 보세요: <span class="jp">${R(flip.jp)}</span>`;if(rp.kind==='real')missOn(c,l,text,'긍정·부정이 모범 대답과 반대예요.');rerender(c);return}
if(rp.kind==='real'){missOn(c,l,text,'등록된 자연스러운 대답과 많이 달라요.');rerender(c);return}
rp.fb=`<b>등록된 대답과 달라요</b>내 대답: <span class="jp">${E(text)}</span>${how==='voice'?' (음성 인식 결과)':''}<br>이렇게 말할 수 있어요: ${l.o.filter(o=>o.ok).map(o=>`<span class="jp">${R(o.jp)}</span>`).join(' / ')}<div class="row"><button class="btn ghost" data-cvfmodel="1">모범 대답으로 넘어가기</button></div>`;rerender(c)}
function wrongNote(c,l,i){if(!window.SRS)return;const prev=[...c.L.slice(0,i)].reverse().find(z=>z.s==='n');const m=model(l);const wr=l.o.filter(o=>!o.ok);
SRS.addWrong({q:`<span class="sub">${E(c.t)}</span><br>${prev?R(prev.jp)+'<br>':''}<span class="sub">${E(l.ask)}</span>`,o:[m.jp,...wr.map(o=>o.jp)],a:0,why:wr.map(o=>o.why).join(' / '),sec:'회화',tk:null,lv:c.lv},'conv')}
// ---------- 회화 기록 · 녹음 보관(IndexedDB) ----------
const logs=()=>{try{return JSON.parse(localStorage.getItem('kaidan-cvlog')||'[]')}catch(e){return[]}};
const saveLogs=v=>{try{localStorage.setItem('kaidan-cvlog',JSON.stringify(v))}catch(e){}};
const IDB={db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((ok,ng)=>{if(!window.indexedDB)return ng('no');const r=indexedDB.open('kaidan-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips');r.onsuccess=()=>{this.db=r.result;ok(this.db)};r.onerror=()=>ng(r.error)})},
async put(k,v){const db=await this.open();return new Promise((ok,ng)=>{const t=db.transaction('clips','readwrite');t.objectStore('clips').put(v,k);t.oncomplete=()=>ok();t.onerror=()=>ng(t.error)})},
async get(k){const db=await this.open();return new Promise((ok,ng)=>{const r=db.transaction('clips').objectStore('clips').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)})},
async delPrefix(p){const db=await this.open();return new Promise((ok,ng)=>{const t=db.transaction('clips','readwrite');const r=t.objectStore('clips').openCursor();r.onsuccess=()=>{const cur=r.result;if(cur){if(!p||String(cur.key).startsWith(p))cur.delete();cur.continue()}};t.oncomplete=()=>ok();t.onerror=()=>ng(t.error)})}};
function logPage(){const app=document.getElementById('app');const lg=logs();const fmt=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
app.innerHTML=`<p class="sub"><a href="#conv">← 회화 목록</a></p><h1>내 회화 기록</h1><p class="lead">역할극·자유 답변·실전을 끝낼 때마다 내가 한 대답, 모범 대답, 틀린 이유가 저장돼요(최근 100번). 녹음은 "대답 녹음 보관"을 켰을 때만 이 기기에 저장돼요.</p>
${lg.length?`<div class="row"><button class="btn ghost" data-cvlogclr="rec">녹음만 모두 지우기</button><button class="btn ghost" data-cvlogclr="all">기록 모두 지우기</button></div>`:''}
${lg.length?lg.map(s=>`<details class="g cvlog"><summary><span>${E(s.t)} <span class="sub">${s.lv} · ${MN[s.mode]||s.mode} · ${s.score}%${s.path?' · 경로 '+E(s.path):''}</span></span><span class="sub">${fmt(s.d)}</span></summary><div class="gb">
${(s.turns||[]).map(t=>`<div class="wi"><div class="sub">${E(t.ask)}</div><div>${t.ok?'✓':'✗'} 내 대답: <span class="jp">${E(t.said||'(모름)')}</span> <span class="sub">${t.how==='voice'?'· 음성':t.how==='type'?'· 입력':''}</span></div>${t.ok?'':`<div class="sub">${t.why?E(t.why)+' · ':''}모범: <span class="jp">${E(t.model)}</span></div>`}${t.rec?`<div class="row"><button class="say" data-cvplay="${E(t.rec)}">▶ 내 녹음</button></div>`:''}</div>`).join('')}
<div class="row"><a class="btn ghost" href="#conv/${s.id}">이 회화 다시 하기</a><button class="btn ghost" data-cvlogdel="${s.sid}">이 기록 지우기</button></div></div></details>`).join(''):'<div class="empty">아직 기록이 없어요. 회화를 끝까지 해 보면 여기에 쌓여요.</div>'}`}

// ---------- 문장 배열 ----------
// 문장 배열·빈칸은 지금 고른 경로의 내 대사(기본 보기)로 해요
const mLines=c=>seq(c).filter(e=>e.l.s==='m'&&e.o===e.l.o[0]).map(e=>e.l);
const ordQ=(c,l)=>{const m=model(l);return{kind:'order',tok:l.tok,ko:m.ko,show:m.jp,why:'회화 「'+c.t+'」의 문장이에요.',sec:'회화',lv:c.lv}};
const blankQ=(c,l)=>{const m=model(l),k=blankOf(c,l),tok=l.tok[k];return{kind:'input',prompt:`<span class="sub">빈칸 · ${E(c.t)}</span><br>`+l.tok.map((t,j)=>j===k?'<span class="blk">＿＿＿</span>':R(t)).join(c.lv==='N5'||c.lv==='N4'?' ':'')+`<br><span class="sub">${E(m.ko)}</span>`,ans:[nopunct(plain(tok)),nopunct(reading(tok))],show:tok,why:'',sec:'회화',lv:c.lv}};
const oLines=c=>mLines(c).filter(l=>l.tok.length>=3);
function orderHtml(c){const ls=oLines(c);if(!ls.length)return`<div class="box"><b>이 대화는 문장이 짧아요</b>세 조각 이상인 문장이 없어서 배열 연습 대신 빈칸 채우기를 해 보세요.</div><div class="row"><button class="btn" data-cvmode="blank">빈칸 채우기 →</button></div>`;if(!CV.ord||CV.ord.id!==c.id)CV.ord={id:c.id,i:0,ok:0,pick:[],res:null};const s=CV.ord;
if(s.i>=ls.length)return`<div class="box"><b>문장 배열 끝! ${s.ok} / ${ls.length}</b>처음에 맞힌 문장 수예요.</div><div class="row"><button class="btn" data-cvordre="1">다시 하기</button><button class="btn ghost" data-cvmode="blank">빈칸 채우기 →</button></div>`;
const l=ls[s.i],m=model(l);if(!s.sh||s.sh.k!==s.i){let o;do{o=A().shuffle(l.tok.map((_,k)=>k))}while(l.tok.length>2&&o.every((v,k)=>v===k));s.sh={k:s.i,o};s.pick=[];s.res=null;s.miss=false}
const fu=opt().furi?'':' nofuri';
return`<p class="note">${s.i+1} / ${ls.length} · 조각을 눌러 일본어 어순대로 문장을 만드세요.</p><div class="ask">${E(m.ko)}</div>
<div class="ordans jp${fu}">${s.pick.length?s.pick.map((k,p)=>`<button class="tokb on" data-cvun="${p}">${R(l.tok[k])}</button>`).join(''):'<span class="sub">여기에 문장이 만들어져요</span>'}</div>
<div class="ordpool jp${fu}">${s.sh.o.map(k=>`<button class="tokb" data-cvtk="${k}" ${s.pick.includes(k)?'disabled':''}>${R(l.tok[k])}</button>`).join('')}</div>
${s.res?`<div class="box${s.res==='ok'?'':' tip'}"><b>${s.res==='ok'?'정답!':'아직 아니에요'}</b>${s.res==='ok'?`<span class="jp">${R(m.jp)}</span>`:'조각을 눌러 빼고 다시 놓아 보세요.'}</div>`:''}
<div class="row">${s.res==='ok'?'<button class="btn" data-cvordn="1">다음 문장</button>':`<button class="btn" data-cvordc="1" ${s.pick.length===l.tok.length?'':'disabled'}>확인</button><button class="btn ghost" data-cvordh="1">정답 보기</button>`}<button class="say" data-cvp="${E(plain(m.jp))}" data-cvv="${opt().me}">듣기</button></div>`}
// ---------- 빈칸 ----------
function blankOf(c,l){const m=model(l);const keys=c.key.map(k=>nopunct(plain(k[0]).split(/[/／]/)[0].replace(/[～〜]/g,''))).filter(k=>k.length>=2);
let best=-1,bl=0;l.tok.forEach((t,k)=>{const p=nopunct(plain(t));if(keys.some(key=>p.includes(key)||key.includes(p)&&p.length>=2)&&p.length>bl){best=k;bl=p.length}});
if(best<0)l.tok.forEach((t,k)=>{const p=nopunct(plain(t));if(p.length>bl){best=k;bl=p.length}});return best}
function blankHtml(c){const ls=mLines(c);if(!CV.bl||CV.bl.id!==c.id)CV.bl={id:c.id,i:0,ok:0,ans:null};const s=CV.bl;
if(s.i>=ls.length)return`<div class="box"><b>빈칸 채우기 끝! ${s.ok} / ${ls.length}</b></div><div class="row"><button class="btn" data-cvblre="1">다시 하기</button><button class="btn ghost" data-cvmode="dict">받아쓰기 →</button></div>`;
const l=ls[s.i],m=model(l),k=blankOf(c,l),fu=opt().furi?'':' nofuri';const tok=l.tok[k];
const sent=l.tok.map((t,j)=>j===k?(s.ans!=null?`<b class="blk">${R(t)}</b>`:'<span class="blk">＿＿＿</span>'):R(t)).join(c.lv==='N5'||c.lv==='N4'?' ':'');
return`<p class="note">${s.i+1} / ${ls.length} · 빈칸에 들어갈 말을 쓰세요. 히라가나·한자·로마자 모두 돼요.</p><div class="ask">${E(l.ask)}<br><span class="sub">${E(m.ko)}</span></div>
<p class="jp${fu}" style="font-size:20px;line-height:2">${sent}</p>
<form id="cvform" autocomplete="off"><input class="field jp" id="cvin" placeholder="빈칸에 들어갈 말" ${s.ans!=null?'disabled':''} value="${s.ans!=null?E(s.ans):''}" lang="ja" autocapitalize="off" spellcheck="false">${s.ans==null?'<div class="row"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-cvbls="1">모르겠어요</button></div>':''}</form>
${s.ans!=null?`<div class="box${s.okNow?'':' tip'}"><b>${s.okNow?'정답!':'정답'}</b><span class="jp">${R(tok)}</span> <span class="sub">${E(nopunct(reading(tok)))}</span></div><div class="row"><button class="btn" data-cvbln="1">다음</button><button class="say" data-cvp="${E(plain(m.jp))}" data-cvv="${opt().me}">문장 듣기</button></div>`:''}`}
// ---------- 받아쓰기 ----------
function dictLines(c){return seq(c).map(({l,o})=>l.s==='n'?{v:voiceOf(c,l),jp:l.jp,ko:l.ko}:{v:voiceOf(c,l),jp:o.jp,ko:o.ko})}
function lcsMark(exp,got){const a=[...exp],b=[...got],n=a.length,m=b.length;const T=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
let i=0,j=0,out='';while(i<n){if(j<m&&a[i]===b[j]){out+=E(a[i]);i++;j++}else if(j<m&&T[i][j+1]>=T[i+1][j])j++;else{out+=`<b class="dmiss">${E(a[i])}</b>`;i++}}return out}
function dictHtml(c){const ls=dictLines(c);if(!CV.d||CV.d.id!==c.id)CV.d={id:c.id,i:0,ok:0,ans:null,played:0};const s=CV.d;
if(s.i>=ls.length)return`<div class="box"><b>받아쓰기 끝! ${s.ok} / ${ls.length}</b>정확히 맞힌 문장 수예요.</div><div class="row"><button class="btn" data-cvdre="1">다시 하기</button><button class="btn ghost" data-cvmode="real">실전 회화 →</button></div>`;
const l=ls[s.i];const exp=nopunct(KANA.k2h(reading(l.jp)));
return`<p class="note">${s.i+1} / ${ls.length} · 들리는 대로 쓰세요. 히라가나로 써도 돼요(문장 부호는 안 써도 돼요).</p>
<div class="row"><button class="btn" data-cvp="${E(plain(l.jp))}" data-cvv="${l.v}">▶ 다시 듣기</button><button class="btn ghost" data-cvp="${E(plain(l.jp))}" data-cvv="${l.v}" data-cvslow="1">천천히</button></div>
<form id="cvform" autocomplete="off"><input class="field jp" id="cvin" placeholder="들은 문장" ${s.ans!=null?'disabled':''} value="${s.ans!=null?E(s.ans):''}" lang="ja" autocapitalize="off" spellcheck="false">${s.ans==null?'<div class="row"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-cvds="1">정답 보기</button></div>':''}</form>
${s.ans!=null?`<div class="box${s.okNow?'':' tip'}"><b>${s.okNow?'정답!':'정답 문장'}</b><span class="jp">${R(l.jp)}</span><br><span class="sub">${E(l.ko)}</span>${s.okNow?'':`<br>읽기: <span class="jp dline">${lcsMark(exp,nopunct((KANA.cands(s.ans)[0]||'')))}</span><br><span class="sub">빨간 글자가 놓친 부분이에요.</span>`}</div><div class="row"><button class="btn" data-cvdn="1">다음</button></div>`:''}`}
function submitInput(c,val){if(!String(val).trim())return;
if(CV.mode==='blank'){const s=CV.bl,l=mLines(c)[s.i],tok=l.tok[blankOf(c,l)];s.ans=val;s.okNow=KANA.match(nopunct(val),[nopunct(plain(tok)),nopunct(reading(tok))]);if(s.okNow)s.ok++;if(window.SRS){const q=blankQ(c,l);s.okNow?SRS.okWrong(q):SRS.addWrong(q,'conv')}rerender(c);return}
if(CV.mode==='dict'){const s=CV.d,l=dictLines(c)[s.i];s.ans=val;s.okNow=KANA.match(nopunct(val),[nopunct(plain(l.jp)),nopunct(reading(l.jp))]);if(s.okNow)s.ok++;if(window.SRS){const q={kind:'input',audio:[[l.v,plain(l.jp)]],prompt:`<span class="sub">받아쓰기 · ${E(c.t)}</span><br>들은 문장을 쓰세요.`,ans:[nopunct(plain(l.jp)),nopunct(reading(l.jp))],show:l.jp,why:l.ko,sec:'청해',lv:c.lv};s.okNow?SRS.okWrong(q):SRS.addWrong(q,'conv')}window.DAY&&DAY.inc('listen');rerender(c)}}
function rerender(c){document.getElementById('cvb').innerHTML=body(c);after(c)}
window.convPage=function(){const id=(location.hash||'').split('/')[1];A().nav('conv');if(id==='_log')logPage();else if(id)page(id);else{CV=null;list()}};
document.getElementById('app').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!A())return;const c=CV&&byId(CV.id);
if(d.cvf){A().ui().cvf=d.cvf;A().saveUi();list();return}
if(d.cvp){const t=d.cvp,v=d.cvv||'N';if(d.cvslow){const u=A().ui(),r=u.rate;u.rate=Math.max(.5,(r||1)*.7);say([[v,t]]);setTimeout(()=>{u.rate=r},50)}else say(Array.from({length:+(d.cvr||1)},()=>[v,t]));return}
if(d.cvplay){IDB.get(d.cvplay).then(b=>{if(b)new Audio(URL.createObjectURL(b)).play();else b===undefined&&window.TOAST&&TOAST('녹음을 찾을 수 없어요.')}).catch(()=>{});return}
if(d.cvlogdel){saveLogs(logs().filter(x=>x.sid!==d.cvlogdel));IDB.delPrefix(d.cvlogdel+':').catch(()=>{});logPage();return}
if(d.cvlogclr){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='한 번 더 누르면 지워요';return}IDB.delPrefix('').catch(()=>{});if(d.cvlogclr==='all')saveLogs([]);else saveLogs(logs().map(x=>({...x,turns:(x.turns||[]).map(t=>({...t,rec:null}))})));logPage();return}
if(!c)return;
if(d.cvmode){CV.mode=d.cvmode;if(RPM.includes(d.cvmode))CV.rp=null;CV.ord=null;CV.bl=null;CV.d=null;page(c.id);window.scrollTo(0,0);return}
if(d.cvpath){CV.path=d.cvpath;CV.ord=null;CV.bl=null;CV.d=null;page(c.id);return}
if(d.cvrev!==undefined&&CV.rp){CV.rp.reveal[+d.cvrev]=1;rerender(c);return}
if(d.cvfskip&&CV.rp){const l=c.L[CV.rp.i];if(!l||l.s!=='m')return;const t=CV.rp.tried[CV.rp.i]||[];if(!t.length)wrongNote(c,l,CV.rp.i);turn(l,'',null,false,null);CV.rp.fb=null;missOn(c,l,'','');rerender(c);return}
if(d.cvfmodel&&CV.rp){const l=c.L[CV.rp.i];if(!l||l.s!=='m')return;CV.rp.fb=null;missOn(c,l,'','');rerender(c);return}
if(d.cvfsr&&CV.rp){const rp=CV.rp,l=c.L[rp.i];if(!l||l.s!=='m')return;if(!SPEECH.supported){rp.fb='이 브라우저는 음성 인식을 지원하지 않아요. 직접 써서 대답해 주세요.';rerender(c);return}
 rp.fb='🎤 듣고 있어요… 대답을 말하세요.';rerender(c);let recOn=false;if(opt().rec&&SPEECH.canRecord){try{await SPEECH.recStart();recOn=true}catch(e){}}
 try{const alts=await SPEECH.recognize();if(recOn){const blob=await SPEECH.recStopBlob();if(blob){const key=rp.sid+':'+rp.turns.length;try{await IDB.put(key,blob);rp.curRec=key}catch(e){}}}
  await SPEECH.ready(()=>{rp.fb='처음 한 번만 발음 비교용 사전을 받고 있어요…';rerender(c)});let best=alts[0],bv=-1;for(const h of alts){const v=Math.max(...l.o.filter(o=>o.ok).map(o=>SPEECH.sim(o.jp,h)));if(v>bv){bv=v;best=h}}freeJudge(c,best,'voice')}
 catch(err){if(recOn)await SPEECH.recStopBlob();rp.fb=E(SPEECH.srMsg(err));rerender(c)}return}
if(d.cvo){opt()[d.cvo]=!opt()[d.cvo];A().saveUi();page(c.id);return}
if(d.cvme){opt().me=d.cvme;A().saveUi();page(c.id);return}
if(d.cvall){say(dictLines(c).map(l=>[l.v,plain(l.jp)]));return}
if(d.cvkey!==undefined){const k=c.key[+d.cvkey];if(window.MY){const w=plain(k[0]);MY.add({w,r:KANA.k2h(reading(k[0]))!==w?reading(k[0]):'',m:k[1],src:'회화: '+c.t});b.textContent='✓ 저장했어요';b.disabled=true}return}
if(d.cva!==undefined&&CV.rp){rpAnswer(c,+d.cva);rerender(c);return}
if(d.cvagain){CV.rp=null;rerender(c);return}
if(d.cvsr&&CV.rp){const rp=CV.rp,l=c.L[rp.i];if(!l||l.s!=='m')return;
if(!SPEECH.supported){rp.srm='이 브라우저는 음성 인식을 지원하지 않아요. 보기를 눌러 대답해 주세요.';rerender(c);return}
rp.srm='🎤 듣고 있어요… 대답을 말하세요.';rerender(c);
try{const alts=await SPEECH.recognize();await SPEECH.ready(()=>{rp.srm='처음 한 번만 발음 비교용 사전을 받고 있어요…';rerender(c)});let best=-1,bs=0,heard=alts[0];const tried=rp.tried[rp.i]||[];
for(const h of alts)l.o.forEach((o,j)=>{if(tried.includes(j))return;const v=SPEECH.sim(o.jp,h);if(v>bs){bs=v;best=j;heard=h}});
if(best>=0&&bs>=.6){rp.srm=`알아들은 말: 「${E(heard)}」 → 「${E(plain(l.o[best].jp))}」로 판단했어요 (겹치는 정도 ${Math.round(bs*100)}%).`;rpAnswer(c,best,heard,'voice')}
else rp.srm=`알아들은 말: 「${E(heard)}」 — 보기 중 어느 것인지 알기 어려워요. 다시 말하거나 보기를 눌러 주세요.`}
catch(err){rp.srm=E(SPEECH.srMsg(err))}
rerender(c);return}
if(d.cvtk!==undefined){CV.ord.pick.push(+d.cvtk);CV.ord.res=null;rerender(c);return}
if(d.cvun!==undefined){CV.ord.pick.splice(+d.cvun,1);CV.ord.res=null;rerender(c);return}
if(d.cvordc){const s=CV.ord,l=oLines(c)[s.i];const got=s.pick.map(k=>plain(l.tok[k])).join(''),exp=l.tok.map(t=>plain(t)).join('');if(nopunct(got)===nopunct(exp)){s.res='ok';if(!s.miss){s.ok++;window.SRS&&SRS.okWrong(ordQ(c,l))}say([[opt().me,plain(model(l).jp)]])}else{if(!s.miss)window.SRS&&SRS.addWrong(ordQ(c,l),'conv');s.res='no';s.miss=true}rerender(c);return}
if(d.cvordh){const s=CV.ord,l=oLines(c)[s.i];if(!s.miss)window.SRS&&SRS.addWrong(ordQ(c,l),'conv');s.pick=l.tok.map((_,k)=>k);s.res='ok';s.miss=true;rerender(c);return}
if(d.cvordn){CV.ord.i++;rerender(c);return}
if(d.cvordre){CV.ord=null;rerender(c);return}
if(d.cvbls){submitInput(c,'?');return}
if(d.cvbln){CV.bl.i++;CV.bl.ans=null;rerender(c);return}
if(d.cvblre){CV.bl=null;rerender(c);return}
if(d.cvds){submitInput(c,'?');return}
if(d.cvdn){CV.d.i++;CV.d.ans=null;CV.d.played=0;rerender(c);return}
if(d.cvdre){CV.d=null;rerender(c);return}
});
if(/^#conv/.test(location.hash))window.dispatchEvent(new HashChangeEvent('hashchange'));
}
