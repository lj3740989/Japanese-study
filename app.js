{
// ---------- 데이터 정리 ----------
const kanaItems=(G,mod)=>G.flatMap((g,gi)=>g[1].map(x=>({id:x[0],jp:x[0],ro:x[1],ko:x[2],mn:x[3],w:x[4],wk:x[5],g:gi,say:x[0]})));
const readOf=s=>{const m=/\(([^,]+),\s*([^)]+)\)/.exec(s);return m?{w:s.split('(')[0],r:m[1],k:m[2]}:{w:s,r:'',k:''}};
const MODS={
hira:{name:'히라가나',short:'あ 히라가나',desc:'일본어의 기본 글자 46자',groups:HIRA,items:kanaItems(HIRA),kind:'kana'},
kata:{name:'가타카나',short:'ア 가타카나',desc:'외래어에 쓰는 글자 46자',groups:KATA,items:kanaItems(KATA),kind:'kana'},
daku:{name:'탁음·반탁음',short:'が 탁음',desc:'゛와 ゜가 붙은 글자 25자',groups:DAKU,items:kanaItems(DAKU),kind:'kana'},
yoon:{name:'요음',short:'きゃ 요음',desc:'작은 ゃゅょ가 붙는 소리 33개',groups:YOON,items:kanaItems(YOON),kind:'kana'},
};
const mkVocab=(V,lv)=>{const items=V.flatMap((c,ci)=>c[1].trim().split('\n').map(l=>{const[a,b,m]=l.split('|');return{id:a+'|'+b,jp:a,read:b,ko:m,g:ci,say:(b||a).replace(/～/g,'').split('・')[0]}}));return{name:lv+' 단어',short:'語 단어',desc:`${lv==='N5'?'생활 필수':lv+'에 새로 나오는'} 단어 ${items.length}개`,groups:V,kind:'vocab',items,lv}};
const mkKanji=(K,lv)=>{const items=K.flatMap((c,ci)=>c[1].trim().split('\n').map(l=>{const[k,ko,on,kun,ex]=l.split('|');const e=readOf(ex);return{id:k,jp:k,ko,on,kun,ex:e,g:ci,say:e.r||k}}));return{name:lv+' 한자',short:'字 한자',desc:`${lv} 한자 ${items.length}자, 한국 한자음과 연결`,groups:K,kind:'kanji',items,lv}};
const mkGrammar=(G,lv)=>{const items=G.flatMap((c,ci)=>c[1].map(o=>({id:o.t,jp:o.t,ko:o.m,o,g:ci,say:o.ex[0][1]})));return{name:lv+' 문법',short:'文 문법',desc:`${lv==='N5'?'기초':lv} 문법 ${items.length}개, 예문과 함께`,groups:G,kind:'grammar',items,lv}};
MODS.vocab=mkVocab(VOCAB,'N5');MODS.kanji=mkKanji(KANJI,'N5');MODS.grammar=mkGrammar(GRAMMAR,'N5');
const LVD={N5:{READING,LISTEN,GQ,KYOMI,HYOKI,BUNMYAKU,IIKAE,NARABE,BUNSHO,CHUBUN,JOHO,HATSUWA,SOKUJI,YOHO:[]}};
if(window.N4&&N4.VOCAB){MODS.vocab4=mkVocab(N4.VOCAB,'N4');MODS.kanji4=mkKanji(N4.KANJI,'N4');MODS.grammar4=mkGrammar(N4.GRAMMAR,'N4');LVD.N4=N4}
if(window.N3&&N3.VOCAB){MODS.vocab3=mkVocab(N3.VOCAB,'N3');MODS.kanji3=mkKanji(N3.KANJI,'N3');MODS.grammar3=mkGrammar(N3.GRAMMAR,'N3');LVD.N3=N3}
if(window.N2&&N2.VOCAB){MODS.vocab2=mkVocab(N2.VOCAB,'N2');MODS.kanji2=mkKanji(N2.KANJI,'N2');MODS.grammar2=mkGrammar(N2.GRAMMAR,'N2');LVD.N2=N2}
if(window.N1&&N1.VOCAB){MODS.vocab1=mkVocab(N1.VOCAB,'N1');MODS.kanji1=mkKanji(N1.KANJI,'N1');MODS.grammar1=mkGrammar(N1.GRAMMAR,'N1');LVD.N1=N1}
// 정답 번호(a)가 없는 문제는 첫 번째 보기가 정답이에요. 모든 단계 자료에 기본값을 채워요.
for(const L of [...Object.values(LVD),...['N1','N2','N3','N4','N5'].flatMap(l=>window[l+'MOCK']||[])])for(const k in L){const arr=L[k];if(Array.isArray(arr))arr.forEach(x=>{if(!x||typeof x!=='object'||Array.isArray(x))return;if(x.o&&x.a===undefined)x.a=0;if(Array.isArray(x.qs))x.qs.forEach(q=>{if(q&&q.o&&q.a===undefined)q.a=0})})}
const LEVELS=Object.keys(LVD);
const ORDERS={N5:['hira','kata','daku','yoon','vocab','kanji','grammar'],N4:['vocab4','kanji4','grammar4'],N3:['vocab3','kanji3','grammar3'],N2:['vocab2','kanji2','grammar2'],N1:['vocab1','kanji1','grammar1']};
const LVNOTE={N5:'가나도 모르는 상태에서 N5 합격까지, 이 계단 하나로',N4:'N5 다음 계단: 일상 회화와 짧은 글을 이해하는 N4',N3:'초급과 상급을 잇는 다리: 일상의 글과 자연스러운 속도의 회화를 이해하는 N3',N2:'일본 대학·회사 생활의 기본: 신문 기사와 뉴스를 이해하는 N2',N1:'가장 높은 계단: 논리적인 평론과 자연스러운 속도의 강의·뉴스를 이해하는 N1 (첫 버전, 계속 다듬는 중)'};
// 레벨별 채점: 구분(섹션)·합격점·최소점·실전 시간
const SCORE={N5:{pass:80,parts:[['언어지식(문자·어휘·문법)·독해',['문자·어휘','문법','독해'],120,38],['청해',['청해'],60,19]]},N4:{pass:90,parts:[['언어지식(문자·어휘·문법)·독해',['문자·어휘','문법','독해'],120,38],['청해',['청해'],60,19]]},N3:{pass:95,parts:[['언어지식(문자·어휘·문법)',['문자·어휘','문법'],60,19],['독해',['독해'],60,19],['청해',['청해'],60,19]]},N2:{pass:90,parts:[['언어지식(문자·어휘·문법)',['문자·어휘','문법'],60,19],['독해',['독해'],60,19],['청해',['청해'],60,19]]},N1:{pass:100,parts:[['언어지식(문자·어휘·문법)',['문자·어휘','문법'],60,19],['독해',['독해'],60,19],['청해',['청해'],60,19]]}};
const GLEAD={N5:'일본어 어순은 한국어와 거의 같아요. 조사와 끝맺음만 익히면 바로 문장을 만들 수 있어요.',N4:'N4는 동사 활용(가능·수동·사역·조건)이 핵심이에요. 한국어에도 비슷한 표현이 많으니 예문을 소리 내어 읽어 보세요.',N3:'N3부터는 비슷한 뜻의 문형을 구별하는 게 핵심이에요. 뜻만 외우지 말고 앞에 오는 형태(접속)와 쓰이는 상황을 같이 보세요.',N2:'N2는 글말·딱딱한 표현이 많아요. 한국어 한자어와 연결되는 표현이 많으니 예문으로 느낌을 익히세요.',N1:'N1은 문형 자체보다 "어떤 장면에서 쓰는 말인가"가 핵심이에요. 편지·연설·뉴스 같은 격식 표현이 많으니, 뜻과 함께 앞뒤에 오는 말(명사·사전형·의지형)과 좋은/나쁜 뉘앙스를 같이 외우세요.'};
for(const k in MODS){MODS[k].by=Object.fromEntries(MODS[k].items.map(i=>[i.id,i]))}
const PAIRS={
hira:[[['さ','ち'],'좌우가 반대예요. さ는 아래가 왼쪽으로 열리고, ち는 오른쪽으로 둥글게 돌아요.'],[['ぬ','め'],'끝에 작은 고리가 있으면 ぬ(누), 없으면 め(메).'],[['わ','れ','ね'],'왼쪽은 똑같아요. 끝이 둥글면 わ, 튕기면 れ, 고리가 있으면 ね.'],[['る','ろ'],'고리 있으면 る(루), 없으면 ろ(로).'],[['は','ほ'],'오른쪽 가로줄이 하나면 は, 둘이면 ほ.'],[['き','さ'],'가로줄이 두 개면 き, 하나면 さ.'],[['い','り'],'い는 두 줄이 비슷한 길이, り는 오른쪽이 길게 내려가요.'],[['こ','に'],'こ 왼쪽에 세로 막대가 붙으면 に.'],[['う','ら'],'위가 점이면 う, 짧은 비스듬한 획이면 ら.'],[['ま','も'],'ま는 가로줄 아래 고리, も는 세로줄이 위로 뚫고 올라가요.']],
kata:[[['シ','ツ'],'シ는 점이 왼쪽에 위아래로, 마지막 획은 아래에서 위로. ツ는 점이 위에 나란히, 마지막 획은 위에서 아래로.'],[['ソ','ン'],'ソ는 획이 위에서 아래로(세로에 가까움), ン은 아래에서 위로(가로에 가까움).'],[['ク','タ','ケ'],'ク 안에 획이 하나 더 있으면 タ. ケ는 위가 열려 있어요.'],[['ウ','ワ','フ'],'점이 있으면 ウ, 왼쪽 세로가 있으면 ワ, 둘 다 없으면 フ.'],[['コ','ユ','ロ'],'コ는 왼쪽이 열림, ユ는 위가 열림, ロ는 닫힌 네모.'],[['チ','テ'],'チ는 첫 획이 비스듬히 기울고, テ는 위가 평평한 가로줄 두 개.'],[['ス','ヌ'],'ヌ는 가운데에 짧은 획이 하나 더 있어요.'],[['ア','マ'],'ア는 아래 획이 왼쪽으로 길게 뻗고, マ는 작은 점 같은 획으로 끝나요.']]
};
// ---------- 저장 ----------
let st={};try{st=JSON.parse(localStorage.getItem('kaidan-st')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('kaidan-st',JSON.stringify(st))}catch(e){}};
const key=(m,id)=>m+':'+id;
const S=(m,id)=>st[key(m,id)]||(st[key(m,id)]={a:0,c:0,w:1});
// 외움(2): 복습 카드 단계가 암기 완료 이상(srs.js stage 참고). 학습 중(1): 퀴즈에서 한 번이라도 맞힘
const mastery=(m,id)=>{if(window.SRS&&SRS.learned(m+':'+id))return 2;const s=st[key(m,id)];return s&&s.c?1:0};
const prog=m=>{const it=MODS[m].items;const d=it.filter(i=>mastery(m,i.id)===2).length;return{d,t:it.length,p:Math.round(d/it.length*100)}};
let ui={};try{ui=JSON.parse(localStorage.getItem('kaidan-ui')||'{}')}catch(e){}
// 날짜별 학습 기록(최근 200일)과 레벨·영역별 정답률
const tday=(t)=>{const d=t?new Date(t):new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let LOG={},ACC={};try{LOG=JSON.parse(localStorage.getItem('kaidan-log')||'{}')}catch(e){}try{ACC=JSON.parse(localStorage.getItem('kaidan-acc')||'{}')}catch(e){}
const DAY={get:k=>((LOG[tday()]||{})[k]||0),
inc(k,n=1){const t=tday(),o=LOG[t]||(LOG[t]={});o[k]=(o[k]||0)+n;const ks=Object.keys(LOG).sort();if(ks.length>200)ks.slice(0,ks.length-200).forEach(x=>delete LOG[x]);try{localStorage.setItem('kaidan-log',JSON.stringify(LOG))}catch(e){}},
acc(lv,sec,ok){if(!sec)return;const L=ACC[lv]||(ACC[lv]={}),a=L[sec]||(L[sec]={c:0,t:0,r:[]});a.t++;if(ok)a.c++;a.r.push(ok?1:0);if(a.r.length>50)a.r.shift();try{localStorage.setItem('kaidan-acc',JSON.stringify(ACC))}catch(e){}},
reload(){try{LOG=JSON.parse(localStorage.getItem('kaidan-log')||'{}')}catch(e){LOG={}}try{ACC=JSON.parse(localStorage.getItem('kaidan-acc')||'{}')}catch(e){ACC={}}},
log:()=>LOG,accs:()=>ACC,tday};
window.DAY=DAY;
const saveUi=()=>{try{localStorage.setItem('kaidan-ui',JSON.stringify(ui))}catch(e){}};
let LV=LVD[ui.lv]?ui.lv:'N5';
const D=()=>LVD[LV],ORD=()=>ORDERS[LV];
const PK=p=>LV==='N5'?p:p+LV;
const MB=()=>LV==='N5'?'mockBest':'mockBest'+LV;
// ---------- 음성 ----------
const synth=window.speechSynthesis;let voices=[];
const RATE=()=>(MK&&MK.full)?1:(ui.rate||1);
const rateHtml=()=>`<div class="chips rate"><span class="sub">음성 속도</span>${[.5,.75,1,1.25].map(r=>`<button class="chip${(ui.rate||1)===r?' on':''}" data-rate="${r}">${r}배</button>`).join('')}</div>`;
try{const lv=()=>{voices=synth.getVoices().filter(v=>/^ja/i.test(v.lang))};lv();synth.onvoiceschanged=lv}catch(e){}
function say(t){try{if(!synth)throw 0;synth.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\s/g,''));u.lang='ja-JP';u.rate=.8*RATE();if(voices[0])u.voice=voices[0];synth.speak(u)}catch(e){const n=document.getElementById('snd');if(n)n.textContent='이 기기에서는 음성 재생이 지원되지 않아요.'}}
// ---------- 공통 ----------
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fs=t=>{const n=[...t].length;return n<=1?150:n<=2?110:n<=3?84:n<=5?60:n<=8?44:30};
const chips=(arr,sel,attr)=>arr.map((g,i)=>`<button class="chip${sel(i)?' on':''}" data-${attr}="${i}">${esc(g[0])}</button>`).join('');
function nav(r){$('#lvsw').innerHTML=LEVELS.map(l=>`<button class="lvb${l===LV?' on':''}" data-lv="${l}">${l}</button>`).join('');$('#steps').innerHTML=[['home','홈'],...ORD().map(m=>[m,MODS[m].short]),['verbs','活 동사 활용'],['compare','比 문법 비교'],['conv','話 회화'],['shadow','影 쉐도잉'],['sakubun','書 작문·일기'],['talk','敬 말투 비교'],['pitch','音 피치 악센트'],['story','話 이야기'],['sent','文 문장 카드'],['read','読 독해'],['news','新 기사 읽기'],['reader','✎ 붙여넣기 읽기'],['listen','聴 청해'],['res','♪ 듣기 자료'],['types','型 유형별 연습'],['mock','試 모의고사'],['review','복습'],['stats','기록']].map(([h,l])=>`<a href="#${h}"${r===h||(r==='quiz'&&Q.from===h)||(h==='review'&&['cards','wrong','mywords'].includes(r))?' class="on"':''}>${l}</a>`).join('');tabs(r)}
// 휴대폰 하단 탭: 홈 · 학습 · 시험 · 복습 · 기록
const TABG=r=>r==='home'?'home':['types','mock','wrong','exam','diag'].includes(r)?'exam':['review','cards','mywords'].includes(r)?'review':r==='stats'?'stats':'learn';
function tabs(r){const t=document.getElementById('tabs');if(!t)return;const g=TABG(r);t.innerHTML=[['home','⌂','홈'],['learn','学','학습'],['exam','試','시험'],['review','↻','복습'],['stats','▤','기록']].map(([h,i,l])=>`<a href="#${h}"${g===h?' class="on"':''}><b>${i}</b><span>${l}</span>${h==='review'&&window.SRS&&SRS.dueCount()?`<em>${SRS.dueCount()}</em>`:''}</a>`).join('')}
function catPage(kind){const L=kind==='exam'?[['diag','診','레벨 진단','추천 레벨 · 약한 영역 · 학습 계획 (10~20분)'],['types','型','시험 유형별 연습','실제 시험 유형을 하나씩 연습'],['mock','試','실전 모의고사','빠른 모의고사 · 실전 모드(제한 시간)'],['wrong','✗','오답노트','틀린 문제 다시 풀기'],['stats','▤','학습 기록','영역별 정답률 · 모의고사 점수 변화']]
:[...ORD().map(m=>{const p=prog(m);return[m,MODS[m].short.split(' ')[0],MODS[m].name,`${p.d}/${p.t} 외움`]}),['verbs','活','동사 활용 훈련','ます형·て형·가능형… 직접 써서 연습'],['compare','比','헷갈리는 문법 비교','は/が, ために/ように…'],['conv','話','상황별 회화','역할극 · 실전 회화 · 받아쓰기'],['shadow','影','쉐도잉 · 말하기','따라 말하기 · 녹음 · 음성 인식'],['sakubun','書','작문 · 일기','주제 작문 · 매일 일기 · 자동 점검'],['talk','敬','말투 비교','반말 · 정중체 · 경어 비교와 퀴즈'],['pitch','音','피치 악센트','단어 높낮이 그림 · 같은 소리 다른 높이 · 퀴즈'],['story','読','레벨별 이야기','짧은 이야기 · 일기 · 생활 대화 (N5~)'],['sent','文','문장 카드','저장한 문장을 뜻·빈칸으로 복습'],['read','読','독해','짧은 글 읽고 문제 풀기'],['listen','聴','청해','대화 듣고 문제 풀기'],['news','新','기사 읽기','매일 새 기사'],['reader','✎','붙여넣기 읽기','원하는 글에 후리가나·뜻'],['res','♪','듣기 자료','진짜 사람 목소리'],['search','⌕','검색','단어·한자·문법·예문 찾기']];
app.innerHTML=`<h1>${kind==='exam'?'시험 대비':LV+' 학습'}</h1><div class="path">${L.map(([h,i,n,d])=>`<a class="step" href="#${h}"><span class="n jp">${i}</span><span><span class="h3">${esc(n)}</span><span class="p">${esc(d)}</span></span><span class="pct"></span></a>`).join('')}</div>`}
// ---------- 홈 ----------
// 홈 화면에 앱처럼 설치하기 (PWA)
let INSTALL=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e;if(location.hash==='#home'||!location.hash)route()});
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone}catch(e){return false}};
function installHtml(){if(standalone()||ui.noInstall)return'';const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);if(!INSTALL&&!ios)return'';
return`<div class="box inst"><b>앱처럼 쓰기</b>${INSTALL?'홈 화면에 설치하면 앱처럼 바로 열 수 있고, 한 번 본 내용은 인터넷 없이도 볼 수 있어요.<div class="row"><button class="btn" id="inst">홈 화면에 설치</button><button class="btn ghost" id="noinst">닫기</button></div>':'Safari 아래쪽의 공유 버튼(□↑) → "홈 화면에 추가"를 누르면 앱처럼 쓸 수 있어요.<div class="row"><button class="btn ghost" id="noinst">닫기</button></div>'}</div>`}
function home(){
const next=ORD().find(m=>prog(m).p<80)||ORD()[ORD().length-1];
const weak=weakList().length;
const blocks=ORD().map((m,i)=>[MODS[m].short.split(' ')[0],i]);
const svg=`<svg viewBox="0 0 420 340" role="img" aria-label="히라가나에서 N5 문법까지 이어지는 7단계 계단">
<defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--paper)"/><stop offset="1" stop-color="var(--line)"/></linearGradient></defs>
${blocks.map(([t,i])=>{const n=blocks.length,gw=378/n,bw=Math.min(gw-4,90),x=14+i*gw,h=50+i*(225/Math.max(1,n-1))*(n>1?1:0),y=320-h,p=prog(ORD()[i]).p;return`<g><rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" fill="url(#sh)" stroke="var(--line)"/><rect x="${x}" y="${y}" width="${bw}" height="6" rx="3" fill="${p>=80?'var(--ok)':i===ORD().indexOf(next)?'var(--red)':'var(--line)'}"/><text x="${x+bw/2}" y="${y+Math.min(40,h-10)}" text-anchor="middle" font-size="${t.length>1?20:h<50?24:28}" font-family="Klee One,serif" font-weight="600" fill="var(--ink)">${t}</text></g>`}).join('')}
<g transform="translate(${(()=>{const n=blocks.length,gw=378/n,i=ORD().indexOf(next);return 14+i*gw+Math.min(gw-4,90)/2})()},${(()=>{const n=blocks.length,i=ORD().indexOf(next);return 320-(50+i*(225/Math.max(1,n-1))*(n>1?1:0))-22})()})"><circle r="13" fill="var(--red)"/><text y="5" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">나</text></g>
<text x="392" y="22" text-anchor="end" font-size="15" fill="var(--sub)">${LV} 합격</text></svg>`;
app.innerHTML=`${!(ui.diag&&ui.diag.length)&&!ui.noDiag?`<div class="box dgcta"><b>처음이세요? 레벨 진단부터 해 보세요</b>어휘·문법·독해·청해를 조금씩 풀고 추천 레벨과 약한 영역, 학습 계획을 알려 줘요(10~20분).<div class="row"><a class="btn" href="#diag">레벨 진단 시작</a><button class="btn ghost" data-nodiag="1">괜찮아요</button></div></div>`:''}${window.planHtml?planHtml():''}${installHtml()}<section class="hero"><div><h1>${LVNOTE[LV]}</h1>
<p class="lead">한국어로 설명하고, 한국 한자음과 연결해서 외워요. 틀린 문제는 더 자주, 맞힌 문제는 덜 나와요.</p>
<div class="row"><a class="btn" href="#${next}">이어서 하기: ${MODS[next].name}</a>${window.SRS&&SRS.dueCount()?`<a class="btn ghost" href="#review">오늘의 복습 ${SRS.dueCount()}장</a>`:weak?`<a class="btn ghost" href="#review">약한 것 복습 ${weak}개</a>`:''}</div></div>
<div class="stairs">${svg}</div></section>
<h2>학습 순서</h2><div class="path">${ORD().map((m,i)=>{const p=prog(m);return`<a class="step${p.p>=80?' done':''}" href="#${m}"><span class="n">${p.p>=80?'✓':i+1}</span><span><h3>${MODS[m].name}</h3><p>${MODS[m].desc}</p><span class="meter"><i style="width:${p.p}%"></i></span></span><span class="pct">${p.d}/${p.t} 외움</span></a>`}).join('')}</div>
<h2>실전 연습</h2><div class="path">${[['read','독해',`짧은 글 ${D().READING.length}개를 읽고 문제 풀기`,pdone(PK('read'),D().READING.length)],['listen','청해',`대화 ${D().LISTEN.length}개를 듣고 문제 풀기`,pdone(PK('listen'),D().LISTEN.length)],['types','시험 유형별 연습','실제 시험의 13가지 유형을 하나씩 연습',null],['mock','실전 모의고사','시험 형식으로 풀고 합격 가능성 확인',null]].map(([h,n,d,p],i)=>`<a class="step${p&&p.d===p.t?' done':''}" href="#${h}"><span class="n">${p&&p.d===p.t?'✓':i+8}</span><span><h3>${n}</h3><p>${d}</p>${p?`<span class="meter"><i style="width:${p.d/p.t*100}%"></i></span>`:''}</span><span class="pct">${p?`${p.d}/${p.t} 완료`:h==='types'?'':ui[MB()]!=null?`최고 ${ui[MB()]}점`:'아직 안 봄'}</span></a>`).join('')}</div>
<div class="box" style="margin-top:20px"><b>이 사이트 쓰는 법</b>각 단계에서 배우기 → 퀴즈를 풀고, 매일 복습 메뉴의 "오늘의 카드"를 하세요. 서로 다른 3일 이상 맞히고 처음 맞힌 지 1주가 지나면 "외움"으로 표시돼요. 같은 날 여러 번 맞힌 것만으로는 외움이 되지 않아요. 80% 이상 외우면 다음 단계로 넘어가도 좋아요. 7단계까지 끝나면 독해·청해를 풀고, 모의고사에서 합격선을 여유 있게 넘으면 N5 준비 완료예요.</div>`;
}
// ---------- 가나 ----------
function kana(m){
const M=MODS[m],u=ui[m]||(ui[m]={g:0,i:0});if(!M.groups[u.g])u.g=0;const grp=M.groups[u.g][1];if(!grp[u.i])u.i=0;
const x=M.by[grp[u.i][0]],mm=mastery(m,x.id);
const tips={'は':'조사로 쓰일 땐 "와"로 읽어요. わたしは = 와타시와','へ':'조사로 쓰일 땐 "에"로 읽어요. どこへ = 도코에','つ':'"쓰"와 "츠" 사이 소리. 혀끝을 윗니 뒤에 댔다 떼요','ツ':'"쓰"와 "츠" 사이 소리예요','す':'"수"보다 "스"에 가까워요','ん':'뒤 소리에 따라 ㄴ·ㅁ·ㅇ으로 바뀌어요. さんぽ=삼포, りんご=링고','ふ':'영어 f가 아니라 입김을 "후" 부는 소리예요','を':'요즘 발음은 お와 똑같이 "오"예요','ぢ':'じ와 소리가 같아요. 보통은 じ를 써요','づ':'ず와 소리가 같아요. 보통은 ず를 써요','じゃ':'한국어 "자"로 읽어도 잘 통해요. ざ(za)와 구별하세요','ざ':'영어 z처럼 성대를 울리는 소리. 한국어 "자"보다 부드러워요'};
const pairs=PAIRS[m];
app.innerHTML=`<h1>${M.name}</h1><p class="lead">${M.desc}. 행 하나씩 배우고 바로 퀴즈로 확인하세요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'g')}</div>
<div class="learn"><div class="card pop"><span class="k jp" style="font-size:clamp(100px,26vw,${fs(x.jp)*1.4}px)">${x.jp}</span>${mm===2?'<span class="stamp">외움</span>':''}</div>
<div class="info"><div class="sub">${esc(M.groups[u.g][0])} · ${u.i+1}/${grp.length}</div><div class="big">${x.ko}</div><div class="sub">로마자 ${x.ro}</div>
${x.mn?`<div class="box"><b>${m==='daku'||m==='yoon'?'만드는 법':'그림으로 외우기'}</b>${esc(x.mn)}</div>`:''}
<div class="box"><b>예시 단어</b><span class="word jp">${x.w}</span> · ${esc(x.wk)}</div>
${tips[x.jp]?`<div class="box tip"><b>한국인 주의 포인트</b>${tips[x.jp]}</div>`:''}
<div class="row"><button class="btn" data-say="${x.say}">발음 듣기</button><button class="btn ghost" data-say="${x.w}">단어 듣기</button><button class="btn ghost" data-write="${x.jp}" data-wg="kana">쓰기 연습</button></div><div class="note" id="snd"></div>
<div class="row"><button class="btn ghost" data-kmove="-1">이전</button><button class="btn ghost" data-kmove="1">다음</button><button class="btn" data-quiz="${m}" data-grp="${u.g}">이 행 퀴즈</button><button class="btn ghost" data-quiz="${m}">전체 퀴즈</button></div></div>
<div class="strip">${grp.map((y,i)=>`<button class="jp${i===u.i?' on':''}${mastery(m,y[0])===2?' m2':''}" data-ki="${i}" aria-label="${y[2]}">${y[0]}</button>`).join('')}</div></div>
${m==='yoon'?rulesHtml():m==='kata'?rulesHtml(r=>/가타카나|장음/.test(r.t)):''}
${pairs?`<h2>헷갈리는 글자</h2><div class="pairs">${pairs.map((p,i)=>`<div class="pair"><div class="pk">${p[0].map(k=>`<button data-say="${k}"><span class="jp">${k}</span>${M.by[k].ko}</button>`).join('')}</div><p>${p[1]}</p><button class="btn ghost" data-pq="${m}" data-pi="${i}">이 글자들로 퀴즈</button></div>`).join('')}</div>`:''}`;
}
function rulesHtml(f){return `<h2>꼭 알아야 할 발음 규칙</h2>${RULES.filter(f||(()=>1)).map(r=>`<details class="g"><summary><span>${esc(r.t)}</span><span></span></summary><div class="gb"><p>${esc(r.d)}</p>${r.ex.map(e=>`<div class="ex"><span class="jp">${e[0]}</span><button class="say" data-say="${e[0]}">듣기</button><span class="rd">${esc(e[1])}</span><span>${esc(e[2])}</span></div>`).join('')}</div></details>`).join('')}`}
// ---------- 단어 ----------
function vocab(m){
const M=MODS[m],u=ui[m]||(ui[m]={g:0,hide:false});if(!M.groups[u.g])u.g=0;const list=M.items.filter(i=>i.g===u.g);
app.innerHTML=`<h1>${M.name}</h1><p class="lead">${M.desc}. 카드를 누르면 발음이 나와요. 뜻 가리기를 켜고 스스로 떠올려 본 뒤 눌러 확인하세요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'vg')}</div>
<div class="row" style="margin:0 0 14px"><button class="btn" data-quiz="${m}" data-grp="${u.g}">이 주제 퀴즈 (${list.length})</button><button class="btn ghost" id="hide">${u.hide?'뜻 보이기':'뜻 가리기'}</button><button class="btn ghost" data-quiz="${m}">전체 단어 퀴즈</button></div>
<div class="note" id="snd"></div>
<div class="grid${u.hide?' hide-m':''}">${list.map(i=>`<button class="vc m${mastery(m,i.id)}" data-vs="${esc(i.id)}"><span class="jp">${esc(i.jp)}</span>${window.PITCH&&PITCH.get(i.jp,i.read||i.jp)?`<span class="r rp">${PITCH.word(i.jp,i.read||i.jp,{w:17,h:30})}</span>`:`<span class="r">${esc(i.read||' ')}</span>`}<span class="m">${esc(i.ko)}</span></button>`).join('')}</div>`;
}
// ---------- 한자 ----------
function kanji(m){
const M=MODS[m],u=ui[m]||(ui[m]={g:0,sel:null});if(!M.groups[u.g])u.g=0;const list=M.items.filter(i=>i.g===u.g);const x=M.by[u.sel]&&M.by[u.sel].g===u.g?M.by[u.sel]:list[0];
app.innerHTML=`<h1>${M.name}</h1><p class="lead">한국 한자음을 알면 일본 음독이 쉽게 보여요. 学(학)→がく, 生(생)→せい처럼 비슷한 경우가 많아요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'kg')}</div>
<div class="kdet"><div class="card pop"><span class="k jp">${x.jp}</span>${mastery(m,x.id)===2?'<span class="stamp">외움</span>':''}</div>
<div><div class="big" style="font-size:32px;font-weight:700">${esc(x.ko)}</div>
<dl><dt>음독</dt><dd class="jp">${esc(x.on)}</dd><dt>훈독</dt><dd class="jp">${esc(x.kun)}</dd><dt>예시</dt><dd><span class="jp" style="font-size:22px">${esc(x.ex.w)}</span> ${esc(x.ex.r)} · ${esc(x.ex.k)}</dd></dl>
<div class="row"><button class="btn" data-say="${esc(x.say)}">예시 듣기</button><button class="btn ghost" data-write="${x.jp}" data-wg="${(M.lv||'N5').toLowerCase()}">쓰기 연습</button><button class="btn ghost" data-quiz="${m}" data-grp="${u.g}">이 묶음 퀴즈</button><button class="btn ghost" data-quiz="${m}">전체 한자 퀴즈</button></div><div class="note" id="snd"></div></div></div>
<div class="kgrid">${list.map(i=>`<button class="kt jp m${mastery(m,i.id)}${i.id===x.id?' on':''}" data-kk="${i.id}" aria-label="${esc(i.ko)}">${i.jp}</button>`).join('')}</div>`;
}
// ---------- 문법 ----------
function grammar(m){
const M=MODS[m],u=ui[m]||(ui[m]={g:0});if(!M.groups[u.g])u.g=0;
app.innerHTML=`<h1>${M.name}</h1><p class="lead">${GLEAD[M.lv]||''} 항목을 누르면 설명과 예문이 열려요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'gg')}</div>
<div class="row" style="margin:0 0 14px"><button class="btn" data-quiz="${m}" data-grp="${u.g}">이 묶음 퀴즈</button><button class="btn ghost" data-quiz="${m}">전체 문법 퀴즈</button><button class="btn ghost" data-tk="keishiki">시험형 빈칸 문제 ${D().GQ.length}개</button></div><div class="note" id="snd"></div>
${M.items.filter(i=>i.g===u.g).map(i=>`<details class="g"><summary><span class="jp">${esc(i.o.t)}</span><span>${esc(i.o.m)}</span></summary><div class="gb"><p>${esc(i.o.d)}</p>${i.o.ex.map(e=>`<div class="ex"><span class="jp">${esc(e[0])}</span><button class="say" data-say="${esc(e[1])}">듣기</button><span class="rd">${esc(e[1])}</span><span>${esc(e[2])}</span></div>`).join('')}</div></details>`).join('')}`;
}
// ---------- 퀴즈 ----------
let Q={mod:'hira',ids:[],label:'',mode:'f',cur:null,last:null,locked:false,sc:{a:0,c:0,s:0},from:'hira'};
function startQuiz(mod,ids,label,from){Q={...Q,mod,ids,label,from:from||mod,cur:null,last:null,sc:{a:0,c:0,s:0}};if(location.hash==='#quiz')route();else location.hash='quiz'}
function weakList(){return Object.entries(st).filter(([k,v])=>v.a&&v.w>=1.2).map(([k])=>{const i=k.indexOf(':');return[k.slice(0,i),k.slice(i+1)]}).filter(([m,id])=>MODS[m]&&MODS[m].by[id])}
function pick(pool){let tot=0;const ws=pool.map(([m,id])=>{const w=pool.length>1&&Q.last===m+':'+id?0:S(m,id).w;tot+=w;return w});let r=Math.random()*tot;for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0)return pool[i]}return pool[pool.length-1]}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function quiz(){
if(!Q.ids.length){app.innerHTML=`<div class="empty">퀴즈를 시작할 단계를 골라 주세요. <div class="row" style="justify-content:center"><a class="btn" href="#home">홈으로</a></div></div>`;return}
const [m,id]=pick(Q.ids);Q.cur=[m,id];Q.last=m+':'+id;Q.locked=false;const M=MODS[m],x=M.by[id];
if(Q.mode==='i'&&M.kind!=='grammar'&&window.KANA)return quizInput(m,id,M,x);
const pairSet=(PAIRS[m]||[]).filter(p=>p[0].includes(id)).flatMap(p=>p[0]);
const same=v=>v.ko===x.ko||v.jp===x.jp;
const near=shuffle(pairSet.filter(k=>k!==id).map(k=>M.by[k]).filter(v=>!same(v)));
const inPool=shuffle(Q.ids.filter(([mm])=>mm===m).map(([,i])=>M.by[i]).filter(v=>v.id!==id&&!same(v)));
const sameGrp=shuffle(M.items.filter(v=>v.g===x.g&&v.id!==id&&!same(v)));
const rest=shuffle(M.items.filter(v=>v.id!==id&&!same(v)));
const opts=[];for(const v of [...near.slice(0,1),...inPool,...sameGrp,...rest]){if(opts.length>=3)break;if(!opts.some(o=>o.ko===v.ko||o.jp===v.jp))opts.push(v)}
opts.push(x);shuffle(opts);Q.opts=opts;
const f=Q.mode==='f',tot=Q.ids.length,done=Q.ids.filter(([a,b])=>mastery(a,b)===2).length;
const showJp=v=>`<span class="jp" style="font-size:${Math.min(30,fs(v.jp)*.6)}px">${esc(v.jp)}</span>${M.kind==='vocab'&&v.read?`<small>${esc(v.read)}</small>`:''}`;
const showKo=v=>`${esc(v.ko)}${M.kind==='kana'?`<small>${v.ro}</small>`:''}`;
app.innerHTML=`<div class="quiz"><h1 style="font-size:26px">${esc(Q.label)}</h1>
${modeChips(M)}
<div class="score"><span>외운 것 ${done}/${tot}</span><span>정답 ${Q.sc.c}/${Q.sc.a} · 연속 ${Q.sc.s}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${tot?done/tot*100:0}%"></i></div>
<div class="card q pop">${f?`<span class="k jp" style="font-size:${M.kind==='grammar'?Math.min(40,fs(x.jp)):fs(x.jp)}px">${esc(x.jp)}</span>`:`<span class="k" style="font-size:${Math.max(26,Math.min(80,fs(x.ko)*.7))}px;font-weight:700">${esc(x.ko)}</span>`}</div>
<div class="opts">${opts.map((v,i)=>`<button data-a="${esc(v.id)}">${f?showKo(v):showJp(v)}</button>`).join('')}</div>
<div class="fb" id="fb"></div><div class="note" id="snd"></div>
<div class="row"><a class="btn ghost" href="#${Q.from}">학습으로 돌아가기</a></div></div>`;
}
function modeChips(M){const md=Q.mode==='i'&&M.kind!=='grammar'?'i':Q.mode==='r'?'r':'f';return `<div class="chips"><button class="chip${md==='f'?' on':''}" data-mode="f">일본어 보고 뜻 고르기</button><button class="chip${md==='r'?' on':''}" data-mode="r">뜻 보고 일본어 고르기</button>${M.kind!=='grammar'?`<button class="chip${md==='i'?' on':''}" data-mode="i">직접 입력</button>`:''}</div>`}
// 직접 입력 퀴즈: 단어는 뜻 → 일본어, 한자는 예시 단어 → 읽기, 가나는 글자 → 로마자
const vars=s=>String(s||'').split(/[・/]/).map(v=>v.replace(/[～〜]/g,'').replace(/[（(][^）)]*[）)]/g,'').trim()).filter(Boolean);
function inputSpec(M,x){if(M.kind==='kana')return{prompt:`<span class="k jp" style="font-size:${fs(x.jp)}px">${esc(x.jp)}</span>`,ask:'이 글자를 로마자로 쓰세요. (예: ka, shi)',ans:[x.jp,...vars(x.ro).map(r=>KANA.roma(r))],show:`${x.jp} = ${x.ro}`,ph:'로마자'};
if(M.kind==='kanji'&&x.ex&&x.ex.w&&x.ex.r)return{prompt:`<span class="k jp" style="font-size:${Math.min(64,fs(x.ex.w))}px">${esc(x.ex.w)}</span><span class="sub">${esc(x.ex.k)}</span>`,ask:'이 단어의 읽기를 쓰세요.',ans:vars(x.ex.r),show:`${x.ex.w}（${x.ex.r}） ${x.ex.k} · ${x.jp}: 음 ${x.on} / 훈 ${x.kun}`,ph:'히라가나 또는 로마자'};
const same=M.items.filter(v=>v.ko===x.ko);return{prompt:`<span class="k" style="font-size:${Math.max(26,Math.min(64,fs(x.ko)*.7))}px;font-weight:700">${esc(x.ko)}</span>`,ask:'일본어로 쓰세요. 히라가나·한자·로마자 모두 돼요.',ans:same.flatMap(v=>[...vars(v.jp),...vars(v.read)]),show:`${x.jp}${x.read?'（'+x.read+'）':''} = ${x.ko}`,ph:'예: がっこう / 学校 / gakkou'}}
function quizInput(m,id,M,x){const sp=inputSpec(M,x);Q.isp=sp;const tot=Q.ids.length,done=Q.ids.filter(([a,b])=>mastery(a,b)===2).length;
app.innerHTML=`<div class="quiz"><h1 style="font-size:26px">${esc(Q.label)}</h1>${modeChips(M)}
<div class="score"><span>외운 것 ${done}/${tot}</span><span>정답 ${Q.sc.c}/${Q.sc.a} · 연속 ${Q.sc.s}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${tot?done/tot*100:0}%"></i></div>
<div class="card q pop vq">${sp.prompt}</div><p class="qq">${sp.ask}</p>
<form id="qif" autocomplete="off"><input class="field jp" id="qii" placeholder="${esc(sp.ph)}" lang="ja" autocapitalize="off" spellcheck="false"><div class="row"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" id="qiskip">모르겠어요</button></div></form>
<div class="fb" id="fb"></div><div class="note" id="snd"></div>
<div class="row"><a class="btn ghost" href="#${Q.from}">학습으로 돌아가기</a></div></div>`;
const inp=$('#qii');inp.focus();$('#qif').onsubmit=e=>{e.preventDefault();if(Q.locked){quiz();return}if(!inp.value.trim())return;inputAnswer(inp.value)}}
function inputAnswer(val){if(Q.locked)return;Q.locked=true;const [m,id]=Q.cur,M=MODS[m],x=M.by[id],sp=Q.isp;
let ok=KANA.match(val,sp.ans);let other=null;if(!ok&&M.kind==='vocab'){const c=KANA.cands(val);other=M.items.find(v=>v.id!==id&&[...vars(v.jp),...vars(v.read)].map(KANA.norm).some(a=>c.includes(a)))}
const s=S(m,id);s.a++;Q.sc.a++;if(ok){s.c++;s.w=Math.max(.25,s.w*.55);Q.sc.c++;Q.sc.s++}else{s.w=Math.min(6,s.w+2);Q.sc.s=0}
save();window.SRS&&SRS.onQuiz(m,id,ok);DAY.inc('quiz');if(ok)DAY.inc('quizok');say(x.say);$('#qii').disabled=true;
$('#fb').innerHTML=`<div class="box${ok?'':' tip'}"><b>${ok?'정답!':'정답'}</b><span class="jp">${esc(sp.show)}</span>${!ok&&val!=='?'?`<br>입력한 답: <span class="jp">${esc(val)}</span>${KANA.cands(val)[0]&&/[a-z]/i.test(val)?` → <span class="jp">${esc(KANA.cands(val)[0])}</span>`:''}`:''}${other?`<br><span class="jp">${esc(other.jp)}</span>은(는) 뜻이 "${esc(other.ko)}"인 다른 단어예요.`:''}</div><div class="row"><button class="btn" id="nx">다음 문제</button></div>`;$('#nx').focus()}
function answer(btn){
if(Q.locked)return;Q.locked=true;const [m,id]=Q.cur,M=MODS[m],x=M.by[id],pickId=btn.dataset.a,ok=pickId===id,s=S(m,id);
s.a++;Q.sc.a++;if(ok){s.c++;s.w=Math.max(.25,s.w*.55);Q.sc.c++;Q.sc.s++}else{s.w=Math.min(6,s.w+2);Q.sc.s=0}
save();window.SRS&&SRS.onQuiz(m,id,ok);DAY.inc('quiz');if(ok)DAY.inc('quizok');say(x.say);
app.querySelectorAll('.opts button').forEach(b=>{if(b.dataset.a===id)b.classList.add('right');else if(b===btn)b.classList.add('wrong')});
const extra=M.kind==='kana'?esc(x.mn||''):M.kind==='vocab'?(x.read?`읽기: ${esc(x.read)}`:''):M.kind==='kanji'?`음독 ${esc(x.on)} · 훈독 ${esc(x.kun)} · ${esc(x.ex.w)}(${esc(x.ex.r)}, ${esc(x.ex.k)})`:esc(x.o.d);
const line=`<span class="jp">${esc(x.jp)}</span> = ${esc(x.ko)}`;
const fb=$('#fb');
if(ok){fb.innerHTML=`<span style="color:var(--ok);font-weight:700">정답!</span> ${line}${M.kind==='vocab'&&x.read?` (${esc(x.read)})`:''}`;const c=Q.last;setTimeout(()=>{if(location.hash==='#quiz'&&Q.last===c)quiz()},M.kind==='grammar'?1400:1000)}
else{const w=M.by[pickId];fb.innerHTML=`<div class="box tip"><b>정답</b>${line}<br>${extra}${w?`<br><span class="jp">${esc(w.jp)}</span>은(는) ${esc(w.ko)}`:''}</div><div class="row"><button class="btn" id="nx">다음 문제</button></div>`}
}
// ---------- 복습 ----------
function review(){if(window.reviewHub)return reviewHub();
const w=weakList();
app.innerHTML=`<h1>약한 것 복습</h1><p class="lead">퀴즈에서 틀렸거나 아직 불안한 것만 모았어요. 모든 단계에서 섞여 나와요.</p>
${w.length?`<div class="row" style="margin-bottom:16px"><button class="btn" id="rv">복습 시작 (${w.length}개)</button></div><div class="grid">${w.slice(0,60).map(([m,id])=>{const x=MODS[m].by[id];return`<div class="vc"><span class="jp">${esc(x.jp)}</span><span class="r">${esc(MODS[m].name)}</span><span class="m">${esc(x.ko)}</span></div>`}).join('')}</div>`:`<div class="empty">아직 복습할 게 없어요. 퀴즈를 풀다 틀린 것이 여기에 모여요.</div>`}
<h2>다른 기기로 기록 옮기기</h2><p class="lead">진도는 지금 쓰는 기기의 브라우저에만 저장돼요. 폰과 컴퓨터를 같이 쓰면, 한쪽에서 코드를 복사해서 다른 쪽에 붙여 넣으세요. 퀴즈 기록, 모의고사 응시 기록, 기사 읽기 기록, 설정까지 모두 들어가요.</p>
<div class="row"><button class="btn" id="exp">기록 코드 만들기</button><button class="btn ghost" id="impshow">기록 코드 붙여 넣기</button></div>
<div id="xbox"></div>
<h2>기록 지우기</h2><div class="row"><button class="btn ghost" id="reset">학습 기록 전부 지우기</button></div><div id="rsmsg" class="note"></div>`;
}

// ---------- 후리가나·연속 음성 ----------
const RB=/([一-龯々〆ヶ0-9]+)\{([^}]+)\}/g;
const ruby=s=>esc(s).replace(RB,'<ruby>$1<rt>$2</rt></ruby>').replace(/\n/g,'<br>');
const plain=s=>s.replace(RB,'$2');
const noR=s=>String(s).replace(/\{[^}]+\}/g,'');
let playTok=0;
function playSeq(list){try{if(!synth)throw 0;synth.cancel();const tok=++playTok;let i=0;const next=()=>{if(tok!==playTok||i>=list.length)return;const[v,t]=list[i++];const u=new SpeechSynthesisUtterance(plain(t).replace(/\s/g,''));u.lang='ja-JP';u.rate=.85*RATE();u.pitch={M:.75,M2:.95,F:1.35,F2:1.15}[v]||1;if(voices.length>1&&(v==='M'||v==='M2'))u.voice=voices[1];else if(voices[0])u.voice=voices[0];u.onend=()=>setTimeout(next,450);u.onerror=()=>setTimeout(next,450);synth.speak(u)};next()}catch(e){const n=document.getElementById('snd');if(n)n.textContent='이 기기에서는 음성 재생이 지원되지 않아요.'}}
const pdone=(p,n)=>({d:Array.from({length:n},(_,i)=>st[p+':'+i]&&st[p+':'+i].done).filter(Boolean).length,t:n});
const markDone=(p,i)=>{st[p+':'+i]={done:1};save()};
const PA={};
function optBtns(group,opts,ans){return `<div class="opts one">${opts.map((o,j)=>`<button data-pg="${group}" data-pj="${j}" data-pa="${ans}"><span class="jp">${ruby(o)}</span></button>`).join('')}</div><div class="fb" id="fb-${group}"></div>`}
// ---------- 독해 ----------
function read(){
const RK=PK('read'),RD=D().READING,u=ui[RK]||(ui[RK]={i:0,furi:true});if(!RD[u.i])u.i=0;const P=RD[u.i];
app.innerHTML=`<h1>독해</h1><p class="lead">사이트의 ${LV} 단어와 문법으로 쓴 글이에요. 처음에는 후리가나를 켜고, 익숙해지면 끄고 읽어 보세요.</p>
<div class="chips">${RD.map((p,i)=>`<button class="chip${i===u.i?' on':''}" data-ri="${i}">${i+1}. ${esc(p.t)}${st[RK+':'+i]?' ✓':''}</button>`).join('')}</div>
<div class="row" style="margin:0 0 12px"><button class="btn ghost" id="furi">${u.furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost" data-play="r">글 듣기</button></div><div class="note" id="snd"></div>
<article class="passage jp${u.furi?'':' nofuri'}">${ruby(P.text)}</article>
<details class="g"><summary><span>한국어 해석 보기</span><span></span></summary><div class="gb"><p>${esc(P.ko)}</p></div></details>
${P.qs.map((q,k)=>`<div class="qblock"><p class="qq jp${u.furi?'':' nofuri'}">문제 ${k+1}. ${ruby(q.q)}</p>${optBtns('r'+k,q.o,q.a)}</div>`).join('')}
<div class="row"><button class="btn" data-ri="${(u.i+1)%RD.length}">다음 글</button></div>`;
PA.r=P.qs;
}
// ---------- 청해 ----------
function listen(){
const LK=PK('listen'),LD=D().LISTEN,u=ui[LK]||(ui[LK]={i:0});if(!LD[u.i])u.i=0;const L=LD[u.i];
app.innerHTML=`<h1>청해</h1><div class="box" style="margin:0 0 14px"><b>진짜 사람 목소리로도 들어 보세요</b>여기 음성은 기기 음성이에요. NHK, 국제교류기금 등의 무료 듣기 자료를 모아 뒀어요. <a href="#res">듣기 자료 보기 →</a></div><p class="lead">실제 시험처럼 상황 설명 → 대화 → 질문 순서로 나와요. 먼저 글자를 보지 말고 들어 보세요. 남자와 여자 목소리 높이를 다르게 했어요.</p>
<div class="chips">${LD.map((p,i)=>`<button class="chip${i===u.i?' on':''}" data-li="${i}">${i+1}. ${esc(p.t)}${st[LK+':'+i]?' ✓':''}</button>`).join('')}</div>
<div class="card q listen-card"><div><button class="btn" data-play="l">▶ 문제 듣기</button><p class="sub" style="margin:12px 0 0">질문: <span class="jp">${ruby(L.sit.split('。').slice(1).join('。')||L.sit)}</span></p></div></div>
${rateHtml()}<div class="note" id="snd"></div>
<div class="qblock">${optBtns('l',L.o,L.a)}</div>
<details class="g" id="script"><summary><span>대본과 해석 보기</span><span></span></summary><div class="gb"><p class="jp">${ruby(L.sit)}</p>${L.lines.map(([v,t])=>`<div class="ex"><span class="jp">${({M:'男',F:'女',M2:'男2',F2:'女2'}[v]||'')}：${ruby(t)}</span><button class="say" data-sayseq="${u.i}">듣기</button><span class="rd"></span><span></span></div>`).join('')}<p>${esc(L.ko)}</p></div></details>
<div class="row"><button class="btn ghost" data-play="ls">천천히 대화만 다시 듣기</button><button class="btn" data-li="${(u.i+1)%LD.length}">다음 문제</button></div>`;
PA.l=[L];
}
function answerP(t){
const g=t.dataset.pg,j=+t.dataset.pj,ans=+t.dataset.pa,box=t.parentElement;if(box.dataset.done)return;box.dataset.done=1;
const ok=j===ans;DAY.inc(g==='l'?'listen':'read');DAY.acc(LV,g==='l'?'청해':'독해',ok);box.querySelectorAll('button').forEach((b,k)=>{if(k===ans)b.classList.add('right');else if(b===t)b.classList.add('wrong')});
const src=g==='l'?PA.l[0]:PA.r[+g.slice(1)];
if(window.SRS){let q;if(g==='l'){const L=src;q={audio:[['N',L.sit],...L.lines,['N',L.sit.split('。').slice(1).join('。')]],q:'▶ 듣고 알맞은 답을 고르세요.',o:L.o,a:L.a,why:L.why,trans:L.ko,script:[['N',L.sit],...L.lines],sec:'청해'}}else{const P=D().READING[ui[PK('read')].i];q={passage:P.text,trans:P.ko,q:ruby(src.q),o:src.o,a:src.a,why:src.why,sec:'독해'}}ok?SRS.okWrong(q):SRS.addWrong(q,g==='l'?'listen':'read')}
$('#fb-'+g).innerHTML=`<div class="box${ok?'':' tip'}"><b>${ok?'정답!':'아쉬워요. 정답은 '+(ans+1)+'번'}</b>${esc(src.why)}</div>`;
if(g==='l'){$('#script').open=true;markDone(PK('listen'),ui[PK('listen')].i)}
else if([...app.querySelectorAll('.qblock .opts')].every(o=>o.dataset.done))markDone(PK('read'),ui[PK('read')].i);
}
// ---------- 시험 유형 ----------
const mix=(opts,ai)=>{const idx=shuffle(opts.map((_,i)=>i));return{o:idx.map(i=>opts[i]),a:idx.indexOf(ai)}};
function vocabQs(kind){
const vk=MODS[ORD().find(m=>MODS[m].kind==='vocab')].items.filter(i=>/[一-龯]/.test(i.jp)&&i.read&&!/[～・]/.test(i.jp+i.read));
const tok=s=>s.replace(/\(.*?\)/g,'').split(/[,/·]/).map(z=>z.trim()).filter(Boolean);
const clash=(v,x)=>v.read===x.read||v.jp===x.jp||tok(v.ko).some(z=>tok(x.ko).includes(z));
const pickD=(x,f)=>{const out=[],used=[x];for(const pass of [1,2])for(const v of shuffle([...vk])){if(out.length>=3)break;const s=f(v);if(used.some(u=>clash(v,u)||f(u)===s))continue;if(pass===2||Math.abs([...s].length-[...f(x)].length)<=1){out.push(s);used.push(v)}}return out};
return shuffle([...vk]).slice(0,40).map(x=>kind==='read'?{q:`<span class="jp qbig">${esc(x.jp)}</span><br>この ことばは ひらがなで どう かきますか。`,...mix([x.read,...pickD(x,v=>v.read)],0),why:`${x.jp} = ${x.read} (${x.ko})`,raw:1}
:{q:`<span class="jp qbig">${esc(x.read)}</span><br>この ことばは どう かきますか。`,...mix([x.jp,...pickD(x,v=>v.jp)],0),why:`${x.read} = ${x.jp} (${x.ko})`,raw:1});
}
const one=q=>[q];
// 청해: 과제 이해(할 일) / 포인트 이해(이유·사실) 구분. 데이터에 ty:'K'|'P'가 있으면 그대로 써요
const lq=L=>{const p=noR(L.sit).replace(/\s/g,'').split('。').filter(Boolean);return p[p.length-1]||''};
const lkind=L=>{if(L.ty)return L.ty;const q=lq(L);if(/どうして|なぜ|理由|何が(いちばん|一番|問題|大変|心配|いい|よかった|楽し|好き|残念|気に)|どこが|どう思|何と言|どんな|一番|いちばん|気になって|心配|問題は|何がわかりましたか|何がだめ/.test(q))return'P';if(/(ましたか|ですか|でしたか)$/.test(q))return'P';if(/(何人|どこに|どこで)(い|来|き)ますか$|(に|が|人)いますか$|(着|つ)きますか$|何人来ますか$|からですか$/.test(q))return'P';return'K'};
const LQ=L=>{const m=mix(L.o,L.a);return one({audio:[['N',L.sit],...L.lines,['N',L.sit.split('。').slice(1).join('。')]],q:'▶ 듣고 알맞은 답을 고르세요.',...m,why:L.why,trans:L.ko,script:[['N',L.sit],...L.lines]})};
const TYPES=[
{k:'kanjiyomi',sec:'문자·어휘',jp:'漢字読み',ko:'한자 읽기',d:'문장 속 밑줄 친 한자 단어를 어떻게 읽는지 골라요. 장음(う), 탁음(゛), 작은 っ로 헷갈리게 만든 보기를 조심하세요.',groups:()=>[...D().KYOMI.map(x=>one({q:esc(x.s).replace(/【(.*?)】/g,'<u>$1</u>')+'<br><span class="sub">밑줄 단어는 어떻게 읽나요?</span>',...mix(x.o,0),why:x.why,raw:1})),...(D().__mock?[]:vocabQs('read').slice(0,15).map(one))]},
{k:'hyoki',sec:'문자·어휘',jp:'表記',ko:'표기',d:'문장 속 밑줄 친 히라가나 단어를 한자로 어떻게 쓰는지 골라요. 모양이 비슷한 한자를 조심하세요. N1에는 나오지 않아요.',groups:()=>LV==='N1'?[]:[...D().HYOKI.map(x=>{const k=/【(.*?)】/.exec(x.s)[1];return one({q:esc(x.s).replace(/【(.*?)】/g,'<u>$1</u>')+'<br><span class="sub">밑줄 단어는 한자로 어떻게 쓰나요?</span>',...mix(x.o,0),why:`${k} = ${x.o[0]}`,raw:1})}),...vocabQs('write').slice(0,15).map(one)]},
{k:'gokei',sec:'문자·어휘',jp:'語形成',ko:'단어 만들기',d:'앞뒤에 붙는 말(접두어·접미어)이나 복합어를 만드는 말을 골라요. N2에서만 나와요.',groups:()=>(D().GOKEI||[]).map(x=>one({q:ruby(x.s),...mix(x.o,x.a),why:x.why}))},
{k:'bunmyaku',sec:'문자·어휘',jp:'文脈規定',ko:'문맥 규정',d:'문장의 （ ）에 뜻이 맞는 단어를 골라요.',groups:()=>D().BUNMYAKU.map(x=>one({q:ruby(x.s),...mix(x.o,x.a),why:x.why}))},
{k:'iikae',sec:'문자·어휘',jp:'言い換え類義',ko:'바꿔 말하기',d:'밑줄 부분과 뜻이 가장 가까운 문장을 골라요.',groups:()=>D().IIKAE.map(x=>one({q:ruby(x.s).replace(/【(.*?)】/g,'<u>$1</u>'),...mix(x.o,x.a),why:x.why}))},
{k:'yoho',sec:'문자·어휘',jp:'用法',ko:'용법',d:'제시된 단어가 가장 바르게 쓰인 문장을 골라요. N4부터 나오는 유형이에요.',only:'yoho',groups:()=>D().YOHO.map(x=>one({q:`<span class="jp qbig">${ruby(x.w)}</span><br>この ことばの 使い方として いちばん いい ものを えらんで ください。`,...mix(x.o,x.a??0),why:x.why}))},
{k:'keishiki',sec:'문법',jp:'文法形式の判断',ko:'문법 형식 판단',d:'（ ）에 들어갈 조사나 문형을 골라요.',groups:()=>D().GQ.map(x=>one({q:ruby(x.s),...mix(x.o,x.a),why:x.why}))},
{k:'narabe',sec:'문법',jp:'文の組み立て',ko:'문장 만들기',d:'단어 4개를 바르게 늘어놓았을 때 ★에 들어갈 것을 골라요. 먼저 문장 전체를 완성해 보는 게 요령이에요.',groups:()=>D().NARABE.map(x=>{const m=mix(x.p,x.star);return one({q:`${ruby(x.b)} ${x.p.map((_,i)=>i===x.star?'<span class="blank star">★</span>':'<span class="blank"></span>').join(' ')} ${ruby(x.e)}`,...m,why:`바른 문장: ${noR(x.b)} ${x.p.map(noR).join(' ')} ${noR(x.e)} (${x.ko})`})})},
{k:'bunsho',sec:'문법',jp:'文章の文法',ko:'글의 문법',d:'글의 흐름에 맞게 （1）～（3）에 들어갈 말을 골라요.',groups:()=>D().BUNSHO.map(P=>P.qs.map((x,n)=>({passage:P.text,trans:P.ko,q:`（${n+1}）に 何を 入れますか。`,...mix(x.o,x.a),why:x.why})))},
{k:'tanbun',sec:'독해',jp:'内容理解（短文）',ko:'짧은 글 이해',d:'짧은 글(메모, 일기, 메일 등)을 읽고 답해요.',groups:()=>D().READING.map(P=>P.qs.map(x=>({passage:P.text,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'chubun',sec:'독해',jp:'内容理解（中文）',ko:'중간 길이 글 이해',d:'250자 정도의 글을 읽고 답해요.',groups:()=>D().CHUBUN.map(P=>P.qs.map(x=>({passage:P.text,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'joho',sec:'독해',jp:'情報検索',ko:'정보 검색',d:'안내문이나 표에서 필요한 정보를 찾아요.',groups:()=>D().JOHO.map(P=>P.qs.map(x=>({notice:P.notice,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'chobun',sec:'독해',jp:'内容理解（長文）',ko:'긴 글 이해',d:'550자 정도의 긴 글(해설, 수필, 편지)을 읽고 글쓴이의 생각과 흐름을 파악해요. N3부터 나와요.',groups:()=>(D().CHOBUN||[]).map(P=>P.qs.map(x=>({passage:P.text,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'togo',sec:'독해',jp:'統合理解',ko:'통합 이해',d:'같은 주제에 대한 글 두 개(A, B)를 읽고 비교해요. 두 글이 같은 점과 다른 점을 찾는 게 핵심이에요. N2부터 나와요.',groups:()=>(D().TOGO||[]).map(P=>P.qs.map(x=>({passage:P.text,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'shucho',sec:'독해',jp:'主張理解（長文）',ko:'주장 이해',d:'900자 정도의 평론을 읽고 글쓴이가 가장 말하고 싶은 주장을 파악해요. 마지막 단락과 ～べきだ·～のではないか를 주의해서 보세요. N2부터 나와요.',groups:()=>(D().SHUCHO||[]).map(P=>P.qs.map(x=>({passage:P.text,trans:P.ko,q:ruby(x.q),...mix(x.o,x.a),why:x.why})))},
{k:'kadai',sec:'청해',jp:'課題理解',ko:'과제 이해',d:'대화를 듣고 이 사람이 이제부터 무엇을 해야 하는지 골라요. 질문을 먼저 듣고 "할 일"과 그 순서를 메모하며 들으세요.',groups:()=>D().LISTEN.filter(L=>lkind(L)==='K').map(L=>LQ(L))},
{k:'point',sec:'청해',jp:'ポイント理解',ko:'포인트 이해',d:'질문을 먼저 듣고, 대화에서 이유·사실·생각 같은 핵심 포인트를 찾아요. 실제 시험에서는 질문 뒤에 보기를 읽을 시간이 있어요.',groups:()=>D().LISTEN.filter(L=>lkind(L)==='P').map(L=>LQ(L))},
{k:'gaiyo',sec:'청해',jp:'概要理解',ko:'개요 이해',d:'질문 없이 이야기를 먼저 들어요. 끝까지 듣고 말하는 사람의 생각이나 주제를 고르세요. 보기도 소리로만 나와요. N3부터 나와요.',groups:()=>(D().GAIYO||[]).map(L=>{const m=mix(L.o,L.a);return one({audio:[['N',L.sit],...L.lines,['N',L.q],...m.o.map((o,i)=>['N',(i+1)+'。'+o])],q:'▶ 끝까지 듣고 알맞은 답을 고르세요.',...m,why:L.why,trans:L.ko,hide:1,script:[['N',L.sit],...L.lines,['N',L.q]]})})},
{k:'togol',sec:'청해',jp:'統合理解',ko:'통합 이해(청해)',d:'여러 사람의 긴 대화를 듣고 정보를 비교해서 답해요. 메모하면서 들으세요. N2부터 나와요.',groups:()=>(D().TOGOL||[]).map(L=>{const m=mix(L.o,L.a);return one({audio:[['N',L.sit],...L.lines,['N',L.q]],q:'▶ 듣고 알맞은 답을 고르세요.',...m,why:L.why,trans:L.ko,script:[['N',L.sit],...L.lines,['N',L.q]]})})},
{k:'hatsuwa',sec:'청해',jp:'発話表現',ko:'발화 표현',d:'상황 설명을 듣고 알맞은 말을 골라요. 실제 시험처럼 보기도 소리로만 나와요.',groups:()=>D().HATSUWA.map(x=>{const m=mix(x.o,x.a);return one({audio:[['N',x.s],...m.o.map((o,i)=>['N',(i+1)+'。'+o])],q:`${ruby(x.s)}<br><span class="sub">${esc(x.ko)}</span>`,...m,why:x.why,hide:1})})},
{k:'sokuji',sec:'청해',jp:'即時応答',ko:'즉시 응답',d:'짧은 말을 듣고 알맞은 대답을 골라요. 보기도 소리로만 나와요.',groups:()=>D().SOKUJI.map(x=>{const m=mix(x.o,x.a);return one({audio:[[x.v,x.s],...m.o.map((o,i)=>[x.v==='M'?'F':'M',(i+1)+'。'+o])],q:'▶ 듣고 알맞은 대답을 고르세요.',...m,why:x.why,hide:1,script:[[x.v,x.s]]})})}
];
const TIPS={N1:'① 문법은 글말·격식 표현(～をもって·～んがため·～まじき·～に堪えない)과 비슷한 짝(とあって/とあれば, をよそに/をものともせず) 구별 ② 漢字読み는 훈독 동사(携わる·培う·賄う·阻む·覆す)가 함정 ③ 문맥 규정은 정해진 짝말(衰退の一途をたどる·予断を許さない·波紋を広げる) ④ 독해는 1000자 평론에서 "～のではないか·～べきだ"가 나오는 마지막 단락부터 확인 ⑤ 청해는 "一番の理由" 앞에 나오는 다른 이유(함정)를 지우면서 듣기.',N2:'① 문법은 딱딱한 글말 표현(～にもかかわらず·～をめぐって·～に先立ち)과 비슷한 짝 구별이 핵심 ② 語形成은 前·元·非·無·未 같은 접두어와 ～性·～化·～的·～感 같은 접미어 ③ 통합 이해는 두 글의 같은 점과 다른 점을 먼저 찾기 ④ 주장 이해는 마지막 단락과 ～べきだ·～のではないか ⑤ 청해 통합 이해는 조건을 메모하면서 듣기.',N4:'① 한 문장에 조사(に·で·を·から)가 여러 개 나올 때 ② 날짜 표현(おととい·あさって·再来週) ③ 동작 연결(～てから·～たあとで·～ながら·～あいだに) ④ 비슷한 접속(から·ので·のに·ても)은 앞뒤 논리로 고르기 ⑤ 문법 문제처럼 보여도 빈칸 옆 단어를 몰라서 틀리는 경우. 풀 때는 보기보다 문장을 먼저 끝까지 읽고, 단서가 되는 말(ので=이유, 前に=전, あとで=후, ために=목적)을 찾으세요.',N3:'① 뜻이 비슷한 문형 구별(おかげで/せいで, はずがない/わけがない/わけではない, うちに/あいだに) ② 앞에 오는 형태(사전형·た형·명사の)로 정답을 좁히기 ③ 의성어·의태어와 부사(すっかり·うっかり·せっかく) ④ 독해는 필자의 의견이 나오는 ～のではないか·～べきだ를 찾기 ⑤ 개요 이해는 질문이 마지막에 나오니 메모하며 전체 흐름을 듣기.'};
const TBY=Object.fromEntries(TYPES.map(t=>[t.k,t]));
const SECS=['문자·어휘','문법','독해','청해'];
function qHtml(q,st2){
const showOpt=!q.hide||st2.reveal||st2.answered;
return `${q.passage?`<article class="passage jp${st2.furi?'':' nofuri'}">${ruby(q.passage)}</article>`:''}
${q.notice?`<div class="notice jp${st2.furi?'':' nofuri'}">${ruby(q.notice)}</div>`:''}
${q.audio?(st2.strict?`<p class="note" style="margin:0 0 10px">♪ 실전 모드: 음성은 실제 시험처럼 한 번만 나와요.</p>`:`<div class="row" style="margin:0 0 10px"><button class="btn" data-qplay="1">▶ 듣기</button>${q.hide&&!showOpt?'<button class="btn ghost" data-reveal="1">보기 글자 보기</button>':''}</div>${rateHtml()}`):''}
<p class="qq jp${st2.furi?'':' nofuri'}">${q.q}</p>
<div class="opts one">${q.o.map((o,j)=>`<button data-qa="${j}" class="${st2.answered?(j===q.a?'right':j===st2.pick?'wrong':''):st2.sel===j?'sel':''}">${j+1}. ${showOpt?`<span class="${q.raw?'':'jp'}">${q.raw?esc(o):ruby(o)}</span>`:'<span class="sub">(소리로 들어요)</span>'}</button>`).join('')}</div><div class="note" id="snd"></div>`;
}
function fbHtml(q,ok){return `<div class="box${ok?'':' tip'}"><b>${ok?'정답!':'정답은 '+(q.a+1)+'번'}</b>${esc(q.why)}${q.script?`<br><span class="jp">${q.script.map(([v,t])=>({M:'男：',F:'女：',M2:'男2：',F2:'女2：'}[v]||'')+ruby(t)).join('<br>')}</span>`:''}${q.trans?`<details><summary>해석 보기</summary>${esc(q.trans)}</details>`:''}</div>`}
// ---------- 유형별 연습 ----------
let DR=null;
function types(){
if(!DR){app.innerHTML=`<h1>시험 유형별 연습</h1><p class="lead">실제 ${LV} 시험은 아래 ${TYPES.filter(t=>t.groups().length).length}가지 유형으로 나와요. 문제는 공식 문제를 옮긴 게 아니라 같은 형식으로 새로 만든 것이에요.</p>
<div class="box tip"><b>기출 경향: 많이 틀리는 곳</b>${TIPS[LV]||TIPS.N4}</div>
<div class="box"><b>공식 예제도 꼭 풀어 보세요</b>JLPT 공식 사이트에 레벨별 예제 문제가 있어요. 실제 시험지 모양을 확인할 수 있어요.<div class="row"><a class="btn ghost" href="${OFFICIAL_SAMPLES}" target="_blank" rel="noopener">JLPT 공식 예제 문제 열기</a></div><p class="note">${esc(OFFICIAL_SAMPLES)}</p></div>
${SECS.map(sec=>`<h2>${sec}</h2><div class="path">${TYPES.filter(t=>t.sec===sec&&t.groups().length).map(t=>`<button class="step tstep" data-tk="${t.k}"><span class="n jp">${t.jp[0]}</span><span><span class="h3"><span class="jp">${t.jp}</span> · ${t.ko}</span><span class="p">${t.d}</span></span><span class="pct">${ui['best_'+LV+t.k]!=null?`최근 ${ui['best_'+LV+t.k]}%`:'연습하기'}</span></button>`).join('')}</div>`).join('')}`;return}
if(DR.i>=DR.qs.length){const p=Math.round(DR.ok/DR.qs.length*100);ui['best_'+LV+DR.k]=p;saveUi();const t=TBY[DR.k];
app.innerHTML=`<h1>${esc(t.ko)} 결과: ${DR.ok} / ${DR.qs.length}</h1><p class="lead">${p>=80?'이 유형은 잘하고 있어요.':'해설을 다시 읽고 한 번 더 풀어 보세요. 문제는 다시 섞여 나와요.'}</p><div class="row"><button class="btn" data-tk="${DR.k}">다시 풀기</button><button class="btn ghost" id="tback">유형 목록</button></div>`;return}
const q=DR.qs[DR.i],t=TBY[DR.k];
app.innerHTML=`<div class="quiz"><div class="score"><span class="jp">${t.jp} · ${t.ko}</span><span>${DR.i+1} / ${DR.qs.length} · 정답 ${DR.ok}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${DR.i/DR.qs.length*100}%"></i></div>
${q.passage?`<div class="row" style="margin:0 0 8px"><button class="btn ghost" id="dfuri">${DR.furi?'후리가나 끄기':'후리가나 켜기'}</button></div>`:''}
${rtimerHtml(q)}${qHtml(q,DR)}<div class="fb" id="dfb">${DR.answered?fbHtml(q,DR.pick===q.a):''}</div>
<div class="row">${DR.answered?'<button class="btn" id="dnext">다음 문제</button>':''}<button class="btn ghost" id="tback">유형 목록</button></div></div>`;
if(q.audio&&!DR.answered&&!DR.played){DR.played=1;setTimeout(()=>playSeq(q.audio),300)}
}
// 독해 시간 재기: 같은 지문을 푸는 동안 시간을 재고, 첫 답을 고르면 멈춰요
const RCPM={N5:100,N4:120,N3:150,N2:180,N1:220};let RTI=null;
function rtimerHtml(q){const pk=q.passage||q.notice;clearInterval(RTI);if(!pk)return'';
if(DR.tkey!==pk){DR.tkey=pk;DR.t0=Date.now();DR.tdone=null;DR.tn=DR.qs.filter(x=>(x.passage||x.notice)===pk).length}
const len=noR(pk).replace(/\s/g,'').length,tgt=Math.max(1,Math.ceil(len/(RCPM[LV]||150)+DR.tn*0.7));
if(DR.answered&&DR.tdone==null)DR.tdone=Date.now()-DR.t0;
const fmt=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
if(DR.tdone!=null){const ok=DR.tdone<=tgt*60000;return`<div class="rtimer ${ok?'ok':'slow'}">걸린 시간 ${fmt(DR.tdone)} · 목표 ${tgt}분 (${len}자, ${DR.tn}문제) — ${ok?'목표 시간 안에 풀었어요':'실제 시험에서는 조금 더 빨리 읽어야 해요'}</div>`}
setTimeout(()=>{clearInterval(RTI);if(!document.getElementById('rtimer'))return;RTI=setInterval(()=>{const e=document.getElementById('rtimer');if(!e){clearInterval(RTI);return}const ms=Date.now()-DR.t0;e.textContent='경과 '+fmt(ms)+' · 목표 '+tgt+'분';e.classList.toggle('slow',ms>tgt*60000)},1000)},0);
return`<div class="rtimer" id="rtimer">경과 ${fmt(Date.now()-DR.t0)} · 목표 ${tgt}분</div>`}
function startDrill(k){DR={k,qs:shuffle(TBY[k].groups()).flat(),i:0,ok:0,furi:true,answered:false};if(location.hash!=='#types')location.hash='types';else types()}
// ---------- 모의고사 ----------
let MK=null;
const MOCK_PLAN=[['kanjiyomi',4],['hyoki',3],['bunmyaku',4],['iikae',2],['yoho',2],['keishiki',6],['narabe',2],['bunsho',1],['tanbun',1],['chubun',1],['joho',1],['kadai',2],['point',2],['hatsuwa',2],['sokuji',3]];
// 실전 길이: JLPT 공식 문항 수(2020년 12월~)에 맞춘 구성
const FULL_PLAN={N5:[['kanjiyomi',7],['hyoki',5],['bunmyaku',6],['iikae',3],['keishiki',10],['narabe',4],['bunsho',1],['tanbun',1],['chubun',1],['joho',1],['kadai',7],['point',6],['hatsuwa',5],['sokuji',6]],
N4:[['kanjiyomi',7],['hyoki',5],['bunmyaku',8],['iikae',4],['yoho',4],['keishiki',14],['narabe',4],['bunsho',1],['tanbun',4],['chubun',1],['joho',1],['kadai',8],['point',7],['hatsuwa',5],['sokuji',8]],
N3:[['kanjiyomi',8],['hyoki',6],['bunmyaku',11],['iikae',5],['yoho',5],['keishiki',13],['narabe',5],['bunsho',1],['tanbun',4],['chubun',2],['chobun',1],['joho',1],['kadai',6],['point',6],['gaiyo',3],['hatsuwa',4],['sokuji',9]],
N2:[['kanjiyomi',5],['hyoki',5],['gokei',5],['bunmyaku',7],['iikae',5],['yoho',5],['keishiki',12],['narabe',5],['bunsho',1],['tanbun',5],['chubun',3],['togo',1],['shucho',1],['joho',1],['kadai',5],['point',6],['gaiyo',5],['sokuji',12],['togol',4]],
N1:[['kanjiyomi',6],['bunmyaku',7],['iikae',6],['yoho',6],['keishiki',10],['narabe',5],['bunsho',1],['tanbun',4],['chubun',3],['chobun',1],['togo',1],['shucho',1],['joho',1],['kadai',5],['point',6],['gaiyo',5],['sokuji',11],['togol',3]]};
const FULL_MIN={N5:90,N4:115,N3:140,N2:155,N1:165};
// 실제 JLPT 시험 시간(교시별): [이름, 포함 영역, 분]
const PARTS={N5:[['언어지식 (문자·어휘)',['문자·어휘'],20],['언어지식 (문법)·독해',['문법','독해'],40],['청해',['청해'],30]],
N4:[['언어지식 (문자·어휘)',['문자·어휘'],25],['언어지식 (문법)·독해',['문법','독해'],55],['청해',['청해'],35]],
N3:[['언어지식 (문자·어휘)',['문자·어휘'],30],['언어지식 (문법)·독해',['문법','독해'],70],['청해',['청해'],40]],
N2:[['언어지식 (문자·어휘·문법)·독해',['문자·어휘','문법','독해'],105],['청해',['청해'],50]],
N1:[['언어지식 (문자·어휘·문법)·독해',['문자·어휘','문법','독해'],110],['청해',['청해'],55]]};
const MOCK_EXTRA={N1:[['chobun',1],['togo',1],['shucho',1],['gaiyo',2],['togol',2]],N3:[['chobun',1],['gaiyo',2]],N2:[['gokei',3],['togo',1],['shucho',1],['gaiyo',2],['togol',2]]};
// 모의고사 전용 세트(연습 유형에 나오지 않는 문제) 목록
const MOCKSETS=()=>(window[LV+'MOCK']||[]);
function buildMock(full,setId){const plan=full?FULL_PLAN[LV]:[...MOCK_PLAN,...(MOCK_EXTRA[LV]||[])];let qs;
const set=setId&&MOCKSETS().find(x=>x.id===setId);
if(set){const o=LV;LVD.__M={...set,__mock:1};LV='__M';try{qs=plan.flatMap(([k,n])=>{let g=[];try{g=TBY[k].groups()||[]}catch(e){}return g.slice(0,n).flat().map(q=>({...q,sec:TBY[k].sec,tk:k}))})}finally{LV=o;delete LVD.__M}full=true}
else qs=plan.flatMap(([k,n])=>shuffle(TBY[k].groups()).slice(0,n).flat().map(q=>({...q,sec:TBY[k].sec,tk:k})));
if(!full)return {qs,i:0,ans:[],furi:true,full:false,t0:Date.now()};
const P=PARTS[LV],pi=sec=>Math.max(0,P.findIndex(p=>p[1].includes(sec)));qs=qs.map((q,k)=>[q,k]).sort((a,b)=>pi(a[0].sec)-pi(b[0].sec)||a[1]-b[1]).map(x=>x[0]);
let at=0;const parts=P.map(([name,secs,min])=>{const n=qs.filter(q=>secs.includes(q.sec)).length;const o={name,secs,min,from:at,to:at+n,listen:secs.includes('청해')};at+=n;return o});
return {qs,i:0,ans:[],flag:{},furi:false,full:true,t0:Date.now(),parts,pi:0,intro:true,used:[],pal:false,set:set?set.id:null,setTitle:set?set.title:null,setTry:set?((ui.mkset||{})[set.id]||0)+1:0}}
// 실전 모드 남은 시간
let MTI=null;
const partLeft=()=>{const p=MK.parts[MK.pi];return Math.max(0,p.min*60000-(Date.now()-MK.pt0))};
const mleft=()=>{const s=Math.ceil(partLeft()/1000);return '남은 시간 '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function mtick(){clearInterval(MTI);MTI=setInterval(()=>{if(!MK||!MK.full||MK.intro||MK.pi>=MK.parts.length||location.hash!=='#mock'){clearInterval(MTI);return}const e=document.getElementById('mktime');if(e){e.textContent=mleft();e.classList.toggle('low',partLeft()<5*60000)}if(partLeft()<=0){clearInterval(MTI);try{synth&&synth.cancel()}catch(e){}endPart(true)}},1000)}
// 교시 끝내기: 다음 교시 안내 화면으로
function endPart(timeout){const p=MK.parts[MK.pi];MK.used[MK.pi]=Math.round((Date.now()-MK.pt0)/60000);MK.pi++;MK.intro=true;MK.pal=false;MK.timeoutPart=timeout?p.name:null;if(MK.pi<MK.parts.length)MK.i=MK.parts[MK.pi].from;else MK.i=MK.qs.length;mock();window.scrollTo(0,0)}
function mockFull(){if(MK.pi>=MK.parts.length)return mockResult();const p=MK.parts[MK.pi];
if(MK.intro){app.innerHTML=`<div class="quiz">${MK.timeoutPart?`<div class="box tip"><b>시간이 끝났어요</b>「${esc(MK.timeoutPart)}」을(를) 자동으로 제출했어요. 풀지 못한 문제는 오답으로 계산돼요.</div>`:''}
<p class="sub">${MK.set?esc(MK.setTitle)+(MK.setTry>1?` (${MK.setTry}번째 응시)`:' (첫 응시)'):'실전 모의고사 · '+LV} · ${MK.pi+1}교시 / ${MK.parts.length}</p><h1>${esc(p.name)}</h1><p class="lead">${p.to-p.from}문제 · 제한 시간 ${p.min}분</p>
<div class="box">${p.listen?'청해는 실제 시험처럼 음성이 한 번만 나오고, 앞 문제로 돌아갈 수 없어요. 들으면서 바로 답을 고르세요.':'이 교시 안에서는 이전 문제로 돌아가거나 문제 목록에서 원하는 문제로 이동할 수 있어요. 헷갈리는 문제는 "검토 표시"를 해 두세요. 교시를 제출하면 다시 돌아올 수 없어요.'}</div>
<div class="row"><button class="btn" id="mkstart">${MK.pi===0?'시험 시작':'다음 교시 시작'}</button><button class="btn ghost" id="mkquit">그만두기</button></div></div>`;return}
const q=MK.qs[MK.i],t=TBY[q.tk],k=MK.i-p.from,n=p.to-p.from;const ansN=MK.ans.slice(p.from,p.to).filter(x=>x!=null).length;const fl=Object.keys(MK.flag).filter(x=>x>=p.from&&x<p.to&&MK.flag[x]).length;
app.innerHTML=`<div class="quiz"><div class="score"><span>${esc(p.name)} · <span class="jp">${t.jp}</span></span><span>${k+1} / ${n} · <span id="mktime" class="${partLeft()<5*60000?'low':''}">${mleft()}</span></span></div><div class="meter" style="margin-bottom:10px"><i style="width:${ansN/n*100}%"></i></div>
${p.listen?'':`<div class="row mknav"><button class="btn ghost" id="mkprev" ${k===0?'disabled':''}>← 이전</button><button class="btn ghost${MK.flag[MK.i]?' flagon':''}" id="mkflag">${MK.flag[MK.i]?'★ 검토 표시됨':'☆ 검토 표시'}</button><button class="btn ghost" id="mkpal">문제 목록 (${ansN}/${n})</button><button class="btn ghost" id="mknext" ${k===n-1?'disabled':''}>다음 →</button></div>
${MK.pal?`<div class="pal">${Array.from({length:n},(_,j)=>{const g=p.from+j;return`<button class="${MK.ans[g]!=null?'a':''}${MK.flag[g]?' f':''}${g===MK.i?' c':''}" data-mkj="${g}">${j+1}</button>`}).join('')}</div><p class="note">채워진 칸: 답함 · ★: 검토 표시 · 빈 칸: 아직 안 풂</p>`:''}`}
${qHtml(q,{furi:false,strict:true,sel:MK.ans[MK.i]})}
<div class="row">${p.listen?`<button class="btn ghost" id="mknext">${k===n-1?'마지막 문제예요':'다음 문제 →'}</button>`:''}<button class="btn${k===n-1?'':' ghost'}" id="mkpartsub">이 교시 제출 (${ansN}/${n} 답함${fl?` · 검토 ${fl}`:''})</button><button class="btn ghost" id="mkquit">그만두기</button></div></div>`;
if(q.audio&&MK.playedI!==MK.i){MK.playedI=MK.i;setTimeout(()=>playSeq(q.audio),300)}mtick()}
// 응시 기록
const MH=()=>'mh'+LV;
function mhistHtml(){const h=ui[MH()]||[];const best=ui[MB()];if(!h.length)return best!=null?`<p class="note">지금까지 최고 점수: ${best}점 / 180 (참고용 환산 점수)</p>`:'';
const fmt=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
return `<h2>응시 기록</h2><p class="note">최고 점수 ${best!=null?best:'-'}점 · 총 ${h.length}회. 점수는 정답률을 180점으로 바꾼 참고용 환산 점수예요.</p><div class="mh"><div class="mhr mhh"><span>날짜</span><span>모드</span><span>점수</span><span>${SCORE[LV].parts.map(p=>esc(p[0].replace(/\(.*\)/,''))).join(' / ')}</span></div>${h.slice().reverse().slice(0,15).map((x,i,arr)=>{const prev=h.slice(0,h.length-1-i).reverse().find(y=>y.full===x.full&&(y.set||null)===(x.set||null));const df=prev?x.tot-prev.tot:null;return`<div class="mhr"><span>${fmt(x.d)}</span><span>${x.set?esc(x.set):x.full?'실전':'빠른'}</span><span><b>${x.tot}</b>${df!=null?` <span class="${df>=0?'up':'down'}">${df>=0?'+':''}${df}</span>`:''}</span><span>${x.parts.join(' / ')}</span></div>`}).join('')}</div>`}
function mock(){
if(MK&&MK.full)return mockFull();
if(!MK){app.innerHTML=`<h1>${LV} 실전 모의고사</h1>
<p class="lead">실제 시험의 모든 유형을 넣었어요. 문자·어휘, 문법, 독해, 청해를 합쳐 35~40문제 정도이고, 답은 마지막에 한꺼번에 채점해요. 매번 새로 섞여 나와요.</p>
<div class="box"><b>${LV} 합격 기준 (참고)</b>총점 180점 중 ${SCORE[LV].pass}점 이상, 그리고 ${SCORE[LV].parts.map(p=>`${p[0]} ${p[2]}점 중 ${p[3]}점 이상`).join(', ')}. 정확한 기준은 JLPT 공식 사이트에서 확인하세요.</div>
<div class="box tip"><b>두 가지 모드</b>빠른 모의고사(연습 모드)는 약 40문제로 20~30분이면 끝나요. 후리가나 전환, 다시 듣기, 음성 속도 조절을 쓸 수 있어요.<br>실전 모드는 실제 시험과 같은 유형별 문항 수(약 ${({N5:67,N4:85,N3:102,N2:107,N1:100})[LV]}문제)로, 실제 시험처럼 교시마다 따로 시간을 재요(${PARTS[LV].map(p=>`${p[0]} ${p[2]}분`).join(' → ')}). 교시 안에서는 이전 문제로 돌아가거나 검토 표시를 할 수 있고, 청해는 음성이 한 번만 나오며 앞 문제로 돌아갈 수 없어요. 시간이 끝나면 그 교시는 자동으로 제출돼요.</div>
${MOCKSETS().length?`<div class="box"><b>처음 보는 문제로 실력 확인</b>아래 세트는 유형별 연습에 한 번도 나오지 않는 문제(문항·독해 지문·청해 대본 모두)로만 만든 실전 모의고사예요. 실제 시험처럼 교시별 시간을 재요. 실력을 정확히 보려면 각 세트를 처음 풀 때의 결과를 기준으로 삼으세요.<div class="row">${MOCKSETS().map(x=>{const n=(ui.mkset||{})[x.id]||0;return`<button class="btn" data-mkset="${x.id}">${esc(x.title)}${n?` (${n}번 풀었어요)`:' (아직 안 풀었어요)'}</button>`}).join('')}</div></div>`:''}
<p class="note">아래 두 모드는 유형별 연습과 같은 문제은행에서 골라요. 연습에서 이미 본 문제가 섞일 수 있어요.</p>
<div class="row"><button class="btn" id="mkgo">빠른 모의고사</button><button class="btn" id="mkfull">실전 길이로 풀기</button><a class="btn ghost" href="#types">유형별 연습</a><a class="btn ghost" href="${OFFICIAL_SAMPLES}" target="_blank" rel="noopener">공식 예제 문제</a></div>${mhistHtml()}`;return}
if(MK.i>=MK.qs.length)return mockResult();
const q=MK.qs[MK.i],n=MK.qs.length,t=TBY[q.tk];
app.innerHTML=`<div class="quiz"><div class="score"><span>${MK.full?'실전 · ':''}${esc(q.sec)} · <span class="jp">${t.jp}</span></span><span>${MK.i+1} / ${n}${MK.full?` · <span id="mktime">${mleft()}</span>`:''}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${MK.i/n*100}%"></i></div>
${(q.passage&&!MK.full)?`<div class="row" style="margin:0 0 8px"><button class="btn ghost" id="mkfuri">${MK.furi?'후리가나 끄기':'후리가나 켜기'}</button></div>`:''}
${qHtml(q,{furi:MK.furi,reveal:MK.reveal,strict:MK.full})}
<div class="row"><button class="btn ghost" id="mkquit">그만두기</button>${MK.full?'<button class="btn ghost" id="mksubmit">여기서 제출하기</button>':''}</div></div>`;
if(q.audio&&MK.playedI!==MK.i){MK.playedI=MK.i;setTimeout(()=>playSeq(q.audio),300)}
if(MK.full)mtick();
}
function mockResult(){
const secs={};MK.qs.forEach((q,k)=>{const s=secs[q.sec]||(secs[q.sec]={c:0,t:0});s.t++;if(MK.ans[k]===q.a)s.c++});
const SC=SCORE[LV];const pv=SC.parts.map(([nm,ks,mx,mn])=>{const c=ks.reduce((x,k)=>[x[0]+(secs[k]?secs[k].c:0),x[1]+(secs[k]?secs[k].t:0)],[0,0]);return[nm,Math.round(c[0]/Math.max(1,c[1])*mx),mx,mn]});
const tot=pv.reduce((x,p)=>x+p[1],0),pass=tot>=SC.pass&&pv.every(p=>p[1]>=p[3]);
if(!MK.saved){MK.saved=1;const h=ui[MH()]||(ui[MH()]=[]);MK.prev=h.slice().reverse().find(y=>y.full===MK.full&&(y.set||null)===(MK.set||null));if(MK.set){ui.mkset=ui.mkset||{};ui.mkset[MK.set]=(ui.mkset[MK.set]||0)+1}h.push({d:Date.now(),full:MK.full,set:MK.set||undefined,tot,pass,parts:pv.map(p=>p[1]),n:MK.qs.length,c:MK.qs.filter((q,k)=>MK.ans[k]===q.a).length,min:Math.max(1,Math.round((Date.now()-MK.t0)/60000))});if(h.length>100)h.splice(0,h.length-100);if(ui[MB()]==null||tot>ui[MB()])ui[MB()]=tot;saveUi();MK.qs.forEach((q,k)=>DAY.acc(LV,q.sec,MK.ans[k]===q.a));DAY.inc('mock');if(window.SRS)MK.qs.forEach((q,k)=>{if(MK.ans[k]!==q.a)SRS.addWrong(q,'mock')})}
const wrong=MK.qs.map((q,k)=>[q,k]).filter(([q,k])=>MK.ans[k]!==q.a);
const weakT=[...new Set(wrong.map(([q])=>q.tk))];
// 영역별 정답률과 취약 유형 (결과 첫 줄)
const acc=SC.parts.map(([nm,ks])=>{const c=ks.reduce((x,k)=>[x[0]+(secs[k]?secs[k].c:0),x[1]+(secs[k]?secs[k].t:0)],[0,0]);return[nm.replace(/\(.*\)/,'').trim(),c[0],c[1],c[1]?Math.round(c[0]/c[1]*100):0]});
const byT={};MK.qs.forEach((q,k)=>{const o=byT[q.tk]||(byT[q.tk]={c:0,t:0});o.t++;if(MK.ans[k]===q.a)o.c++});
const weak=Object.entries(byT).map(([k,o])=>[k,o.c,o.t,o.c/o.t]).filter(x=>x[3]<.7).sort((a,b)=>a[3]-b[3]||b[2]-a[2]).slice(0,3);
app.innerHTML=`${MK.timeout?'<div class="box tip"><b>시간이 끝났어요</b>실제 시험처럼 자동으로 제출했어요. 풀지 못한 문제는 오답으로 계산돼요.</div>':''}<h1>${acc.map(x=>`${esc(x[0])} ${x[3]}%`).join(' · ')}</h1>
<p class="lead">${weak.length?`취약 유형: ${weak.map(([k,c,t])=>`${esc(TBY[k].ko)} ${c}/${t}`).join(', ')}`:'정답률 70% 아래인 유형이 없어요.'}</p>
<p class="note">${MK.set?(MK.setTry>1?`${esc(MK.setTitle)} · ${MK.setTry}번째 응시예요. 이미 본 문제라서 실제 실력보다 높게 나올 수 있어요.`:`${esc(MK.setTitle)} · 첫 응시 결과예요. 연습에 나오지 않는 문제라서 지금 실력을 가장 잘 보여 줘요.`):(MOCKSETS().length?'유형별 연습과 같은 문제은행에서 골랐어요. 이미 본 문제가 섞여 있으면 실제 실력보다 높게 나올 수 있어요. 처음 보는 문제로 확인하려면 전용 모의고사 세트를 풀어 보세요.':'유형별 연습과 같은 문제은행에서 골랐어요. 이미 본 문제가 섞여 있으면 실제 실력보다 높게 나올 수 있어요.')}${MK.prev?` · 지난번 같은 모드 ${MK.prev.tot}점 → 이번 ${tot}점`:''}</p>
<div class="box"><b>참고 환산 점수 ${tot} / 180</b>정답률을 그대로 180점으로 바꾼 숫자라서 합격 여부를 알려 주지 않아요. 실제 JLPT는 문항반응이론(IRT)으로 계산한 척도 점수예요. 참고로 합격 기준은 총점 ${SC.pass}점 이상이고 영역마다 최소 점수가 있어요. 이번 환산으로는 ${pass?'두 기준에 모두 닿았어요':'아직 닿지 않은 기준이 있어요'}.</div>
<div class="path">${pv.map(([nm,v,m,min])=>`<div class="step"><span class="n">${v>=min?'✓':'!'}</span><span><h3>${nm}</h3><p>${v} / ${m}점 (최소 ${min}점)</p><span class="meter"><i style="width:${v/m*100}%"></i></span></span><span class="pct"></span></div>`).join('')}</div>
<p class="note">${MK.full?`실전 ${MK.qs.length}문제 · 안 푼 문제 ${MK.qs.filter((q,k)=>MK.ans[k]==null).length}개 · 교시별 걸린 시간: ${MK.parts.map((p,i)=>`${p.name} ${MK.used[i]??'-'}/${p.min}분`).join(', ')}. `:''}${SECS.filter(k=>secs[k]).map(k=>`${k} ${secs[k].c}/${secs[k].t}`).join(' · ')}. 이 점수는 정답률을 180점으로 바꾼 참고용 환산 점수예요. 실제 JLPT는 문항반응이론(IRT)으로 계산한 척도 점수라서 같은 정답률이어도 점수가 달라질 수 있어요.</p>
${weakT.length?`<h2>더 연습할 유형</h2><div class="chips">${weakT.map(k=>`<button class="chip" data-tk="${k}">${TBY[k].ko}</button>`).join('')}</div>`:''}
${wrong.length?`<h2>틀린 문제 해설</h2>${wrong.map(([q,k])=>`<div class="box tip"><b>${k+1}번 · ${esc(TBY[q.tk].ko)}</b><span class="qq jp">${q.q}</span><br>정답: <span class="${q.raw?'':'jp'}">${q.raw?esc(q.o[q.a]):ruby(q.o[q.a])}</span><br>${esc(q.why)}</div>`).join('')}`:''}
<div class="row"><button class="btn" id="mkagain">다시 풀기</button><a class="btn ghost" href="#home">홈으로</a></div>`;
}
// ---------- 듣기 자료 ----------
function res(){
let done={};try{done=JSON.parse(localStorage.getItem('kaidan-res')||'{}')}catch(e){}
const vi=ui.vid||VIDEOS[0][0],vlist=ui.vlist;
const src=vlist?`https://www.youtube-nocookie.com/embed/videoseries?list=${vlist}`:`https://www.youtube-nocookie.com/embed/${vi}?rel=0`;
app.innerHTML=`<h1>듣기 자료</h1><p class="lead">이 사이트의 청해는 기기 음성이라 실제 사람 목소리와 달라요. 진짜 일본어 소리로 들어 보세요.</p>
<h2>여기서 바로 보기: 왕초보 영상</h2><p class="lead">그림을 보면서 아주 쉬운 일본어만으로 이야기하는 영상이에요. 번역 없이 그림으로 뜻을 짐작하는 연습이에요. 히라가나와 N5 단어를 조금 익힌 뒤에 보세요.</p>
<div class="video"><iframe src="${src}" title="일본어 듣기 영상" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
<p class="note">영상 출처: YouTube 채널 "にほんごのじかん | Japanese Comprehensible Input". 영상은 YouTube에서 재생돼요.</p>
<div class="vlist">${VIDEOS.map(([id,t,m],i)=>`<button class="vrow${!vlist&&id===vi?' on':''}" data-vid="${id}"><span class="n">${i+1}</span><span><span class="h3">${esc(t)}</span><span class="p">${esc(m)}</span></span></button>`).join('')}</div>
<div class="row">${PLAYLISTS.map(([id,t])=>`<button class="btn ${vlist===id?'':'ghost'}" data-vlist="${id}">재생목록: ${esc(t)}</button>`).join('')}</div>
<h2>더 듣기: 무료 자료</h2><p class="lead">위에서부터 순서대로 하면 돼요.</p>
<div class="path">${RESOURCES.map((r,i)=>`<div class="step res"><span class="n">${i+1}</span><span><span class="h3">${esc(r.name)}</span><span class="p">${esc(r.by)} · ${esc(r.lv)} · 시작 시점: ${esc(r.when)}</span><p>${esc(r.what)}</p><p class="tipline">${esc(r.how)}</p><span class="row" style="margin-top:6px"><a class="btn" href="${r.url}" target="_blank" rel="noopener">열기</a><button class="btn ghost" data-resd="${i}">${done[i]?'✓ 듣는 중':'듣기 시작했어요'}</button></span><span class="note" style="display:block">${esc(r.url)}</span></span></div>`).join('')}</div>
<div class="box"><b>듣기 공부 요령</b>1) 처음엔 글자 없이 듣기 → 2) 대본·자막 보며 확인 → 3) 다시 글자 없이 듣기. 매일 10분이라도 꾸준히 듣는 게 한 번에 오래 듣는 것보다 효과가 커요.</div>`;
}
// ---------- 라우터 ----------
function route(){
const r=(location.hash||'#home').slice(1).split('/')[0];const v=MODS[r]?r:['home','quiz','review','read','listen','mock','types','res','news','reader','cards','wrong','mywords','stats','verbs','compare','conv','shadow','search','sakubun','talk','pitch','story','sent','diag','learn','exam'].includes(r)?r:'home';
if(MODS[v]){const ml=MODS[v].lv||'N5';if(ml!==LV&&LVD[ml]){LV=ml;ui.lv=LV;saveUi()}}
nav(v);
if(v!=='mock')MK=null;if(v!=='types')DR=null;if(v==='home')home();else if(v==='quiz')quiz();else if(v==='review')review();else if(v==='read')read();else if(v==='listen')listen();else if(v==='mock')mock();else if(v==='types')types();else if(v==='res')res();else if(v==='news'){window.newsPage?newsPage():home()}else if(v==='reader'){window.readerPage?readerPage():home()}else if(v==='cards'){window.cardsPage?cardsPage():home()}else if(v==='wrong'){window.wrongPage?wrongPage():home()}else if(v==='mywords'){window.mywordsPage?mywordsPage():home()}else if(v==='stats'){window.statsPage?statsPage():home()}else if(v==='verbs'){window.verbsPage?verbsPage():home()}else if(v==='compare'){window.comparePage?comparePage():home()}else if(v==='conv'){window.convPage?convPage():home()}else if(v==='shadow'){window.shadowPage?shadowPage():home()}else if(v==='search'){window.searchPage?searchPage():home()}else if(v==='sakubun'){window.sakubunPage?sakubunPage():home()}else if(v==='talk'){window.talkPage?talkPage():home()}else if(v==='pitch'){window.pitchPage?pitchPage():home()}else if(v==='story'){window.storyPage?storyPage():home()}else if(v==='diag'){window.diagPage?diagPage():home()}else if(v==='sent'){window.sentPage?sentPage():home()}else if(v==='learn'||v==='exam')catPage(v);else if(MODS[v].kind==='kana')kana(v);else ({vocab,kanji,grammar})[MODS[v].kind](v);
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
app.addEventListener('click',e=>{
const t=e.target.closest('button');if(!t)return;const d=t.dataset;const r=(location.hash||'#home').slice(1);
if(d.nodiag){ui.noDiag=1;saveUi();route();return}
if(d.rate){ui.rate=+d.rate;saveUi();document.querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('on',+b.dataset.rate===ui.rate));return}
if(d.write!==undefined){window.openWrite&&openWrite(d.write,d.wg);return}
if(d.a!==undefined){answer(t);return}
if(d.pg!==undefined){answerP(t);return}
if(d.ri!==undefined){ui[PK('read')].i=+d.ri;saveUi();read();window.scrollTo(0,0);return}
if(t.id==='furi'){const u=ui[PK('read')];u.furi=!u.furi;saveUi();read();return}
if(d.li!==undefined){ui[PK('listen')].i=+d.li;saveUi();listen();window.scrollTo(0,0);return}
if(d.play==='r'){playSeq([['N',D().READING[ui[PK('read')].i].text]]);return}
if(d.play==='l'){const L=D().LISTEN[ui[PK('listen')].i];playSeq([['N',L.sit],...L.lines,['N',L.sit.split('。').slice(1).join('。')]]);return}
if(d.play==='ls'||d.sayseq!==undefined){playSeq(D().LISTEN[ui[PK('listen')].i].lines);return}
if(t.id==='mkgo'||t.id==='mkfull'||t.id==='mkagain'){MK=t.id==='mkagain'&&MK&&MK.set?buildMock(true,MK.set):buildMock(t.id==='mkfull'||(t.id==='mkagain'&&MK&&MK.full));mock();window.scrollTo(0,0);return}
if(d.mkset){MK=buildMock(true,d.mkset);mock();window.scrollTo(0,0);return}
if(d.qa!==undefined&&location.hash==='#mock'&&MK&&MK.full){const p=MK.parts[MK.pi];MK.ans[MK.i]=+d.qa;if(MK.i<p.to-1){if(p.listen)try{synth&&synth.cancel()}catch(e){}MK.i++;window.scrollTo(0,0)}mock();return}
if(d.qa!==undefined&&location.hash==='#mock'&&MK){MK.ans[MK.i]=+d.qa;MK.i++;MK.reveal=0;try{synth&&synth.cancel()}catch(e){}mock();window.scrollTo(0,0);return}
if(MK&&MK.full&&location.hash==='#mock'){const p=MK.parts[MK.pi];
 if(t.id==='mkstart'){MK.intro=false;MK.timeoutPart=null;MK.pt0=Date.now();MK.i=p.from;mock();window.scrollTo(0,0);return}
 if(t.id==='mkprev'&&!p.listen&&MK.i>p.from){MK.i--;mock();window.scrollTo(0,0);return}
 if(t.id==='mknext'&&MK.i<p.to-1){try{synth&&synth.cancel()}catch(e){}MK.i++;mock();window.scrollTo(0,0);return}
 if(t.id==='mkflag'){MK.flag[MK.i]=!MK.flag[MK.i];mock();return}
 if(t.id==='mkpal'){MK.pal=!MK.pal;mock();return}
 if(d.mkj!==undefined&&!p.listen){MK.i=+d.mkj;MK.pal=false;mock();window.scrollTo(0,0);return}
 if(t.id==='mkpartsub'){const un=Array.from({length:p.to-p.from},(_,j)=>p.from+j).filter(g=>MK.ans[g]==null).length,fl=Object.keys(MK.flag).filter(x=>x>=p.from&&x<p.to&&MK.flag[x]).length;
  if(!t.dataset.sure&&(un||fl)){t.dataset.sure=1;t.textContent=`안 푼 문제 ${un}개${fl?`, 검토 표시 ${fl}개`:''}가 있어요. 한 번 더 누르면 제출해요`;return}
  if(!t.dataset.sure){t.dataset.sure=1;t.textContent='한 번 더 누르면 이 교시를 제출해요';return}
  clearInterval(MTI);try{synth&&synth.cancel()}catch(e){}endPart(false);return}}
if(d.qa!==undefined&&DR){if(DR.answered)return;DR.answered=true;DR.pick=+d.qa;const q=DR.qs[DR.i];{const sec=TBY[DR.k].sec,ok=DR.pick===q.a;DAY.inc('drill');if(ok)DAY.inc('drillok');if(sec==='독해')DAY.inc('read');if(sec==='청해')DAY.inc('listen');DAY.acc(LV,sec,ok)}if(DR.pick===q.a){DR.ok++;window.SRS&&SRS.okWrong(q)}else window.SRS&&SRS.addWrong({...q,tk:DR.k,sec:TBY[DR.k].sec},'drill');try{synth&&synth.cancel()}catch(e){}types();return}
if(d.qplay&&(MK||DR)){const q=location.hash==='#mock'?MK.qs[MK.i]:DR.qs[DR.i];playSeq(q.audio);return}
if(d.reveal&&(MK||DR)){if(location.hash==='#mock'){MK.reveal=1;mock()}else{DR.reveal=1;types()}return}
if(t.id==='dnext'){DR.i++;DR.answered=false;DR.reveal=0;DR.played=0;types();window.scrollTo(0,0);return}
if(t.id==='dfuri'){DR.furi=!DR.furi;types();return}
if(d.tk){startDrill(d.tk);window.scrollTo(0,0);return}
if(t.id==='tback'){DR=null;types();return}
if(d.vid){ui.vid=d.vid;ui.vlist=null;saveUi();res();$('.video').scrollIntoView({block:'start'});return}
if(d.vlist){ui.vlist=d.vlist;saveUi();res();$('.video').scrollIntoView({block:'start'});return}
if(d.resd!==undefined){let o={};try{o=JSON.parse(localStorage.getItem('kaidan-res')||'{}')}catch(e){}o[d.resd]=!o[d.resd];try{localStorage.setItem('kaidan-res',JSON.stringify(o))}catch(e){}res();return}
if(t.id==='mkfuri'){MK.furi=!MK.furi;mock();return}
if(t.id==='mkquit'){MK=null;clearInterval(MTI);mock();return}
if(t.id==='mksubmit'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='한 번 더 누르면 제출해요';return}MK.i=MK.qs.length;clearInterval(MTI);try{synth&&synth.cancel()}catch(e){}mock();window.scrollTo(0,0);return}
if(d.say!==undefined&&!d.vs){say(d.say);return}
if(d.g!==undefined){ui[r].g=+d.g;ui[r].i=0;saveUi();kana(r);return}
if(d.ki!==undefined){ui[r].i=+d.ki;saveUi();kana(r);say(MODS[r].groups[ui[r].g][1][ui[r].i][0]);return}
if(d.kmove){const M=MODS[r],u=ui[r];u.i+=+d.kmove;if(u.i>=M.groups[u.g][1].length){u.g=(u.g+1)%M.groups.length;u.i=0}else if(u.i<0){u.g=(u.g-1+M.groups.length)%M.groups.length;u.i=M.groups[u.g][1].length-1}saveUi();kana(r);return}
if(d.quiz){const m=d.quiz,M=MODS[m];const g=d.grp!==undefined?+d.grp:null;const it=M.items.filter(i=>g===null||i.g===g);startQuiz(m,it.map(i=>[m,i.id]),g===null?`${M.name} 전체 퀴즈`:`${M.name} · ${M.groups[g][0]} 퀴즈`);return}
if(d.pq){const p=PAIRS[d.pq][+d.pi][0];startQuiz(d.pq,p.map(k=>[d.pq,k]),`헷갈리는 글자: ${p.join(' ')}`);return}
if(d.vg!==undefined){ui[r].g=+d.vg;saveUi();vocab(r);return}
if(d.vs){const x=MODS[r].by[d.vs];say(x.say);t.classList.toggle('open');return}
if(t.id==='hide'){ui[r].hide=!ui[r].hide;saveUi();vocab(r);return}
if(d.kg!==undefined){ui[r].g=+d.kg;ui[r].sel=null;saveUi();kanji(r);return}
if(d.kk){ui[r].sel=d.kk;saveUi();kanji(r);say(MODS[r].by[d.kk].say);return}
if(d.gg!==undefined){ui[r].g=+d.gg;saveUi();grammar(r);return}
if(d.mode){Q.mode=d.mode;quiz();return}
if(t.id==='nx'){quiz();return}
if(t.id==='inst'&&INSTALL){INSTALL.prompt();INSTALL.userChoice.finally(()=>{INSTALL=null;route()});return}
if(t.id==='noinst'){ui.noInstall=1;saveUi();route();return}
if(t.id==='qiskip'){inputAnswer('?');return}
if(t.id==='rv'){startQuiz(null,weakList(),'약한 것 복습','review');return}
if(t.id==='exp'){save();saveUi();const all={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(kaidan-|jp_)/.test(k))all[k]=localStorage.getItem(k)}}catch(e){}const code='KAIDAN2:'+btoa(unescape(encodeURIComponent(JSON.stringify({v:2,all}))));$('#xbox').innerHTML=`<textarea class="code" readonly id="xcode">${esc(code)}</textarea><div class="row"><button class="btn" id="xcopy">복사하기</button></div><p class="note" id="xmsg">이 코드를 다른 기기의 "기록 코드 붙여 넣기"에 넣으세요. 메모 앱이나 나에게 보내는 메시지로 옮기면 편해요.</p>`;return}
if(t.id==='xcopy'){const ta=$('#xcode');ta.select();const ok=()=>$('#xmsg').textContent='복사했어요.';try{navigator.clipboard.writeText(ta.value).then(ok,()=>{try{document.execCommand('copy');ok()}catch(e){$('#xmsg').textContent='자동 복사가 안 돼요. 코드를 길게 눌러 직접 복사해 주세요.'}})}catch(e){try{document.execCommand('copy');ok()}catch(e2){}}return}
if(t.id==='impshow'){$('#xbox').innerHTML=`<textarea class="code" id="icode" placeholder="KAIDAN으로 시작하는 코드를 붙여 넣으세요"></textarea><div class="row"><button class="btn" id="imp">이 기록으로 바꾸기</button></div><p class="note" id="imsg">지금 이 기기의 기록은 붙여 넣은 기록으로 바뀌어요.</p>`;return}
if(t.id==='imp'){const v=($('#icode').value||'').replace(/\s/g,'');try{const v2=v.startsWith('KAIDAN2:');if(!v2&&!v.startsWith('KAIDAN1:'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(v.slice(8)))));if(v2){if(!o||typeof o.all!=='object')throw 0}else if(!o||typeof o.st!=='object'||typeof o.ui!=='object')throw 0;
if(!t.dataset.sure){t.dataset.sure=1;t.textContent='한 번 더 누르면 바뀌어요';return}
if(v2){try{const del=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(kaidan-|jp_)/.test(k))del.push(k)}del.forEach(k=>localStorage.removeItem(k));for(const k in o.all)if(/^(kaidan-|jp_)/.test(k))localStorage.setItem(k,o.all[k])}catch(e){}try{st=JSON.parse(localStorage.getItem('kaidan-st')||'{}')}catch(e){st={}}try{ui=JSON.parse(localStorage.getItem('kaidan-ui')||'{}')}catch(e){ui={}}}else{st=o.st;ui=o.ui;save();saveUi();try{localStorage.setItem('kaidan-res',JSON.stringify(o.r||{}))}catch(e){}}window.SRS&&SRS.reload();DAY.reload();review();$('#rsmsg').textContent='기록을 가져왔어요.'}catch(e){$('#imsg').textContent='코드가 올바르지 않아요. 처음부터 끝까지 빠짐없이 붙여 넣었는지 확인해 주세요.'}return}
if(t.id==='reset'){if(t.dataset.sure){st={};save();try{['kaidan-srs','kaidan-srsmeta','kaidan-wrong','kaidan-log','kaidan-acc'].forEach(k=>localStorage.removeItem(k))}catch(e){}window.SRS&&SRS.reload();DAY.reload();review();$('#rsmsg').textContent='퀴즈·카드·오답 기록을 지웠어요. 내 단어장과 설정은 그대로예요.'}else{t.dataset.sure=1;t.textContent='한 번 더 누르면 정말 지워요'}return}
});
$('#lvsw').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b||b.dataset.lv===LV)return;LV=b.dataset.lv;ui.lv=LV;saveUi();MK=null;DR=null;if(location.hash==='#home'||!location.hash)route();else location.hash='home';window.scrollTo(0,0)});
document.addEventListener('keydown',e=>{
const r=(location.hash||'#home').slice(1);
if(r==='quiz'&&/^[1-4]$/.test(e.key)){const b=app.querySelectorAll('.opts button')[+e.key-1];if(b)answer(b)}
if(r==='quiz'&&e.key==='Enter'&&$('#nx'))quiz();
if(MODS[r]&&MODS[r].kind==='kana'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const b=app.querySelector(`[data-kmove="${e.key==='ArrowRight'?1:-1}"]`);if(b)b.click()}
});
function groupsAt(lv,k){const o=LV;if(!LVD[lv]||!TBY[k])return[];LV=lv;try{return TBY[k].groups()||[]}catch(e){return[]}finally{LV=o}}
function setLevel(l){if(!LVD[l])return;LV=l;ui.lv=l;saveUi();MK=null;DR=null;location.hash='home';route();window.scrollTo(0,0)}
window.APP={groupsAt,setLevel,MODS,ORDERS,TBY,TYPES,LEVELS,SCORE,FULL_MIN,LVD,getLV:()=>LV,ui:()=>ui,saveUi,say,playSeq,qHtml,fbHtml,shuffle,weakList,nav,startQuiz,mastery,prog,mhistHtml,MB,
 goFirst(k){const P=PK(k),n=k==='read'?D().READING.length:D().LISTEN.length,u=ui[P]||(ui[P]={i:0,furi:true});const i=Array.from({length:n},(_,i)=>i).find(i=>!(st[P+':'+i]&&st[P+':'+i].done));u.i=i==null?0:i;saveUi();location.hash=k}};
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
window.ruby=ruby;window.getLV=()=>LV;window.noR=noR;window.rateHtml=rateHtml;
route();
}
