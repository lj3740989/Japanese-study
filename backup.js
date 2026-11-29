// 기록 관리: 백업(파일·코드), 가져오기(합치기·바꾸기), 되돌리기, 범위를 골라 초기화
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;
const MINE=/^(kaidan-|jp_)/;const SKIP=/^kaidan-(ping)$/;
function snapshot(){const all={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(MINE.test(k)&&!SKIP.test(k))all[k]=localStorage.getItem(k)}return all}
const J=s=>{try{return JSON.parse(s)}catch(e){return null}};
const size=all=>Object.entries(all).reduce((a,[k,v])=>a+k.length+(v||'').length,0)*2;// UTF-16 기준
const kb=n=>n>1048576?(n/1048576).toFixed(1)+'MB':Math.round(n/1024)+'KB';
// ---------- 합치기: 항목별로 "더 많이 공부한 쪽 / 더 최근 쪽"을 남겨요 ----------
const maxBy=(a,b,f)=>!a?b:!b?a:(f(b)>f(a)?b:a);
const MERGE={
'kaidan-st':(a,b)=>{const o={...a};for(const k in b)o[k]=maxBy(o[k],b[k],x=>(x.a||0)+(x.done?1e6:0));return o},
'kaidan-srs':(a,b)=>{const o={...a};for(const k in b)o[k]=maxBy(o[k],b[k],x=>x.last||0);return o},
'kaidan-srsmeta':(a,b)=>{const o={...a,...(b.day>(a.day||'')?b:{})};o.hist={...(a.hist||{})};for(const d in b.hist||{})o.hist[d]=Math.max(o.hist[d]||0,b.hist[d]);return o},
'kaidan-wrong':(a,b)=>{const m=new Map();for(const x of [...(a||[]),...(b||[])]){const y=m.get(x.id);m.set(x.id,y?{...maxBy(y,x,z=>z.at||0),cnt:Math.max(y.cnt||0,x.cnt||0)}:x)}return [...m.values()].sort((p,q)=>(q.at||0)-(p.at||0)).slice(0,400)},
'kaidan-my':(a,b)=>{const m=new Map();for(const x of [...(a||[]),...(b||[])]){const y=m.get(x.w);m.set(x.w,y?maxBy(y,x,z=>z.d||0):x)}return [...m.values()].sort((p,q)=>(q.d||0)-(p.d||0))},
'kaidan-log':(a,b)=>{const o={...a};for(const d in b){o[d]={...(o[d]||{})};for(const k in b[d])o[d][k]=Math.max(o[d][k]||0,b[d][k])}return o},
'kaidan-acc':(a,b)=>{const o={...a};for(const lv in b){o[lv]={...(o[lv]||{})};for(const s in b[lv])o[lv][s]=maxBy(o[lv][s],b[lv][s],x=>x.t||0)}return o},
'kaidan-cvlog':(a,b)=>{const m=new Map();[...(a||[]),...(b||[])].forEach(x=>m.set(x.sid,x));return [...m.values()].sort((p,q)=>q.d-p.d).slice(0,100)},
'kaidan-write':(a,b)=>{const m=new Map();for(const x of [...(a||[]),...(b||[])]){const y=m.get(x.id);m.set(x.id,!y||(x.u||0)>(y.u||0)?x:y)}return [...m.values()].sort((p,q)=>(q.u||0)-(p.u||0)).slice(0,500)},
'kaidan-sent':(a,b)=>{const m=new Map();for(const x of [...(a||[]),...(b||[])]){const y=m.get(x.id);m.set(x.id,!y||(x.u||0)>(y.u||0)?x:y)}return [...m.values()].sort((p,q)=>(q.d||0)-(p.d||0)).slice(0,1000)},
'kaidan-story':(a,b)=>({...(a||{}),...(b||{}),done:{...((a||{}).done||{}),...((b||{}).done||{})}}),
'kaidan-res':(a,b)=>{const o={...a};for(const k in b)o[k]=o[k]||b[k];return o},
'jp_news':(a,b)=>({...b,...a,done:{...(b.done||{}),...(a.done||{})}}),
'kaidan-ui':(a,b)=>{const o={...b,...a};// 설정은 지금 기기 것을 그대로 두고, 점수·기록만 합쳐요
  for(const k in b){if(/^mh/.test(k)){const m=new Map();[...(a[k]||[]),...(b[k]||[])].forEach(x=>m.set(x.d,x));o[k]=[...m.values()].sort((p,q)=>p.d-q.d).slice(-100)}
    else if(/^(mockBest|best_)/.test(k))o[k]=Math.max(a[k]??-1,b[k]);
    else if(k==='cvd'){o.cvd={...(b.cvd||{})};for(const id in a.cvd||{}){const x=a.cvd[id],y=o.cvd[id];o.cvd[id]=y?{d:Math.max(x.d||0,y.d||0),role:Math.max(x.role??-1,y.role??-1),real:Math.max(x.real??-1,y.real??-1)}:x;['role','real'].forEach(f=>{if(o.cvd[id][f]<0)delete o.cvd[id][f]})}}}
  return o}};
function merge(cur,inc){const out={...cur};for(const k in inc){if(!MINE.test(k))continue;if(!(k in cur)){out[k]=inc[k];continue}const f=MERGE[k];if(!f)continue;const a=J(cur[k]),b=J(inc[k]);if(a==null||b==null){continue}out[k]=JSON.stringify(f(a,b))}return out}
function write(all,replace){const before=snapshot();try{if(replace)Object.keys(before).forEach(k=>localStorage.removeItem(k));for(const k in all)if(MINE.test(k))localStorage.setItem(k,all[k]);return true}
  catch(e){// 실패하면 원래대로 되돌려요
    try{Object.keys(snapshot()).forEach(k=>localStorage.removeItem(k));for(const k in before)localStorage.setItem(k,before[k])}catch(e2){}return false}}
// ---------- 백업 만들기 ----------
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s))));
function pack(){return{app:'kaidan',v:2,at:new Date().toISOString(),all:snapshot()}}
function parse(text){text=String(text||'').trim();let o=null;
  if(text.startsWith('{')){o=J(text)}else{const t=text.replace(/\s/g,'');if(t.startsWith('KAIDAN2:'))o=dec(t.slice(8));else if(t.startsWith('KAIDAN1:')){const x=dec(t.slice(8));o={all:{'kaidan-st':JSON.stringify(x.st||{}),'kaidan-ui':JSON.stringify(x.ui||{}),'kaidan-res':JSON.stringify(x.r||{})}}}}
  if(!o||typeof o.all!=='object')throw 0;return o}
function summary(all){const g=k=>J(all[k]);const s=[];const c=g('kaidan-srs');if(c)s.push(`복습 카드 ${Object.keys(c).length}장`);const w=g('kaidan-wrong');if(w)s.push(`오답 ${w.length}개`);const m=g('kaidan-my');if(m)s.push(`내 단어 ${m.length}개`);const sc=g('kaidan-sent');if(sc&&sc.length)s.push(`문장 카드 ${sc.length}장`);const wr=g('kaidan-write');if(wr&&wr.length)s.push(`작문·일기 ${wr.length}편`);const l=g('kaidan-log');if(l)s.push(`학습한 날 ${Object.keys(l).length}일`);const u=g('kaidan-ui');if(u){const n=Object.keys(u).filter(k=>/^mh/.test(k)).reduce((a,k)=>a+(u[k]||[]).length,0);if(n)s.push(`모의고사 ${n}회`)}return s.join(' · ')||'기록 없음'}
function download(){const o=pack();const blob=new Blob([JSON.stringify(o)],{type:'application/json'});const a=document.createElement('a');const d=new Date();a.href=URL.createObjectURL(blob);a.download=`일본어계단-기록-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);markBackup()}
function markBackup(){const u=A().ui();u.lastBackup=Date.now();A().saveUi()}
// ---------- 초기화 범위 ----------
const SCOPES=[
['learn','퀴즈·복습 카드 기록','단어·한자·문법을 외운 진도, 복습 카드 일정',['kaidan-st','kaidan-srs','kaidan-srsmeta'],true],
['wrong','오답노트','틀린 문제 목록',['kaidan-wrong'],true],
['stats','학습 기록·통계','날짜별 학습량, 영역별 정답률',['kaidan-log','kaidan-acc'],true],
['scores','점수 기록','모의고사 응시 기록, 유형별 점수, 회화 완료, 독해·청해 완료 표시, 듣기 자료 표시',['kaidan-res'],true],
['cvlog','회화 기록·녹음','회화에서 한 대답 기록과 이 기기에 보관한 녹음',['kaidan-cvlog'],false],
['news','기사 읽기 기록','읽은 기사 표시',['jp_news'],false],
['my','내 단어장','직접 저장한 단어',['kaidan-my'],false],
['write','작문·일기','직접 쓴 작문과 일기',['kaidan-write'],false],
['sent','문장 카드','저장한 문장과 이야기 읽은 기록',['kaidan-sent','kaidan-story'],false],
['set','설정','레벨, 하루 목표, 음성 속도, 표시 설정',[],false]];
const SCORE_KEY=k=>/^(mh|mockBest|best_)/.test(k)||k==='cvd'||/^(read|listen)/.test(k);
function reset(sel){const u=J(localStorage.getItem('kaidan-ui'))||{};let keys=[];SCOPES.filter(s=>sel.includes(s[0])).forEach(s=>keys=keys.concat(s[3]));
  // 독해·청해 완료 표시는 kaidan-st 안에 있어서 점수 기록을 지우면 함께 지워요
  const before=snapshot();try{const st0=J(localStorage.getItem('kaidan-st'));keys.forEach(k=>localStorage.removeItem(k));
  if(sel.includes('learn')&&!sel.includes('scores')&&st0){const keep={};for(const k in st0)if(/^(read|listen)/.test(k))keep[k]=st0[k];localStorage.setItem('kaidan-st',JSON.stringify(keep))}
  if(sel.includes('scores')){for(const k of Object.keys(u))if(SCORE_KEY(k))delete u[k];const st=J(localStorage.getItem('kaidan-st'));if(st){for(const k of Object.keys(st))if(/^(read|listen)/.test(k))delete st[k];localStorage.setItem('kaidan-st',JSON.stringify(st))}}
  if(sel.includes('set')){const keep={};for(const k in u)if(SCORE_KEY(k)||k==='lastBackup')keep[k]=u[k];localStorage.setItem('kaidan-ui',JSON.stringify(keep))}else localStorage.setItem('kaidan-ui',JSON.stringify(u));
  if(sel.includes('cvlog')){try{indexedDB.deleteDatabase('kaidan-audio')}catch(e){}}
  return true}catch(e){write(before,true);return false}}
// ---------- 화면 ----------
let MODE=null;// 'code' | 'import' | 'reset'
window.backupHtml=function(){const all=snapshot(),u=A().ui();const last=u.lastBackup;const days=last?Math.floor((Date.now()-last)/86400000):null;let prev=null;try{prev=sessionStorage.getItem('kaidan-undo')}catch(e){}
return`<h2 id="bk">기록 관리</h2><p class="lead">진도는 이 기기의 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 기기를 바꾸면 사라지니 가끔 백업 파일을 받아 두세요.</p>
<div class="box"><b>지금 저장된 기록</b>${E(summary(all))}<br><span class="sub">사용 중인 저장 공간 약 ${kb(size(all))} (브라우저 한도는 보통 5MB) · ${last?`마지막 백업 ${days===0?'오늘':days+'일 전'}`:'아직 백업한 적 없음'}</span></div>
${prev?`<div class="box tip"><b>방금 가져오기 전 상태로 되돌릴 수 있어요</b><div class="row"><button class="btn ghost" data-bkundo="1">가져오기 취소(되돌리기)</button></div></div>`:''}
<div class="row"><button class="btn" data-bkdl="1">백업 파일 받기</button><button class="btn ghost" data-bkm="import">백업 가져오기</button><button class="btn ghost" data-bkm="code">기록 코드로 옮기기</button><button class="btn ghost" data-bkm="reset">기록 지우기</button></div>
<div id="bkbox">${box()}</div>`};
function box(){if(MODE==='code'){const code='KAIDAN2:'+enc(pack());return`<p class="sub">파일을 옮기기 어려울 때(폰↔컴퓨터) 이 코드를 복사해서 다른 기기의 "백업 가져오기"에 붙여 넣으세요.</p><textarea class="code" readonly id="bkcode">${E(code)}</textarea><div class="row"><button class="btn" data-bkcopy="1">복사하기</button></div><p class="note" id="bkmsg"></p>`}
if(MODE==='import')return`<div class="box"><b>백업 가져오기</b>백업 파일(.json)을 고르거나, 기록 코드(KAIDAN…)를 붙여 넣으세요.
<div class="row"><label class="btn ghost" style="cursor:pointer">파일 고르기<input type="file" id="bkfile" accept=".json,application/json" hidden></label></div>
<textarea class="code" id="bkin" placeholder="KAIDAN2:… 기록 코드를 붙여 넣거나 위에서 파일을 고르세요"></textarea>
<p class="sub">가져오는 방법</p><div class="chips"><button class="chip${(window._bkm||'merge')==='merge'?' on':''}" data-bkhow="merge">합치기 (추천)</button><button class="chip${window._bkm==='replace'?' on':''}" data-bkhow="replace">이 기기 기록을 바꾸기</button></div>
<p class="note">${(window._bkm||'merge')==='merge'?'합치기: 두 기기의 기록을 합쳐요. 같은 카드·문제는 더 최근에 공부한 쪽을, 점수는 더 높은 쪽을 남겨요. 이 기기의 설정은 그대로예요.':'바꾸기: 이 기기의 기록을 모두 지우고 가져온 기록으로 바꿔요.'}</p>
<div id="bkprev"></div><div class="row"><button class="btn" data-bkgo="1">가져오기</button></div><p class="note" id="bkmsg"></p></div>`;
if(MODE==='reset')return`<div class="box tip"><b>지울 기록 고르기</b>${SCOPES.map(([id,t,d,,on])=>`<label class="rsl"><input type="checkbox" data-rs="${id}"${on?' checked':''}> <span><b>${t}</b><br><span class="sub">${d}</span></span></label>`).join('')}
<p class="note">지운 기록은 되돌릴 수 없어요. 먼저 백업 파일을 받아 두는 게 안전해요.</p><div class="row"><button class="btn" data-bkrs="1">고른 기록 지우기</button></div><p class="note" id="bkmsg"></p></div>`;return''}
function rerender(){const b=document.getElementById('bkbox');if(b)b.innerHTML=box();bindFile()}
function bindFile(){const f=document.getElementById('bkfile');if(f)f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{document.getElementById('bkin').value=r.result;preview()};r.readAsText(file)};const t=document.getElementById('bkin');if(t)t.oninput=preview}
function preview(){const t=document.getElementById('bkin'),p=document.getElementById('bkprev');if(!t||!p)return;try{const o=parse(t.value);p.innerHTML=`<p class="sub">가져올 기록${o.at?` (${new Date(o.at).toLocaleString('ko-KR')})`:''}: ${E(summary(o.all))}</p>`}catch(e){p.innerHTML=t.value.trim()?'<p class="note">백업 내용을 읽을 수 없어요. 파일이나 코드가 잘렸는지 확인해 주세요.</p>':''}}
function msg(m){const e=document.getElementById('bkmsg');if(e)e.textContent=m}
function finish(text){try{sessionStorage.setItem('kaidan-msg',text)}catch(e){}location.hash='review';location.reload()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!A())return;
if(d.bkdl){try{download();A().saveUi&&0;window.TOAST&&TOAST('백업 파일을 받았어요. 안전한 곳에 보관하세요.')}catch(err){window.TOAST&&TOAST('파일을 만들지 못했어요. "기록 코드로 옮기기"를 써 주세요.')}window.reviewHub&&reviewHub();return}
if(d.bkm){MODE=MODE===d.bkm?null:d.bkm;rerender();return}
if(d.bkhow){window._bkm=d.bkhow;const v=(document.getElementById('bkin')||{}).value;rerender();if(v){document.getElementById('bkin').value=v;preview()}return}
if(d.bkcopy){const ta=document.getElementById('bkcode');ta.select();const ok=()=>{msg('복사했어요.');markBackup()};try{navigator.clipboard.writeText(ta.value).then(ok,()=>{try{document.execCommand('copy');ok()}catch(err){msg('자동 복사가 안 돼요. 코드를 길게 눌러 복사해 주세요.')}})}catch(err){try{document.execCommand('copy');ok()}catch(e2){}}return}
if(d.bkgo){let o;try{o=parse(document.getElementById('bkin').value)}catch(err){msg('백업 내용을 읽을 수 없어요. 파일이나 코드가 잘렸는지 확인해 주세요.');return}
  const how=window._bkm||'merge';if(how==='replace'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='한 번 더 누르면 이 기기 기록이 바뀌어요';return}
  const cur=snapshot();try{sessionStorage.setItem('kaidan-undo',JSON.stringify(cur))}catch(err){}
  const next=how==='merge'?merge(cur,o.all):o.all;if(!write(next,true)){msg('저장 공간이 부족해서 가져오지 못했어요. 기기 기록은 그대로예요.');return}
  finish(how==='merge'?'기록을 합쳤어요. '+summary(snapshot()):'가져온 기록으로 바꿨어요. '+summary(snapshot()));return}
if(d.bkundo){let prev=null;try{prev=JSON.parse(sessionStorage.getItem('kaidan-undo'))}catch(err){}if(!prev)return;if(write(prev,true)){try{sessionStorage.removeItem('kaidan-undo')}catch(err){}finish('가져오기 전 상태로 되돌렸어요.')}return}
if(d.bkrs){const sel=[...document.querySelectorAll('[data-rs]')].filter(x=>x.checked).map(x=>x.dataset.rs);if(!sel.length){msg('지울 기록을 하나 이상 골라 주세요.');return}
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent=`한 번 더 누르면 ${sel.length}가지 기록을 지워요`;return}
  if(reset(sel))finish('고른 기록을 지웠어요: '+SCOPES.filter(s=>sel.includes(s[0])).map(s=>s[1]).join(', '));else msg('지우지 못했어요. 다시 시도해 주세요.');return}
});
document.addEventListener("click",()=>setTimeout(bindFile,0));
window.BACKUP={merge,parse,pack,reset,snapshot,write,summary};
// 새로고침 뒤 결과 안내
window.addEventListener('load',()=>{try{const m=sessionStorage.getItem('kaidan-msg');if(m){sessionStorage.removeItem('kaidan-msg');setTimeout(()=>window.TOAST&&TOAST('✓ '+E(m)),300)}}catch(e){}});
if(location.hash==='#review')window.dispatchEvent(new HashChangeEvent('hashchange'));
}
