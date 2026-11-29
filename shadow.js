// 말하기 도구(녹음·음성 인식) + 쉐도잉 화면
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);
const plain=s=>String(s).replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const np=s=>String(s||'').replace(/[、。！？!?,.・「」『』（）()\s　…～〜ー-]/g,'');

// ---------- 음성 인식 ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function recognize(){return new Promise((res,rej)=>{if(!SR)return rej('unsupported');const r=new SR();r.lang='ja-JP';r.interimResults=false;r.maxAlternatives=3;let done=false;
r.onresult=e=>{done=true;const alts=[...e.results[0]].map(a=>a.transcript);res(alts)};r.onerror=e=>{if(!done){done=true;rej(e.error||'error')}};r.onend=()=>{if(!done){done=true;rej('no-speech')}};try{r.start()}catch(e){rej('error')}})}
// 두 문장이 얼마나 겹치는지(0~1). 가나·한자 그대로 비교하고, 히라가나로 바꾼 것도 비교해서 더 높은 쪽
function lcs(a,b){a=[...a];b=[...b];const m=b.length;let prev=new Array(m+1).fill(0);for(let i=1;i<=a.length;i++){const cur=new Array(m+1).fill(0);for(let j=1;j<=m;j++)cur[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);prev=cur}return prev[m]}
function sim(target,heard){const k=window.KANA?KANA.k2h:(x=>x);const t=np(plain(target)),h=np(heard);if(!t||!h)return 0;const t2=k(t),h2=k(h);return Math.max(lcs(t,h),lcs(t2,h2))/Math.max(t.length,h.length)}
function markTarget(target,heard){const t=[...np(plain(target))],h=[...np(heard)];const n=t.length,m=h.length;const T=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=t[i]===h[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
let i=0,j=0,o='';while(i<n){if(j<m&&t[i]===h[j]){o+=E(t[i]);i++;j++}else if(j<m&&T[i][j+1]>=T[i+1][j])j++;else{o+=`<b class="dmiss">${E(t[i])}</b>`;i++}}return o}
// ---------- 발음(읽기)으로 바꿔 비교 ----------
// "食べる"와 "たべる", 조사 "は"(わ)·"へ"(え), 장음(とうきょう/トーキョー)을 같은 소리로 맞춰요.
const VOW={'あ':'あ','か':'あ','さ':'あ','た':'あ','な':'あ','は':'あ','ま':'あ','や':'あ','ら':'あ','わ':'あ','が':'あ','ざ':'あ','だ':'あ','ば':'あ','ぱ':'あ','ゃ':'あ','ぁ':'あ',
'い':'い','き':'い','し':'い','ち':'い','に':'い','ひ':'い','み':'い','り':'い','ぎ':'い','じ':'い','ぢ':'い','び':'い','ぴ':'い','ぃ':'い',
'う':'う','く':'う','す':'う','つ':'う','ぬ':'う','ふ':'う','む':'う','ゆ':'う','る':'う','ぐ':'う','ず':'う','づ':'う','ぶ':'う','ぷ':'う','ゅ':'う','ぅ':'う',
'え':'え','け':'え','せ':'え','て':'え','ね':'え','へ':'え','め':'え','れ':'え','げ':'え','ぜ':'え','で':'え','べ':'え','ぺ':'え','ぇ':'え',
'お':'お','こ':'お','そ':'お','と':'お','の':'お','ほ':'お','も':'お','よ':'お','ろ':'お','を':'お','ご':'お','ぞ':'お','ど':'お','ぼ':'お','ぽ':'お','ょ':'お','ぉ':'お'};
function canon(h){let o='';for(const c of h){if(c==='ー'){const v=VOW[o.slice(-1)];o+=v||''}else o+=c}return o.replace(/([おこそとのほもよろごぞどぼぽょ])う/g,'$1お').replace(/([えけせてねへめれげぜでべぺ])い/g,'$1え').replace(/を/g,'お').replace(/ぢ/g,'じ').replace(/づ/g,'ず')}
const k2h=s=>window.KANA?KANA.k2h(s):s;
function prons(text){const TK=window.__TK;if(!TK)return null;return TK.tokenize(String(plain(text)).replace(/[、。！？!?,.・「」『』（）()\s　…～〜-]/g,'')).map(t=>({s:t.surface_form,p:canon(k2h(t.pronunciation&&t.pronunciation!=='*'?t.pronunciation:(t.reading&&t.reading!=='*'?t.reading:t.surface_form)))}))}
async function ready(onWait){if(window.__TK)return true;if(!window.loadTokenizer)return false;try{if(!(window.tokenizerReady&&tokenizerReady())&&onWait)onWait();window.__TK=await Promise.race([loadTokenizer(),new Promise((_,r)=>setTimeout(()=>r('timeout'),90000))]);return true}catch(e){return false}}
function simP(target,heard){const a=prons(target),b=prons(heard);if(!a||!b)return sim(target,heard);const x=a.map(t=>t.p).join(''),y=b.map(t=>t.p).join('');if(!x||!y)return 0;return lcs(x,y)/Math.max(x.length,y.length)}
// 원문 단어별로 발음이 얼마나 들렸는지 표시해요(80% 미만이면 빨간색, 촉음·장음 하나 빠져도 표시돼요)
function markP(target,heard){const a=prons(target),b=prons(heard);if(!a||!b)return markTarget(target,heard);const T=[],own=[];a.forEach((t,i)=>{for(const c of t.p){T.push(c);own.push(i)}});const H=[...b.map(t=>t.p).join('')];
const n=T.length,m=H.length,D=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=T[i]===H[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
const hit=new Array(n).fill(0);let i=0,j=0;while(i<n&&j<m){if(T[i]===H[j]){hit[i]=1;i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
const ok=a.map(()=>[0,0]);T.forEach((_,k)=>{ok[own[k]][1]++;ok[own[k]][0]+=hit[k]});return a.map((t,k)=>ok[k][1]&&ok[k][0]/ok[k][1]<.8?`<b class="dmiss">${E(t.s)}</b>`:E(t.s)).join('')}
const SRMSG={unsupported:'이 브라우저는 음성 인식을 지원하지 않아요. (안드로이드·PC의 Chrome, Edge, iPhone Safari 최신 버전에서 돼요.) 대신 직접 입력해서 확인할 수 있어요.','not-allowed':'마이크 사용이 허용되지 않았어요. 브라우저 주소창의 자물쇠(사이트 설정)에서 마이크를 허용하거나, 직접 입력해서 확인해 주세요.','service-not-allowed':'이 기기에서는 음성 인식을 쓸 수 없어요. 직접 입력해서 확인해 주세요.','no-speech':'소리가 들리지 않았어요. 마이크 가까이에서 다시 말해 보세요.','network':'음성 인식에 인터넷 연결이 필요해요. 연결을 확인해 주세요.','audio-capture':'마이크를 찾지 못했어요.'};
const srMsg=e=>SRMSG[e]||'음성 인식이 중간에 멈췄어요. 다시 시도해 주세요.';

// ---------- 녹음 ----------
let REC=null;// {mr,chunks,stream}
async function recStart(){if(!navigator.mediaDevices||!window.MediaRecorder)throw'unsupported';const stream=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(stream);const chunks=[];mr.ondataavailable=e=>chunks.push(e.data);REC={mr,chunks,stream};mr.start()}
function recStop(){return new Promise(res=>{if(!REC)return res(null);const{mr,chunks,stream}=REC;mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||'audio/webm'}));REC=null;res(url)};mr.stop()})}
function recStopBlob(){return new Promise(res=>{if(!REC)return res(null);const{mr,chunks,stream}=REC;mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());REC=null;res(new Blob(chunks,{type:mr.mimeType||'audio/webm'}))};try{mr.stop()}catch(e){REC=null;res(null)}})}
window.SPEECH={supported:!!SR,recStopBlob,canRecord:!!(navigator.mediaDevices&&window.MediaRecorder),recognize,sim:(a,b)=>window.__TK?simP(a,b):sim(a,b),markTarget:(a,b)=>window.__TK?markP(a,b):markTarget(a,b),ready,canon,prons,srMsg,recStart,recStop};

// ---------- 쉐도잉 화면 ----------
let SH=null;let myUrls={};
function sources(){const ap=A(),lv=ap.getLV(),D=ap.LVD[lv];const out=[];
(D.LISTEN||[]).forEach((L,i)=>out.push({id:'l'+i,g:'청해 대본',t:L.t,lines:L.lines.map(([v,t])=>({v,jp:t}))}));
(window.CONV||[]).filter(c=>c.lv===lv).forEach(c=>out.push({id:'c_'+c.id,g:'회화',t:c.t,lines:c.L.filter(l=>l.s!=='j').map(l=>l.s==='n'?{v:l.v||c.v,jp:l.jp,ko:l.ko}:{v:'M2',jp:l.o.find(o=>o.ok).jp,ko:l.o.find(o=>o.ok).ko})}));
(D.READING||[]).forEach((P,i)=>{const s=plain(P.text).split(/(?<=[。！？])/).map(x=>x.trim()).filter(Boolean);if(s.length)out.push({id:'r'+i,g:'독해 지문',t:P.t,lines:s.map(x=>({v:'N',jp:x}))})});
return out}
const durOf=t=>Math.max(1.2,np(plain(t)).length*0.16/((A().ui().rate)||1));// 대략 읽는 시간(초)
function render(){const app=document.getElementById('app');A().nav('shadow');const src=sources();const u=A().ui();const sel=src.find(s=>s.id===u.shsrc)||src[0];
if(!sel){app.innerHTML='<div class="empty">이 레벨에는 아직 자료가 없어요.</div>';return}
const groups=[...new Set(src.map(s=>s.g))];
app.innerHTML=`<h1>쉐도잉 · 말하기</h1><p class="lead">문장을 듣고 바로 따라 말하는 연습이에요. 듣기 → 따라 말하기 → 내 목소리 녹음해서 원음과 비교 → 음성 인식으로 확인 순서로 해 보세요.</p>
<div class="box tip"><b>알아 두세요</b>녹음은 이 화면에서만 들을 수 있고 저장되지 않아요(다른 화면으로 가면 사라져요). 음성 인식은 브라우저 기능을 써서, 말한 소리가 브라우저 회사(예: Google·Apple)의 서버로 보내질 수 있어요. 인식 결과는 "브라우저가 알아들은 문장"이지 발음 점수가 아니에요.</div>
<p class="sub">자료 고르기 (${A().getLV()})</p>
<select class="field" id="shsel">${groups.map(g=>`<optgroup label="${E(g)}">${src.filter(s=>s.g===g).map(s=>`<option value="${s.id}"${s===sel?' selected':''}>${E(s.t)}</option>`).join('')}</optgroup>`).join('')}</select>
${window.rateHtml?rateHtml():''}
<div class="chips"><span class="sub">반복</span>${[1,2,3,5].map(n=>`<button class="chip${(u.shrep||2)===n?' on':''}" data-shrep="${n}">${n}번</button>`).join('')}<button class="chip${u.shtr!==false?' on':''}" data-shtr="1">글자 보기</button></div>
<div class="row"><button class="btn" data-shall="1">${SH&&SH.run?'■ 멈추기':'▶ 전체 쉐도잉 (듣고 → 따라 말할 시간)'}</button></div>
<div class="shl">${sel.lines.map((l,i)=>`<div class="shi${SH&&SH.cur===i?' on':''}" id="sh${i}"><div class="jp${u.shtr===false?' blur':''}">${R(l.jp)}</div>${l.ko&&u.shtr!==false?`<div class="sub">${E(l.ko)}</div>`:''}
<div class="row"><button class="say" data-shp="${i}">▶ 듣기</button>${SPEECH.canRecord?`<button class="say" data-shrec="${i}">${REC&&SH&&SH.recI===i?'■ 녹음 멈춤':'● 녹음'}</button>`:''}${myUrls[sel.id+':'+i]?`<button class="say" data-shmy="${i}">내 목소리</button><button class="say" data-shab="${i}">원음 → 내 목소리</button>`:''}<button class="say" data-shsr="${i}">🎤 말하고 확인</button></div>
<div class="shres" id="shr${i}"></div></div>`).join('')}</div>
${!SPEECH.supported?`<p class="note">이 브라우저는 음성 인식을 지원하지 않아요. "말하고 확인"을 누르면 직접 입력해서 비교할 수 있어요.</p>`:''}`;
const s=document.getElementById('shsel');s.onchange=()=>{stopAll();u.shsrc=s.value;A().saveUi();render()};SH=SH||{};SH.sel=sel}
function playLine(l,n,gap){const ap=A();const list=[];for(let k=0;k<n;k++)list.push([l.v,plain(l.jp)]);ap.playSeq(list)}
function stopAll(){if(SH){SH.run=false;clearTimeout(SH.tm)}try{speechSynthesis.cancel()}catch(e){}}
// 전체 쉐도잉: 문장을 읽고, 따라 말할 시간(문장 길이만큼)을 준 뒤 다음 문장
function runAll(){const sel=SH.sel,u=A().ui();SH.run=true;SH.cur=0;const step=()=>{if(!SH.run||SH.cur>=sel.lines.length){SH.run=false;SH.cur=null;render();return}const l=sel.lines[SH.cur];render();const el=document.getElementById('sh'+SH.cur);el&&el.scrollIntoView({block:'center',behavior:'smooth'});
try{speechSynthesis.cancel();const ut=new SpeechSynthesisUtterance(plain(l.jp).replace(/\s/g,''));ut.lang='ja-JP';ut.rate=.85*(u.rate||1);ut.onend=()=>{SH.tm=setTimeout(()=>{SH.cur++;step()},durOf(l.jp)*1000+600)};ut.onerror=ut.onend;speechSynthesis.speak(ut)}catch(e){SH.run=false}};step()}
async function check(i){const sel=SH.sel,l=sel.lines[i],box=document.getElementById('shr'+i);
const show=async heard=>{await ready(()=>{box.innerHTML='<p class="note">처음 한 번만 발음 비교용 사전(약 18MB)을 받고 있어요… 다음부터는 바로 돼요.</p>'});const p=Math.round(SPEECH.sim(l.jp,heard)*100);box.innerHTML=`<div class="box${p>=80?'':' tip'}"><b>알아들은 문장: <span class="jp">${E(heard)}</span></b>원문과 겹치는 정도 ${p}% ${p>=90?'· 아주 잘 알아들었어요':p>=70?'· 거의 맞아요':'· 빨간 부분을 다시 들어 보세요'}<br><span class="jp dline">${SPEECH.markTarget(l.jp,heard)}</span><br><span class="sub">${window.__TK?'한자·히라가나 표기와 상관없이 발음(읽기)으로 비교했어요. 빨간 단어가 잘 안 들린 부분이에요.':'글자로 비교했어요. 빨간 글자가 놓친 부분이에요.'}</span></div>`;window.DAY&&DAY.inc('speak')};
if(!SPEECH.supported){box.innerHTML=`<form class="shf"><input class="field jp" placeholder="말한 문장을 직접 써 보세요" lang="ja"><button class="btn">비교</button></form>`;box.querySelector('form').onsubmit=e=>{e.preventDefault();show(box.querySelector('input').value)};return}
box.innerHTML='<p class="note">🎤 듣고 있어요… 문장을 말하세요.</p>';
try{const alts=await recognize();await ready(()=>{box.innerHTML='<p class="note">처음 한 번만 발음 비교용 사전(약 18MB)을 받고 있어요…</p>'});const best=alts.reduce((a,b)=>SPEECH.sim(l.jp,b)>SPEECH.sim(l.jp,a)?b:a,alts[0]);show(best)}catch(e){box.innerHTML=`<p class="note">${E(srMsg(e))}</p><form class="shf"><input class="field jp" placeholder="말한 문장을 직접 써 보세요" lang="ja"><button class="btn">비교</button></form>`;box.querySelector('form').onsubmit=ev=>{ev.preventDefault();show(box.querySelector('input').value)}}}
window.shadowPage=()=>{stopAll();render()};
document.getElementById('app').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!SH||location.hash!=='#shadow')return;const d=b.dataset,u=A().ui(),sel=SH.sel;
if(d.shrep){u.shrep=+d.shrep;A().saveUi();render();return}
if(d.shtr){u.shtr=u.shtr===false;A().saveUi();render();return}
if(d.shall){if(SH.run){stopAll();render()}else runAll();return}
if(d.shp!==undefined){stopAll();playLine(sel.lines[+d.shp],u.shrep||2);return}
if(d.shrec!==undefined){const i=+d.shrec;if(REC){const url=await recStop();if(url){myUrls[sel.id+':'+SH.recI]=url}SH.recI=null;render();return}
try{stopAll();await recStart();SH.recI=i;render()}catch(err){document.getElementById('shr'+i).innerHTML=`<p class="note">${err==='unsupported'?'이 브라우저는 녹음을 지원하지 않아요.':'마이크를 쓸 수 없어요. 브라우저에서 마이크 사용을 허용해 주세요.'}</p>`}return}
if(d.shmy!==undefined){new Audio(myUrls[sel.id+':'+d.shmy]).play();return}
if(d.shab!==undefined){const i=+d.shab,l=sel.lines[i];stopAll();try{const ut=new SpeechSynthesisUtterance(plain(l.jp).replace(/\s/g,''));ut.lang='ja-JP';ut.rate=.85*(u.rate||1);ut.onend=()=>setTimeout(()=>new Audio(myUrls[sel.id+':'+i]).play(),400);speechSynthesis.speak(ut)}catch(err){}return}
if(d.shsr!==undefined){stopAll();check(+d.shsr);return}
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#shadow'){stopAll();if(REC)recStop();Object.values(myUrls).forEach(u=>URL.revokeObjectURL(u));myUrls={}}});
if(location.hash==='#shadow')window.dispatchEvent(new HashChangeEvent('hashchange'));
}
