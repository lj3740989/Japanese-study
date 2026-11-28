{
// ---------- 데이터 정리 ----------
const kanaItems=(G,mod)=>G.flatMap((g,gi)=>g[1].map(x=>({id:x[0],jp:x[0],ro:x[1],ko:x[2],mn:x[3],w:x[4],wk:x[5],g:gi,say:x[0]})));
const readOf=s=>{const m=/\(([^,]+),\s*([^)]+)\)/.exec(s);return m?{w:s.split('(')[0],r:m[1],k:m[2]}:{w:s,r:'',k:''}};
const MODS={
hira:{name:'히라가나',short:'あ 히라가나',desc:'일본어의 기본 글자 46자',groups:HIRA,items:kanaItems(HIRA),kind:'kana'},
kata:{name:'가타카나',short:'ア 가타카나',desc:'외래어에 쓰는 글자 46자',groups:KATA,items:kanaItems(KATA),kind:'kana'},
daku:{name:'탁음·반탁음',short:'が 탁음',desc:'゛와 ゜가 붙은 글자 25자',groups:DAKU,items:kanaItems(DAKU),kind:'kana'},
yoon:{name:'요음',short:'きゃ 요음',desc:'작은 ゃゅょ가 붙는 소리 33개',groups:YOON,items:kanaItems(YOON),kind:'kana'},
vocab:{name:'N5 단어',short:'語 단어',desc:'',groups:VOCAB,kind:'vocab',items:VOCAB.flatMap((c,ci)=>c[1].trim().split('\n').map(l=>{const[a,b,m]=l.split('|');return{id:a+'|'+b,jp:a,read:b,ko:m,g:ci,say:(b||a).replace(/～/g,'').split('・')[0]}}))},
kanji:{name:'N5 한자',short:'字 한자',desc:'',groups:KANJI,kind:'kanji',items:KANJI.flatMap((c,ci)=>c[1].trim().split('\n').map(l=>{const[k,ko,on,kun,ex]=l.split('|');const e=readOf(ex);return{id:k,jp:k,ko,on,kun,ex:e,g:ci,say:e.r||k}}))},
grammar:{name:'N5 문법',short:'文 문법',desc:'',groups:GRAMMAR,kind:'grammar',items:GRAMMAR.flatMap((c,ci)=>c[1].map(o=>({id:o.t,jp:o.t,ko:o.m,o,g:ci,say:o.ex[0][1]})))}
};
MODS.vocab.desc=`생활 필수 단어 ${MODS.vocab.items.length}개`;
MODS.kanji.desc=`N5 한자 ${MODS.kanji.items.length}자, 한국 한자음과 연결`;
MODS.grammar.desc=`기초 문법 ${MODS.grammar.items.length}개, 예문과 함께`;
const ORDER=['hira','kata','daku','yoon','vocab','kanji','grammar'];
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
const mastery=(m,id)=>{const s=st[key(m,id)];if(!s||!s.c)return 0;return s.c>=2&&s.w<.6?2:1};
const prog=m=>{const it=MODS[m].items;const d=it.filter(i=>mastery(m,i.id)===2).length;return{d,t:it.length,p:Math.round(d/it.length*100)}};
let ui={};try{ui=JSON.parse(localStorage.getItem('kaidan-ui')||'{}')}catch(e){}
const saveUi=()=>{try{localStorage.setItem('kaidan-ui',JSON.stringify(ui))}catch(e){}};
// ---------- 음성 ----------
const synth=window.speechSynthesis;let voices=[];
try{const lv=()=>{voices=synth.getVoices().filter(v=>/^ja/i.test(v.lang))};lv();synth.onvoiceschanged=lv}catch(e){}
function say(t){try{if(!synth)throw 0;synth.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\s/g,''));u.lang='ja-JP';u.rate=.8;if(voices[0])u.voice=voices[0];synth.speak(u)}catch(e){const n=document.getElementById('snd');if(n)n.textContent='이 기기에서는 음성 재생이 지원되지 않아요.'}}
// ---------- 공통 ----------
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fs=t=>{const n=[...t].length;return n<=1?150:n<=2?110:n<=3?84:n<=5?60:n<=8?44:30};
const chips=(arr,sel,attr)=>arr.map((g,i)=>`<button class="chip${sel(i)?' on':''}" data-${attr}="${i}">${esc(g[0])}</button>`).join('');
function nav(r){$('#steps').innerHTML=[['home','홈'],...ORDER.map(m=>[m,MODS[m].short]),['read','読 독해'],['listen','聴 청해'],['mock','試 모의고사'],['review','복습']].map(([h,l])=>`<a href="#${h}"${r===h||(r==='quiz'&&Q.from===h)?' class="on"':''}>${l}</a>`).join('')}
// ---------- 홈 ----------
function home(){
const next=ORDER.find(m=>prog(m).p<80)||'grammar';
const weak=weakList().length;
const blocks=[['あ',0],['ア',1],['が',2],['きゃ',3],['語',4],['字',5],['文',6]];
const svg=`<svg viewBox="0 0 420 340" role="img" aria-label="히라가나에서 N5 문법까지 이어지는 7단계 계단">
<defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--paper)"/><stop offset="1" stop-color="var(--line)"/></linearGradient></defs>
${blocks.map(([t,i])=>{const x=14+i*56,h=50+i*36,y=320-h,p=prog(ORDER[i]).p;return`<g><rect x="${x}" y="${y}" width="52" height="${h}" rx="6" fill="url(#sh)" stroke="var(--line)"/><rect x="${x}" y="${y}" width="52" height="6" rx="3" fill="${p>=80?'var(--ok)':i===ORDER.indexOf(next)?'var(--red)':'var(--line)'}"/><text x="${x+26}" y="${y+Math.min(40,h-10)}" text-anchor="middle" font-size="${t.length>1?20:h<50?24:28}" font-family="Klee One,serif" font-weight="600" fill="var(--ink)">${t}</text></g>`}).join('')}
<g transform="translate(${14+ORDER.indexOf(next)*56+26},${320-(50+ORDER.indexOf(next)*36)-22})"><circle r="13" fill="var(--red)"/><text y="5" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">나</text></g>
<text x="392" y="22" text-anchor="end" font-size="15" fill="var(--sub)">N5 합격</text></svg>`;
app.innerHTML=`<section class="hero"><div><h1>가나도 모르는 상태에서 N5 합격까지, 이 계단 하나로</h1>
<p class="lead">한국어로 설명하고, 한국 한자음과 연결해서 외워요. 틀린 문제는 더 자주, 맞힌 문제는 덜 나와요.</p>
<div class="row"><a class="btn" href="#${next}">이어서 하기: ${MODS[next].name}</a>${weak?`<a class="btn ghost" href="#review">약한 것 복습 ${weak}개</a>`:''}</div></div>
<div class="stairs">${svg}</div></section>
<h2>학습 순서</h2><div class="path">${ORDER.map((m,i)=>{const p=prog(m);return`<a class="step${p.p>=80?' done':''}" href="#${m}"><span class="n">${p.p>=80?'✓':i+1}</span><span><h3>${MODS[m].name}</h3><p>${MODS[m].desc}</p><span class="meter"><i style="width:${p.p}%"></i></span></span><span class="pct">${p.d}/${p.t} 외움</span></a>`}).join('')}</div>
<h2>실전 연습</h2><div class="path">${[['read','독해',`짧은 글 ${READING.length}개를 읽고 문제 풀기`,pdone('read',READING.length)],['listen','청해',`대화 ${LISTEN.length}개를 듣고 문제 풀기`,pdone('listen',LISTEN.length)],['mock','실전 모의고사','시험 형식으로 풀고 합격 가능성 확인',null]].map(([h,n,d,p],i)=>`<a class="step${p&&p.d===p.t?' done':''}" href="#${h}"><span class="n">${p&&p.d===p.t?'✓':i+8}</span><span><h3>${n}</h3><p>${d}</p>${p?`<span class="meter"><i style="width:${p.d/p.t*100}%"></i></span>`:''}</span><span class="pct">${p?`${p.d}/${p.t} 완료`:ui.mockBest!=null?`최고 ${ui.mockBest}점`:'아직 안 봄'}</span></a>`).join('')}</div>
<div class="box" style="margin-top:20px"><b>이 사이트 쓰는 법</b>각 단계에서 배우기 → 퀴즈를 반복하세요. 퀴즈에서 두 번 이상 맞히고 안정되면 "외움"으로 표시돼요. 80% 이상 외우면 다음 단계로 넘어가도 좋아요. 7단계까지 끝나면 독해·청해를 풀고, 모의고사에서 합격선을 여유 있게 넘으면 N5 준비 완료예요.</div>`;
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
<div class="row"><button class="btn" data-say="${x.say}">발음 듣기</button><button class="btn ghost" data-say="${x.w}">단어 듣기</button></div><div class="note" id="snd"></div>
<div class="row"><button class="btn ghost" data-kmove="-1">이전</button><button class="btn ghost" data-kmove="1">다음</button><button class="btn" data-quiz="${m}" data-grp="${u.g}">이 행 퀴즈</button><button class="btn ghost" data-quiz="${m}">전체 퀴즈</button></div></div>
<div class="strip">${grp.map((y,i)=>`<button class="jp${i===u.i?' on':''}${mastery(m,y[0])===2?' m2':''}" data-ki="${i}" aria-label="${y[2]}">${y[0]}</button>`).join('')}</div></div>
${m==='yoon'?rulesHtml():''}
${pairs?`<h2>헷갈리는 글자</h2><div class="pairs">${pairs.map((p,i)=>`<div class="pair"><div class="pk">${p[0].map(k=>`<button data-say="${k}"><span class="jp">${k}</span>${M.by[k].ko}</button>`).join('')}</div><p>${p[1]}</p><button class="btn ghost" data-pq="${m}" data-pi="${i}">이 글자들로 퀴즈</button></div>`).join('')}</div>`:''}`;
}
function rulesHtml(){return `<h2>꼭 알아야 할 발음 규칙</h2>${RULES.map(r=>`<details class="g"><summary><span>${esc(r.t)}</span><span></span></summary><div class="gb"><p>${esc(r.d)}</p>${r.ex.map(e=>`<div class="ex"><span class="jp">${e[0]}</span><button class="say" data-say="${e[0]}">듣기</button><span class="rd">${esc(e[1])}</span><span>${esc(e[2])}</span></div>`).join('')}</div></details>`).join('')}`}
// ---------- 단어 ----------
function vocab(){
const M=MODS.vocab,u=ui.vocab||(ui.vocab={g:0,hide:false});const list=M.items.filter(i=>i.g===u.g);
app.innerHTML=`<h1>N5 단어</h1><p class="lead">${M.desc}. 카드를 누르면 발음이 나와요. 뜻 가리기를 켜고 스스로 떠올려 본 뒤 눌러 확인하세요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'vg')}</div>
<div class="row" style="margin:0 0 14px"><button class="btn" data-quiz="vocab" data-grp="${u.g}">이 주제 퀴즈 (${list.length})</button><button class="btn ghost" id="hide">${u.hide?'뜻 보이기':'뜻 가리기'}</button><button class="btn ghost" data-quiz="vocab">전체 단어 퀴즈</button></div>
<div class="note" id="snd"></div>
<div class="grid${u.hide?' hide-m':''}">${list.map(i=>`<button class="vc m${mastery('vocab',i.id)}" data-vs="${esc(i.id)}"><span class="jp">${esc(i.jp)}</span><span class="r">${esc(i.read||' ')}</span><span class="m">${esc(i.ko)}</span></button>`).join('')}</div>`;
}
// ---------- 한자 ----------
function kanji(){
const M=MODS.kanji,u=ui.kanji||(ui.kanji={g:0,sel:null});const list=M.items.filter(i=>i.g===u.g);const x=M.by[u.sel]&&M.by[u.sel].g===u.g?M.by[u.sel]:list[0];
app.innerHTML=`<h1>N5 한자</h1><p class="lead">한국 한자음을 알면 일본 음독이 쉽게 보여요. 学(학)→がく, 生(생)→せい처럼 비슷한 경우가 많아요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'kg')}</div>
<div class="kdet"><div class="card pop"><span class="k jp">${x.jp}</span>${mastery('kanji',x.id)===2?'<span class="stamp">외움</span>':''}</div>
<div><div class="big" style="font-size:32px;font-weight:700">${esc(x.ko)}</div>
<dl><dt>음독</dt><dd class="jp">${esc(x.on)}</dd><dt>훈독</dt><dd class="jp">${esc(x.kun)}</dd><dt>예시</dt><dd><span class="jp" style="font-size:22px">${esc(x.ex.w)}</span> ${esc(x.ex.r)} · ${esc(x.ex.k)}</dd></dl>
<div class="row"><button class="btn" data-say="${esc(x.say)}">예시 듣기</button><button class="btn ghost" data-quiz="kanji" data-grp="${u.g}">이 묶음 퀴즈</button><button class="btn ghost" data-quiz="kanji">전체 한자 퀴즈</button></div><div class="note" id="snd"></div></div></div>
<div class="kgrid">${list.map(i=>`<button class="kt jp m${mastery('kanji',i.id)}${i.id===x.id?' on':''}" data-kk="${i.id}" aria-label="${esc(i.ko)}">${i.jp}</button>`).join('')}</div>`;
}
// ---------- 문법 ----------
function grammar(){
const M=MODS.grammar,u=ui.grammar||(ui.grammar={g:0});
app.innerHTML=`<h1>N5 문법</h1><p class="lead">일본어 어순은 한국어와 거의 같아요. 조사와 끝맺음만 익히면 바로 문장을 만들 수 있어요. 항목을 누르면 설명과 예문이 열려요.</p>
<div class="chips">${chips(M.groups,i=>i===u.g,'gg')}</div>
<div class="row" style="margin:0 0 14px"><button class="btn" data-quiz="grammar" data-grp="${u.g}">이 묶음 퀴즈</button><button class="btn ghost" data-quiz="grammar">전체 문법 퀴즈</button><a class="btn ghost" href="#mock" data-mm="grammar">시험형 빈칸 문제 ${GQ.length}개</a></div><div class="note" id="snd"></div>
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
<div class="chips"><button class="chip${f?' on':''}" data-mode="f">일본어 보고 뜻 고르기</button><button class="chip${!f?' on':''}" data-mode="r">뜻 보고 일본어 고르기</button></div>
<div class="score"><span>외운 것 ${done}/${tot}</span><span>정답 ${Q.sc.c}/${Q.sc.a} · 연속 ${Q.sc.s}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${tot?done/tot*100:0}%"></i></div>
<div class="card q pop">${f?`<span class="k jp" style="font-size:${M.kind==='grammar'?Math.min(40,fs(x.jp)):fs(x.jp)}px">${esc(x.jp)}</span>`:`<span class="k" style="font-size:${Math.max(26,Math.min(80,fs(x.ko)*.7))}px;font-weight:700">${esc(x.ko)}</span>`}</div>
<div class="opts">${opts.map((v,i)=>`<button data-a="${esc(v.id)}">${f?showKo(v):showJp(v)}</button>`).join('')}</div>
<div class="fb" id="fb"></div><div class="note" id="snd"></div>
<div class="row"><a class="btn ghost" href="#${Q.from}">학습으로 돌아가기</a></div></div>`;
}
function answer(btn){
if(Q.locked)return;Q.locked=true;const [m,id]=Q.cur,M=MODS[m],x=M.by[id],pickId=btn.dataset.a,ok=pickId===id,s=S(m,id);
s.a++;Q.sc.a++;if(ok){s.c++;s.w=Math.max(.25,s.w*.55);Q.sc.c++;Q.sc.s++}else{s.w=Math.min(6,s.w+2);Q.sc.s=0}
save();say(x.say);
app.querySelectorAll('.opts button').forEach(b=>{if(b.dataset.a===id)b.classList.add('right');else if(b===btn)b.classList.add('wrong')});
const extra=M.kind==='kana'?esc(x.mn||''):M.kind==='vocab'?(x.read?`읽기: ${esc(x.read)}`:''):M.kind==='kanji'?`음독 ${esc(x.on)} · 훈독 ${esc(x.kun)} · ${esc(x.ex.w)}(${esc(x.ex.r)}, ${esc(x.ex.k)})`:esc(x.o.d);
const line=`<span class="jp">${esc(x.jp)}</span> = ${esc(x.ko)}`;
const fb=$('#fb');
if(ok){fb.innerHTML=`<span style="color:var(--ok);font-weight:700">정답!</span> ${line}${M.kind==='vocab'&&x.read?` (${esc(x.read)})`:''}`;const c=Q.last;setTimeout(()=>{if(location.hash==='#quiz'&&Q.last===c)quiz()},M.kind==='grammar'?1400:1000)}
else{const w=M.by[pickId];fb.innerHTML=`<div class="box tip"><b>정답</b>${line}<br>${extra}${w?`<br><span class="jp">${esc(w.jp)}</span>은(는) ${esc(w.ko)}`:''}</div><div class="row"><button class="btn" id="nx">다음 문제</button></div>`}
}
// ---------- 복습 ----------
function review(){
const w=weakList();
app.innerHTML=`<h1>약한 것 복습</h1><p class="lead">퀴즈에서 틀렸거나 아직 불안한 것만 모았어요. 모든 단계에서 섞여 나와요.</p>
${w.length?`<div class="row" style="margin-bottom:16px"><button class="btn" id="rv">복습 시작 (${w.length}개)</button></div><div class="grid">${w.slice(0,60).map(([m,id])=>{const x=MODS[m].by[id];return`<div class="vc"><span class="jp">${esc(x.jp)}</span><span class="r">${esc(MODS[m].name)}</span><span class="m">${esc(x.ko)}</span></div>`}).join('')}</div>`:`<div class="empty">아직 복습할 게 없어요. 퀴즈를 풀다 틀린 것이 여기에 모여요.</div>`}
<h2>기록</h2><div class="row"><button class="btn ghost" id="reset">학습 기록 전부 지우기</button></div><div id="rsmsg" class="note"></div>`;
}

// ---------- 후리가나·연속 음성 ----------
const RB=/([一-龯々〆ヶ0-9]+)\{([^}]+)\}/g;
const ruby=s=>esc(s).replace(RB,'<ruby>$1<rt>$2</rt></ruby>').replace(/\n/g,'<br>');
const plain=s=>s.replace(RB,'$2');
let playTok=0;
function playSeq(list){try{if(!synth)throw 0;synth.cancel();const tok=++playTok;let i=0;const next=()=>{if(tok!==playTok||i>=list.length)return;const[v,t]=list[i++];const u=new SpeechSynthesisUtterance(plain(t).replace(/\s/g,''));u.lang='ja-JP';u.rate=.85;u.pitch=v==='M'?.75:v==='F'?1.35:1;if(voices.length>1&&v==='M')u.voice=voices[1];else if(voices[0])u.voice=voices[0];u.onend=()=>setTimeout(next,450);u.onerror=()=>setTimeout(next,450);synth.speak(u)};next()}catch(e){const n=document.getElementById('snd');if(n)n.textContent='이 기기에서는 음성 재생이 지원되지 않아요.'}}
const pdone=(p,n)=>({d:Array.from({length:n},(_,i)=>st[p+':'+i]&&st[p+':'+i].done).filter(Boolean).length,t:n});
const markDone=(p,i)=>{st[p+':'+i]={done:1};save()};
const PA={};
function optBtns(group,opts,ans){return `<div class="opts one">${opts.map((o,j)=>`<button data-pg="${group}" data-pj="${j}" data-pa="${ans}"><span class="jp">${ruby(o)}</span></button>`).join('')}</div><div class="fb" id="fb-${group}"></div>`}
// ---------- 독해 ----------
function read(){
const u=ui.read||(ui.read={i:0,furi:true});const P=READING[u.i];
app.innerHTML=`<h1>독해</h1><p class="lead">사이트의 N5 단어와 문법만으로 쓴 글이에요. 처음에는 후리가나를 켜고, 익숙해지면 끄고 읽어 보세요.</p>
<div class="chips">${READING.map((p,i)=>`<button class="chip${i===u.i?' on':''}" data-ri="${i}">${i+1}. ${esc(p.t)}${st['read:'+i]?' ✓':''}</button>`).join('')}</div>
<div class="row" style="margin:0 0 12px"><button class="btn ghost" id="furi">${u.furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost" data-play="r">글 듣기</button></div><div class="note" id="snd"></div>
<article class="passage jp${u.furi?'':' nofuri'}">${ruby(P.text)}</article>
<details class="g"><summary><span>한국어 해석 보기</span><span></span></summary><div class="gb"><p>${esc(P.ko)}</p></div></details>
${P.qs.map((q,k)=>`<div class="qblock"><p class="qq jp${u.furi?'':' nofuri'}">문제 ${k+1}. ${ruby(q.q)}</p>${optBtns('r'+k,q.o,q.a)}</div>`).join('')}
<div class="row"><button class="btn" data-ri="${(u.i+1)%READING.length}">다음 글</button></div>`;
PA.r=P.qs;
}
// ---------- 청해 ----------
function listen(){
const u=ui.listen||(ui.listen={i:0});const L=LISTEN[u.i];
app.innerHTML=`<h1>청해</h1><p class="lead">실제 시험처럼 상황 설명 → 대화 → 질문 순서로 나와요. 먼저 글자를 보지 말고 들어 보세요. 남자와 여자 목소리 높이를 다르게 했어요.</p>
<div class="chips">${LISTEN.map((p,i)=>`<button class="chip${i===u.i?' on':''}" data-li="${i}">${i+1}. ${esc(p.t)}${st['listen:'+i]?' ✓':''}</button>`).join('')}</div>
<div class="card q listen-card"><div><button class="btn" data-play="l">▶ 문제 듣기</button><p class="sub" style="margin:12px 0 0">질문: <span class="jp">${ruby(L.sit.split('。').slice(1).join('。')||L.sit)}</span></p></div></div>
<div class="note" id="snd"></div>
<div class="qblock">${optBtns('l',L.o,L.a)}</div>
<details class="g" id="script"><summary><span>대본과 해석 보기</span><span></span></summary><div class="gb"><p class="jp">${ruby(L.sit)}</p>${L.lines.map(([v,t])=>`<div class="ex"><span class="jp">${v==='M'?'男':'女'}：${ruby(t)}</span><button class="say" data-sayseq="${u.i}">듣기</button><span class="rd"></span><span></span></div>`).join('')}<p>${esc(L.ko)}</p></div></details>
<div class="row"><button class="btn ghost" data-play="ls">천천히 대화만 다시 듣기</button><button class="btn" data-li="${(u.i+1)%LISTEN.length}">다음 문제</button></div>`;
PA.l=[L];
}
function answerP(t){
const g=t.dataset.pg,j=+t.dataset.pj,ans=+t.dataset.pa,box=t.parentElement;if(box.dataset.done)return;box.dataset.done=1;
const ok=j===ans;box.querySelectorAll('button').forEach((b,k)=>{if(k===ans)b.classList.add('right');else if(b===t)b.classList.add('wrong')});
const src=g==='l'?PA.l[0]:PA.r[+g.slice(1)];
$('#fb-'+g).innerHTML=`<div class="box${ok?'':' tip'}"><b>${ok?'정답!':'아쉬워요. 정답은 '+(ans+1)+'번'}</b>${esc(src.why)}</div>`;
if(g==='l'){$('#script').open=true;markDone('listen',ui.listen.i)}
else if([...app.querySelectorAll('.qblock .opts')].every(o=>o.dataset.done))markDone('read',ui.read.i);
}
// ---------- 모의고사 ----------
let MK=null;
function buildMock(mode){
const qs=[];const sh=a=>shuffle([...a]);
const mix=(opts,ai)=>{const idx=shuffle(opts.map((_,i)=>i));return{o:idx.map(i=>opts[i]),a:idx.indexOf(ai)}};
if(mode!=='grammar'){
const vk=MODS.vocab.items.filter(i=>/[一-龯]/.test(i.jp)&&i.read&&!/[～・]/.test(i.jp+i.read));
const tok=s=>s.replace(/\(.*?\)/g,'').split(/[,/·]/).map(z=>z.trim()).filter(Boolean);
const clash=(v,x)=>v.read===x.read||v.jp===x.jp||tok(v.ko).some(z=>tok(x.ko).includes(z));
const pickD=(x,f,n=3)=>{const out=[],used=[x];for(const v of sh(vk)){if(out.length>=n)break;const s=f(v);if(used.some(u=>clash(v,u)||f(u)===s))continue;if(Math.abs([...s].length-[...f(x)].length)<=1){out.push(s);used.push(v)}}
for(const v of sh(vk)){if(out.length>=n)break;const s=f(v);if(used.some(u=>clash(v,u)||f(u)===s))continue;out.push(s);used.push(v)}return out};
const pool=sh(vk);
pool.slice(0,4).forEach(x=>{const m=mix([x.read,...pickD(x,v=>v.read)],0);qs.push({sec:'문자·어휘',q:`<span class="jp qbig">${esc(x.jp)}</span><br>이 단어의 읽는 법은?`,...m,why:`${x.jp} = ${x.read} (${x.ko})`,raw:1})});
pool.slice(4,8).forEach(x=>{const m=mix([x.jp,...pickD(x,v=>v.jp)],0);qs.push({sec:'문자·어휘',q:`<span class="jp qbig">${esc(x.read)}</span><br>한자로 쓰면?`,...m,why:`${x.read} = ${x.jp} (${x.ko})`,raw:1})});
pool.slice(8,12).forEach(x=>{const m=mix([x.ko,...pickD(x,v=>v.ko)],0);qs.push({sec:'문자·어휘',q:`<span class="jp qbig">${esc(x.jp)}</span> <span class="sub">${esc(x.read)}</span><br>뜻은?`,...m,why:`${x.jp}(${x.read}) = ${x.ko}`,raw:1,ko:1})});
}
sh(GQ).slice(0,mode==='grammar'?GQ.length:8).forEach(g=>{const m=mix(g.o,g.a);qs.push({sec:'문법',q:ruby(g.s),...m,why:g.why})});
if(mode!=='grammar'){
sh(READING.map((_,i)=>i)).slice(0,2).forEach(i=>{const P=READING[i];P.qs.forEach(q=>{const m=mix(q.o,q.a);qs.push({sec:'독해',passage:P.text,q:ruby(q.q),...m,why:q.why})})});
sh(LISTEN.map((_,i)=>i)).slice(0,4).forEach(i=>{const L=LISTEN[i];const m=mix(L.o,L.a);qs.push({sec:'청해',audio:i,q:'▶ 버튼을 눌러 듣고 답을 고르세요.',...m,why:L.why+' / '+L.ko})});
}
return {mode,qs,i:0,ans:[],furi:true};
}
function mock(){
if(!MK||MK.done===undefined&&!MK.qs){MK=null}
if(!MK){const g=ui.mockMode==='grammar';app.innerHTML=`<h1>${g?'시험형 문법 빈칸 문제':'N5 실전 모의고사'}</h1>
<p class="lead">${g?`실제 시험의 "문법 형식 판단" 형식으로 ${GQ.length}문제를 풀어요.`:'실제 시험처럼 문자·어휘 12문제, 문법 8문제, 독해 2지문, 청해 4문제를 풀어요. 답은 마지막에 한꺼번에 채점해요.'}</p>
<div class="box"><b>N5 합격 기준 (참고)</b>총점 180점 중 80점 이상, 그리고 언어지식·독해 120점 중 38점 이상, 청해 60점 중 19점 이상. 정확한 기준과 공식 예제는 JLPT 공식 사이트(jlpt.jp)에서 확인하세요.</div>
<div class="row"><button class="btn" id="mkgo">${g?'빈칸 문제 시작':'모의고사 시작'}</button>${g?'<button class="btn ghost" id="mkfull">전체 모의고사로</button>':''}</div>${ui.mockBest!=null&&!g?`<p class="note">지금까지 최고 점수: ${ui.mockBest}점 / 180</p>`:''}`;return}
if(MK.i>=MK.qs.length)return mockResult();
const q=MK.qs[MK.i];const n=MK.qs.length;
app.innerHTML=`<div class="quiz"><div class="score"><span>${esc(q.sec)}</span><span>${MK.i+1} / ${n}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${MK.i/n*100}%"></i></div>
${q.passage?`<div class="row" style="margin:0 0 8px"><button class="btn ghost" id="mkfuri">${MK.furi?'후리가나 끄기':'후리가나 켜기'}</button></div><article class="passage jp${MK.furi?'':' nofuri'}">${ruby(q.passage)}</article>`:''}
${q.audio!==undefined?`<div class="row" style="margin:0 0 10px"><button class="btn" data-play="mk">▶ 듣기</button></div>`:''}
<p class="qq${MK.furi?'':' nofuri'}">${q.q}</p>
<div class="opts one">${q.o.map((o,j)=>`<button data-mk="${j}">${j+1}. <span class="${q.ko?'':'jp'}">${q.raw?esc(o):ruby(o)}</span></button>`).join('')}</div><div class="note" id="snd"></div>
<div class="row"><button class="btn ghost" id="mkquit">그만두기</button></div></div>`;
if(q.audio!==undefined)setTimeout(()=>playMock(q.audio),300);
}
function playMock(i){const L=LISTEN[i];const s=L.sit.split('。');playSeq([['N',L.sit],...L.lines,['N',s.slice(1).join('。')||L.sit]])}
function mockResult(){
const secs={};MK.qs.forEach((q,k)=>{const s=secs[q.sec]||(secs[q.sec]={c:0,t:0});s.t++;if(MK.ans[k]===q.a)s.c++});
const c=Object.values(secs).reduce((x,s)=>x+s.c,0),t=MK.qs.length;
let html;
if(MK.mode==='grammar'){html=`<h1>빈칸 문제 결과: ${c} / ${t}</h1><p class="lead">${c/t>=.8?'문법 기초가 탄탄해요.':'틀린 문제의 해설을 읽고 문법 페이지에서 해당 항목을 복습하세요.'}</p>`}
else{const lk=['문자·어휘','문법','독해'].reduce((x,k)=>[x[0]+(secs[k]?secs[k].c:0),x[1]+(secs[k]?secs[k].t:0)],[0,0]);const ls=secs['청해']||{c:0,t:1};
const a=Math.round(lk[0]/lk[1]*120),b=Math.round(ls.c/ls.t*60),tot=a+b,pass=tot>=80&&a>=38&&b>=19;
if(ui.mockBest==null||tot>ui.mockBest){ui.mockBest=tot;saveUi()}
html=`<h1>${pass?'합격권이에요':'아직 합격권이 아니에요'}: ${tot}점 / 180</h1>
<p class="lead">${pass?(tot>=120?'여유 있게 합격선을 넘었어요. 실제 시험 전에 공식 예제 문제로 마무리하세요.':'합격선은 넘었지만 여유가 적어요. 몇 번 더 풀어서 120점 이상을 목표로 하세요.'):'틀린 문제를 복습하고 다시 도전하세요. 문제는 매번 새로 섞여 나와요.'}</p>
<div class="path">${[['언어지식(문자·어휘·문법)·독해',a,120,38],['청해',b,60,19]].map(([n,v,m,min])=>`<div class="step"><span class="n">${v>=min?'✓':'!'}</span><span><h3>${n}</h3><p>${v} / ${m}점 (최소 ${min}점)</p><span class="meter"><i style="width:${v/m*100}%"></i></span></span><span class="pct"></span></div>`).join('')}</div>
<p class="note">${Object.entries(secs).map(([k,s])=>`${k} ${s.c}/${s.t}`).join(' · ')}. 실제 시험은 문항마다 배점이 달라서 대략적인 예상이에요.</p>`}
const wrong=MK.qs.map((q,k)=>[q,k]).filter(([q,k])=>MK.ans[k]!==q.a);
app.innerHTML=html+(wrong.length?`<h2>틀린 문제 해설</h2>${wrong.map(([q,k])=>`<div class="box tip"><b>${esc(q.sec)} · ${k+1}번</b><span class="qq">${q.q}</span><br>정답: <span class="jp">${q.raw?esc(q.o[q.a]):ruby(q.o[q.a])}</span><br>${esc(q.why)}</div>`).join('')}`:'')+`<div class="row"><button class="btn" id="mkagain">다시 풀기</button><a class="btn ghost" href="#home">홈으로</a></div>`;
}
// ---------- 라우터 ----------
function route(){
const r=(location.hash||'#home').slice(1);const v=MODS[r]?r:['home','quiz','review','read','listen','mock'].includes(r)?r:'home';
nav(v);
if(v!=='mock')MK=null;if(v==='home')home();else if(v==='quiz')quiz();else if(v==='review')review();else if(v==='read')read();else if(v==='listen')listen();else if(v==='mock')mock();else if(MODS[v].kind==='kana')kana(v);else ({vocab,kanji,grammar})[v]();
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
app.addEventListener('click',e=>{
const t=e.target.closest('button');if(!t)return;const d=t.dataset;const r=(location.hash||'#home').slice(1);
if(d.a!==undefined){answer(t);return}
if(d.pg!==undefined){answerP(t);return}
if(d.ri!==undefined){ui.read.i=+d.ri;saveUi();read();window.scrollTo(0,0);return}
if(t.id==='furi'){ui.read.furi=!ui.read.furi;saveUi();read();return}
if(d.li!==undefined){ui.listen.i=+d.li;saveUi();listen();window.scrollTo(0,0);return}
if(d.play==='r'){playSeq([['N',READING[ui.read.i].text]]);return}
if(d.play==='l'){playMock(ui.listen.i);return}
if(d.play==='ls'||d.sayseq!==undefined){playSeq(LISTEN[ui.listen.i].lines);return}
if(d.play==='mk'){playMock(MK.qs[MK.i].audio);return}
if(t.id==='mkgo'){MK=buildMock(ui.mockMode);mock();return}
if(t.id==='mkfull'){ui.mockMode='full';saveUi();mock();return}
if(d.mk!==undefined){MK.ans[MK.i]=+d.mk;MK.i++;try{synth&&synth.cancel()}catch(e){}mock();window.scrollTo(0,0);return}
if(t.id==='mkfuri'){MK.furi=!MK.furi;mock();return}
if(t.id==='mkquit'){MK=null;mock();return}
if(t.id==='mkagain'){MK=buildMock(MK.mode);mock();return}
if(d.say!==undefined&&!d.vs){say(d.say);return}
if(d.g!==undefined){ui[r].g=+d.g;ui[r].i=0;saveUi();kana(r);return}
if(d.ki!==undefined){ui[r].i=+d.ki;saveUi();kana(r);say(MODS[r].groups[ui[r].g][1][ui[r].i][0]);return}
if(d.kmove){const M=MODS[r],u=ui[r];u.i+=+d.kmove;if(u.i>=M.groups[u.g][1].length){u.g=(u.g+1)%M.groups.length;u.i=0}else if(u.i<0){u.g=(u.g-1+M.groups.length)%M.groups.length;u.i=M.groups[u.g][1].length-1}saveUi();kana(r);return}
if(d.quiz){const m=d.quiz,M=MODS[m];const g=d.grp!==undefined?+d.grp:null;const it=M.items.filter(i=>g===null||i.g===g);startQuiz(m,it.map(i=>[m,i.id]),g===null?`${M.name} 전체 퀴즈`:`${M.name} · ${M.groups[g][0]} 퀴즈`);return}
if(d.pq){const p=PAIRS[d.pq][+d.pi][0];startQuiz(d.pq,p.map(k=>[d.pq,k]),`헷갈리는 글자: ${p.join(' ')}`);return}
if(d.vg!==undefined){ui.vocab.g=+d.vg;saveUi();vocab();return}
if(d.vs){const x=MODS.vocab.by[d.vs];say(x.say);t.classList.toggle('open');return}
if(t.id==='hide'){ui.vocab.hide=!ui.vocab.hide;saveUi();vocab();return}
if(d.kg!==undefined){ui.kanji.g=+d.kg;ui.kanji.sel=null;saveUi();kanji();return}
if(d.kk){ui.kanji.sel=d.kk;saveUi();kanji();say(MODS.kanji.by[d.kk].say);return}
if(d.gg!==undefined){ui.grammar.g=+d.gg;saveUi();grammar();return}
if(d.mode){Q.mode=d.mode;quiz();return}
if(t.id==='nx'){quiz();return}
if(t.id==='rv'){startQuiz(null,weakList(),'약한 것 복습','review');return}
if(t.id==='reset'){if(t.dataset.sure){st={};save();review();$('#rsmsg').textContent='기록을 지웠어요.'}else{t.dataset.sure=1;t.textContent='한 번 더 누르면 정말 지워요'}return}
});
app.addEventListener('click',e=>{const l=e.target.closest('a[href="#mock"]');if(!l)return;ui.mockMode=l.dataset.mm||'full';saveUi();MK=null;if(location.hash==='#mock')mock()},true);
$('#steps').addEventListener('click',e=>{const l=e.target.closest('a[href="#mock"]');if(l){ui.mockMode='full';saveUi()}});
document.addEventListener('keydown',e=>{
const r=(location.hash||'#home').slice(1);
if(r==='quiz'&&/^[1-4]$/.test(e.key)){const b=app.querySelectorAll('.opts button')[+e.key-1];if(b)answer(b)}
if(r==='quiz'&&e.key==='Enter'&&$('#nx'))quiz();
if(MODS[r]&&MODS[r].kind==='kana'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const b=app.querySelector(`[data-kmove="${e.key==='ArrowRight'?1:-1}"]`);if(b)b.click()}
});
route();
}
