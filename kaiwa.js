// 상황별 회화: 대화문 · 역할극 · 실전 · 문장 배열 · 빈칸 · 받아쓰기
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const plain=s=>String(s).replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const reading=s=>String(s).replace(/([一-龯々〆ヶ0-9]+)\{([^}]+)\}/g,'$2').replace(/​/g,'');
const nopunct=s=>s.replace(/[、。！？!?,.・「」（）()\s　…ー～]/g,'');
const MODES=[['study','대화문'],['role','역할극'],['order','문장 배열'],['blank','빈칸 채우기'],['dict','받아쓰기'],['real','실전 회화']];
const opt=()=>{const u=A().ui();return u.cv||(u.cv={tr:true,furi:true,me:'M2'})};
const rec=()=>{const u=A().ui();return u.cvd||(u.cvd={})};
const byId=id=>(window.CONV||[]).find(c=>c.id===id);
let CV=null;
const voiceOf=(c,l)=>l.s==='m'?opt().me:(l.v||c.v);
const whoOf=(c,l)=>l.s==='m'?'나':(l.who||c.npc);
const model=l=>l.o.find(o=>o.ok);
function say(list){window.playSeq&&playSeq(list)}
function bubble(c,l,jp,ko,extra){const me=l.s==='m',o=opt();return`<div class="bb ${me?'cme':'cnpc'}"><div class="bw">${E(whoOf(c,l))}</div><div class="bt"><p class="jp${o.furi?'':' nofuri'}">${R(jp)}</p>${o.tr&&ko?`<p class="sub">${E(ko)}</p>`:''}${extra||''}<span class="bbt"><button class="say" data-cvp="${E(plain(jp))}" data-cvv="${voiceOf(c,l)}">▶</button><button class="say" data-cvp="${E(plain(jp))}" data-cvv="${voiceOf(c,l)}" data-cvr="3">반복 3번</button></span></div></div>`}
function toolbar(){const o=opt();return`<div class="chips cvt"><button class="chip${o.tr?' on':''}" data-cvo="tr">번역</button><button class="chip${o.furi?' on':''}" data-cvo="furi">후리가나</button><span class="sub">내 목소리</span><button class="chip${o.me==='M2'?' on':''}" data-cvme="M2">남</button><button class="chip${o.me==='F2'?' on':''}" data-cvme="F2">여</button></div>${window.rateHtml?rateHtml():''}`}
// ---------- 목록 ----------
function list(){const app=document.getElementById('app');const u=A().ui();const f=u.cvf||A().getLV();const L=(window.CONV||[]).filter(c=>f==='all'||c.lv===f);const r=rec();
app.innerHTML=`<h1>상황별 회화</h1><p class="lead">대화문을 읽는 데서 끝나지 않고, 직접 대답을 골라 대화에 참여해요. 추천 순서: 대화문 → 역할극 → 문장 배열 → 빈칸 → 받아쓰기 → 실전 회화.</p>
<div class="chips">${['N5','N4','N3','N2','all'].filter(l=>l==='all'||(window.CONV||[]).some(c=>c.lv===l)).map(l=>`<button class="chip${f===l?' on':''}" data-cvf="${l}">${l==='all'?'전체':l}</button>`).join('')}</div>
<div class="path">${L.map((c,i)=>{const x=r[c.id];return`<a class="step${x&&x.real!=null?' done':''}" href="#conv/${c.id}"><span class="n">${x&&x.real!=null?'✓':i+1}</span><span><span class="h3">${E(c.t)} <span class="sub">${c.lv}</span></span><span class="p">${E(c.sit)}</span></span><span class="pct">${x?`${x.role!=null?'역할극 '+x.role+'%':''}${x.real!=null?' · 실전 '+x.real+'%':''}`:'시작하기'}</span></a>`}).join('')}</div>
<p class="note">회화 데이터는 레벨별 핵심 상황부터 만들었어요. 계속 늘려 갈 예정이에요.</p>`}
// ---------- 상황 화면 ----------
function page(id){const c=byId(id);if(!c)return list();if(!CV||CV.id!==id)CV={id,mode:'study'};const app=document.getElementById('app');
const head=`<p class="sub"><a href="#conv">← 회화 목록</a> · ${c.lv}</p><h1>${E(c.t)}</h1><p class="lead">${E(c.sit)} <span class="sub">나: ${E(c.me)} · 상대: ${E(c.npc)}</span></p>
<div class="chips cvm">${MODES.map(([k,t])=>`<button class="chip${CV.mode===k?' on':''}" data-cvmode="${k}">${t}</button>`).join('')}</div>${toolbar()}`;
app.innerHTML=head+`<div id="cvb">${body(c)}</div>`;after(c)}
function body(c){const m=CV.mode;
if(m==='study')return`<div class="row"><button class="btn" data-cvall="1">▶ 대화 전체 듣기</button></div><div class="chat">${c.L.map(l=>l.s==='n'?bubble(c,l,l.jp,l.ko):bubble(c,l,model(l).jp,model(l).ko,l.o.filter(o=>o.ok).slice(1).map(o=>`<p class="alt jp${opt().furi?'':' nofuri'}">또는 ${R(o.jp)}${opt().tr?` <span class="sub">${E(o.ko)}</span>`:''}</p>`).join(''))).join('')}</div>
<h2>핵심 표현</h2><div class="wl">${c.key.map((k,i)=>`<div class="wi"><div><span class="jp${opt().furi?'':' nofuri'}" style="font-size:18px">${R(k[0])}</span></div><div class="sub">${E(k[1])}</div><div class="row">${k[1]?`<button class="say" data-cvkey="${i}">+ 단어장에 저장</button>`:''}<button class="say" data-cvp="${E(plain(k[0]).replace(/[～・/]/g,' '))}" data-cvv="${c.v}">듣기</button></div></div>`).join('')}</div>
<div class="row" style="margin-top:12px"><button class="btn" data-cvmode="role">역할극 시작 →</button></div>`;
if(m==='role'||m==='real')return rpHtml(c);
if(m==='order')return orderHtml(c);
if(m==='blank')return blankHtml(c);
if(m==='dict')return dictHtml(c);return''}
function after(c){if((CV.mode==='role'||CV.mode==='real')&&CV.rp&&CV.rp.toPlay){const p=CV.rp.toPlay;CV.rp.toPlay=null;setTimeout(()=>say(p),250)}
if(CV.mode==='dict'&&CV.d&&!CV.d.played){CV.d.played=1;const l=dictLines(c)[CV.d.i];if(l)setTimeout(()=>say([[l.v,plain(l.jp)]]),250)}
const inp=document.getElementById('cvin');if(inp&&!CV.done)inp.focus();const fm=document.getElementById('cvform');if(fm)fm.onsubmit=e=>{e.preventDefault();submitInput(c,inp.value)}}
// ---------- 역할극·실전 ----------
function rpStart(c,real){CV.rp={real,i:0,log:[],first:0,total:c.L.filter(l=>l.s==='m').length,wrongNow:null,tried:{},mist:[],toPlay:null};advance(c)}
function advance(c){const rp=CV.rp;const q=[];while(rp.i<c.L.length&&c.L[rp.i].s==='n'){const l=c.L[rp.i];rp.log.push({l,jp:l.jp,ko:l.ko});q.push([voiceOf(c,l),plain(l.jp)]);rp.i++}
if(rp.i<c.L.length){const l=c.L[rp.i];if(!rp.order||rp.order.k!==rp.i)rp.order={k:rp.i,o:A().shuffle(l.o.map((_,j)=>j))}}
rp.toPlay=(rp.toPlay||[]).concat(q);if(rp.i>=c.L.length)finish(c)}
function finish(c){const rp=CV.rp;if(rp.saved)return;rp.saved=1;const p=Math.round(rp.first/Math.max(1,rp.total)*100);const r=rec();const x=r[c.id]||(r[c.id]={});x.d=Date.now();if(rp.real)x.real=Math.max(x.real||0,p);else x.role=Math.max(x.role||0,p);A().saveUi();window.DAY&&DAY.inc('conv')}
function rpHtml(c){if(!CV.rp||CV.rp.real!==(CV.mode==='real')){rpStart(c,CV.mode==='real')}const rp=CV.rp,o=opt();const hideAids=rp.real;
const chat=`<div class="chat">${rp.log.map(x=>`<div class="bb ${x.l.s==='m'?'cme':'cnpc'}${x.miss?' miss':''}"><div class="bw">${E(whoOf(c,x.l))}</div><div class="bt"><p class="jp${!hideAids&&o.furi?'':' nofuri'}">${R(x.jp)}</p>${!hideAids&&o.tr&&x.ko?`<p class="sub">${E(x.ko)}</p>`:''}${x.miss?`<p class="sub">실전에서 고른 답: ${E(plain(x.miss))}</p>`:''}<span class="bbt"><button class="say" data-cvp="${E(plain(x.jp))}" data-cvv="${voiceOf(c,x.l)}">▶</button></span></div></div>`).join('')}</div>`;
if(rp.i>=c.L.length){const p=Math.round(rp.first/Math.max(1,rp.total)*100);
return`${hideAids?'<p class="note">실전 회화: 번역·후리가나 없이 진행했어요. 아래에서 해설을 확인하세요.</p>':''}${chat}<div class="box${p>=80?'':' tip'}"><b>대화 완료! 처음에 맞힌 대답 ${rp.first} / ${rp.total} (${p}%)</b>${p===100?'완벽해요.':'틀린 대답은 오답노트에 들어갔어요.'}</div>
${rp.mist.length?`<h2>해설</h2>${rp.mist.map(m=>`<div class="box tip"><b>${E(m.ask)}</b>고른 답: <span class="jp">${E(plain(m.pick))}</span><br>${E(m.why)}<br>자연스러운 대답: <span class="jp">${R(m.model)}</span> <span class="sub">${E(m.ko)}</span></div>`).join('')}`:''}
<div class="row"><button class="btn" data-cvagain="1">다시 하기</button>${rp.real?'':'<button class="btn ghost" data-cvmode="real">실전 회화로 →</button>'}<button class="btn ghost" data-cvmode="order">문장 배열 →</button></div>`}
const l=c.L[rp.i];const ord=rp.order.o;const t=rp.tried[rp.i]||[];
return`${hideAids?'<p class="note">실전 회화: 번역·후리가나·힌트 없이 대화해요. 해설은 끝나고 볼 수 있어요.</p>':''}${chat}<div class="ask"><b>내 차례</b> ${E(l.ask)}</div>
<div class="opts one">${ord.map(j=>{const x=l.o[j];const bad=t.includes(j);return`<button data-cva="${j}" class="${bad?'wrong':''}" ${bad?'disabled':''}><span class="jp${!hideAids&&o.furi?'':' nofuri'}">${R(x.jp)}</span>${!hideAids&&o.tr?`<small>${E(x.ko)}</small>`:''}</button>`}).join('')}</div>
${window.SPEECH?`<div class="row"><button class="btn ghost" data-cvsr="1">🎤 말해서 대답하기</button></div>`:''}${rp.srm?`<p class="note">${rp.srm}</p>`:''}
${rp.wrongNow?`<div class="box tip"><b>다시 골라 보세요</b>${E(rp.wrongNow)}</div>`:''}
<div class="row"><button class="btn ghost" data-cvagain="1">처음부터</button></div>`}
function rpAnswer(c,j){const rp=CV.rp,l=c.L[rp.i],x=l.o[j];const t=rp.tried[rp.i]||(rp.tried[rp.i]=[]);
if(x.ok){if(!t.length)rp.first++;rp.log.push({l,jp:x.jp,ko:x.ko});rp.toPlay=[[voiceOf(c,l),plain(x.jp)]];rp.wrongNow=null;rp.i++;advance(c);return}
if(!t.length)wrongNote(c,l,rp.i);
if(rp.real){const m=model(l);rp.mist.push({ask:l.ask,pick:x.jp,why:x.why,model:m.jp,ko:m.ko});rp.log.push({l,jp:m.jp,ko:m.ko,miss:x.jp});rp.toPlay=[[voiceOf(c,l),plain(m.jp)]];rp.i++;advance(c);return}
t.push(j);rp.wrongNow=x.why}
function wrongNote(c,l,i){if(!window.SRS)return;const prev=[...c.L.slice(0,i)].reverse().find(z=>z.s==='n');const m=model(l);const wr=l.o.filter(o=>!o.ok);
SRS.addWrong({q:`<span class="sub">${E(c.t)}</span><br>${prev?R(prev.jp)+'<br>':''}<span class="sub">${E(l.ask)}</span>`,o:[m.jp,...wr.map(o=>o.jp)],a:0,why:wr.map(o=>o.why).join(' / '),sec:'회화',tk:null,lv:c.lv},'conv')}
// ---------- 문장 배열 ----------
const mLines=c=>c.L.filter(l=>l.s==='m');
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
function dictLines(c){return c.L.map(l=>l.s==='n'?{v:voiceOf(c,l),jp:l.jp,ko:l.ko}:{v:voiceOf(c,l),jp:model(l).jp,ko:model(l).ko})}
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
window.convPage=function(){const id=(location.hash||'').split('/')[1];A().nav('conv');if(id)page(id);else{CV=null;list()}};
document.getElementById('app').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!A())return;const c=CV&&byId(CV.id);
if(d.cvf){A().ui().cvf=d.cvf;A().saveUi();list();return}
if(d.cvp){const t=d.cvp,v=d.cvv||'N';if(d.cvslow){const u=A().ui(),r=u.rate;u.rate=Math.max(.5,(r||1)*.7);say([[v,t]]);setTimeout(()=>{u.rate=r},50)}else say(Array.from({length:+(d.cvr||1)},()=>[v,t]));return}
if(!c)return;
if(d.cvmode){CV.mode=d.cvmode;if(d.cvmode==='role'||d.cvmode==='real')CV.rp=null;page(c.id);window.scrollTo(0,0);return}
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
if(best>=0&&bs>=.6){rp.srm=`알아들은 말: 「${E(heard)}」 → 「${E(plain(l.o[best].jp))}」로 판단했어요 (겹치는 정도 ${Math.round(bs*100)}%).`;rpAnswer(c,best)}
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
