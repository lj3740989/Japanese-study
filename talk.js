// 말투 비교: 같은 말을 반말·정중체·경어로 비교하고, 말투 고르기 퀴즈를 해요.
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=()=>window.APP;const R=s=>window.ruby?ruby(s):E(s);const P=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/​/g,'');
const KEYS=['casual','polite','keigo'],LVO=['N5','N4','N3','N2'];
const NAME={casual:'반말',polite:'정중체',keigo:'경어'};
const WHO={casual:'친구·가족·아주 친한 사이',polite:'처음 만난 사람·동료·선생님·가게에서 손님으로',keigo:'손님·면접관·거래처·윗사람에게 격식 있게'};
const items=()=>window.TALK||[];
let Q=null,furi=true;
function lvf(){const u=A().ui();return u.tkf||'all'}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cardHtml(x){const S=window.SCENE;return`<div class="tkcard">
<div class="tkh">${S?`<span class="tkth">${S.sceneSvg(x.sc)}</span>`:''}<div><b>${E(x.ko)}</b> <span class="sub">${x.lv}</span>${x.kk?` <span class="sub">· 경어 종류: ${E(x.kk)}</span>`:''}</div></div>
${KEYS.map((k,i)=>x.f[i]?`<div class="tkrow"><span class="regb r-${k}">${NAME[k]}</span><span class="jp tkjp">${R(x.f[i])}</span><button class="btn ghost sm" data-tksay="${x.id}|${i}" aria-label="듣기">▶</button></div>`:'').join('')}
<p class="note">${E(x.note)}</p></div>`}
function listPage(){const app=document.getElementById('app');A().nav('talk');const f=lvf();const L=items().filter(x=>f==='all'||x.lv===f);
  app.innerHTML=`<h1>말투 비교 <span class="sub">반말 · 정중체 · 경어</span></h1>
<p class="lead">같은 말이라도 상대에 따라 말투가 달라져요. 회화의 등장인물 카드에도 그 사람에게 쓸 말투가 적혀 있어요.</p>
<div class="box"><b>세 가지 말투</b>${KEYS.map(k=>`<div class="tkrow"><span class="regb r-${k}">${NAME[k]}</span><span>${WHO[k]}</span></div>`).join('')}
<p class="note">경어 중 존경어는 상대의 행동을 높이고(いらっしゃる・召し上がる), 겸양어는 내 행동을 낮춰요(伺う・申す・いたす).</p></div>
<div class="row"><button class="btn" data-tkquiz="1">말투 퀴즈</button><button class="btn ghost" data-tkfuri="1">${furi?'후리가나 끄기':'후리가나 켜기'}</button></div>
<div class="chips">${['all',...LVO].map(l=>`<button class="chip${f===l?' on':''}" data-tkf="${l}">${l==='all'?'전체':l}</button>`).join('')}</div>
<div class="tklist${furi?'':' nofuri'}">${L.map(cardHtml).join('')}</div>`}
// 문제 만들기: (1) 이 말은 어떤 말투? (2) 이 사람에게 말할 때 가장 자연스러운 것은?
function makeQuiz(){const f=lvf();let pool=items().filter(x=>f==='all'||x.lv===f);if(pool.length<4)pool=items();const qs=[];
  shuffle(pool).slice(0,10).forEach((x,n)=>{const avail=KEYS.map((k,i)=>x.f[i]?i:-1).filter(i=>i>=0);
    if(n%2===0){const i=avail[Math.floor(Math.random()*avail.length)];qs.push({t:'kind',x,i,o:avail.map(j=>NAME[KEYS[j]]),a:avail.indexOf(i)})}
    else{const toK=Math.random()<.5?'casual':'keigo';const ix=KEYS.indexOf(toK);if(!x.f[ix]){qs.push({t:'kind',x,i:0,o:avail.map(j=>NAME[KEYS[j]]),a:avail.indexOf(0)});return}
      const cast=toK==='casual'?(Math.random()<.5?'friend_f':'friend_m'):(['client','interviewer'][Math.floor(Math.random()*2)]);
      const ord=shuffle(avail);qs.push({t:'to',x,cast,toK,o:ord.map(j=>x.f[j]),ix:ord,a:ord.indexOf(ix)})}});
  return{qs,k:0,ok:0,ans:null}}
function quizPage(){const app=document.getElementById('app');A().nav('talk');const S=window.SCENE;
  if(Q.k>=Q.qs.length){app.innerHTML=`<h1>말투 퀴즈 결과</h1><div class="box"><b>${Q.ok} / ${Q.qs.length}</b>${Q.ok===Q.qs.length?'모두 맞혔어요.':'틀린 문제는 오답노트에 들어갔어요.'}</div><div class="row"><button class="btn" data-tkquiz="1">다시 하기</button><a class="btn ghost" href="#talk">말투 비교로</a></div>`;return}
  const q=Q.qs[Q.k],x=q.x,done=Q.ans!=null;
  const stem=q.t==='kind'?`<p class="sub">이 말은 어떤 말투일까요? (${E(x.ko)})</p><p class="jp tkbig">${R(x.f[q.i])}</p>`
   :`<div class="tkto">${S?S.avatar(q.cast,72):''}<div><b class="jp">${S?S.CAST[q.cast].n:''}</b> <span class="sub">${S?S.CAST[q.cast].ko:''}</span><p class="sub">이 사람에게 "${E(x.ko)}"라고 말할 때 가장 자연스러운 것은?</p></div></div>`;
  app.innerHTML=`<p class="sub"><a href="#talk">← 말투 비교</a> · ${Q.k+1} / ${Q.qs.length}</p>${stem}
<div class="opts">${q.o.map((o,i)=>`<button class="opt jp${done?(i===q.a?' right':(i===Q.ans?' wrong':'')):''}" data-tkans="${i}"${done?' disabled':''}>${q.t==='kind'?E(o):R(o)}</button>`).join('')}</div>
${done?`<div class="box${Q.ans===q.a?'':' tip'}"><b>${Q.ans===q.a?'정답이에요.':'아쉬워요.'}</b>${q.t==='to'?`${q.toK==='casual'?'친구에게는 반말이 자연스러워요. 정중체나 경어는 거리감이 느껴져요.':'면접관·거래처에게는 경어를 써요. 반말은 실례, 정중체만으로는 조금 가벼워요.'}<br>`:''}${E(x.note)}</div>${cardHtml(x)}<div class="row"><button class="btn" data-tknext="1">${Q.k+1<Q.qs.length?'다음':'결과 보기'}</button></div>`:''}`}
function sayIdx(id,i){const x=items().find(y=>y.id===id);if(x&&x.f[i])A().say(P(x.f[i]))}
window.talkPage=function(){if(Q&&(location.hash||'').startsWith('#talk/quiz'))quizPage();else{Q=null;listPage()}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-tkf],[data-tkquiz],[data-tkfuri],[data-tksay],[data-tkans],[data-tknext]');if(!b||!(location.hash||'').startsWith('#talk'))return;const d=b.dataset;
  if(d.tkf){const u=A().ui();u.tkf=d.tkf;A().saveUi();listPage();return}
  if(d.tkfuri){furi=!furi;listPage();return}
  if(d.tksay){const[id,i]=d.tksay.split('|');sayIdx(id,+i);return}
  if(d.tkquiz){Q=makeQuiz();if(location.hash==='#talk/quiz')quizPage();else location.hash='talk/quiz';return}
  if(d.tkans!=null&&Q&&Q.ans==null){const i=+d.tkans,q=Q.qs[Q.k];Q.ans=i;const ok=i===q.a;if(ok)Q.ok++;
    window.DAY&&DAY.inc('drill');
    if(window.SRS){const wq={q:q.t==='kind'?`[말투] ${q.x.f[q.i]}`:`[말투] ${q.x.ko} → ${window.SCENE?SCENE.CAST[q.cast].ko:''}에게`,o:q.o,a:q.a,why:q.x.note,sec:'말투',tk:null,lv:q.x.lv};ok?SRS.okWrong(wq):SRS.addWrong(wq,'talk')}
    quizPage();return}
  if(d.tknext&&Q){Q.k++;Q.ans=null;quizPage();window.scrollTo(0,0);return}});
if((location.hash||'').startsWith('#talk'))window.talkPage();
}
