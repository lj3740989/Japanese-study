// 직접 입력 도우미(로마자→가나) · 동사 활용 엔진 · 동사 활용 훈련 화면
{
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---------- 가나 정규화 ----------
const k2h=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const R={a:'あ',i:'い',u:'う',e:'え',o:'お',ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ',sa:'さ',si:'し',shi:'し',su:'す',se:'せ',so:'そ',ta:'た',ti:'ち',chi:'ち',tu:'つ',tsu:'つ',te:'て',to:'と',na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',ha:'は',hi:'ひ',hu:'ふ',fu:'ふ',he:'へ',ho:'ほ',ma:'ま',mi:'み',mu:'む',me:'め',mo:'も',ya:'や',yu:'ゆ',yo:'よ',ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ',wa:'わ',wo:'を',ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',za:'ざ',zi:'じ',ji:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',da:'だ',di:'ぢ',du:'づ',de:'で',do:'ど',ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ',pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
kya:'きゃ',kyu:'きゅ',kyo:'きょ',sha:'しゃ',shu:'しゅ',sho:'しょ',sya:'しゃ',syu:'しゅ',syo:'しょ',cha:'ちゃ',chu:'ちゅ',cho:'ちょ',tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',nya:'にゃ',nyu:'にゅ',nyo:'にょ',hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ',mya:'みゃ',myu:'みゅ',myo:'みょ',rya:'りゃ',ryu:'りゅ',ryo:'りょ',gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',ja:'じゃ',ju:'じゅ',jo:'じょ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',zya:'じゃ',zyu:'じゅ',zyo:'じょ',bya:'びゃ',byu:'びゅ',byo:'びょ',pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',
fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',ti_:'てぃ',thi:'てぃ',di_:'でぃ',dhi:'でぃ',she:'しぇ',je:'じぇ',che:'ちぇ',va:'ゔぁ',vi:'ゔぃ',vu:'ゔ',ve:'ゔぇ',vo:'ゔぉ',xa:'ぁ',xi:'ぃ',xu:'ぅ',xe:'ぇ',xo:'ぉ',xtu:'っ',xya:'ゃ',xyu:'ゅ',xyo:'ょ','-':'ー'};
function roma(s){s=s.toLowerCase();let o='',i=0;while(i<s.length){const c=s[i];
if(c==="'"){i++;continue}
if(c==='n'&&(s[i+1]==="'"||s[i+1]==='n'&&!/[aiueoy]/.test(s[i+2]||''))){o+='ん';i+=s[i+1]==="'"?2:2;continue}
if(c==='n'&&!/[aiueoy]/.test(s[i+1]||'')){o+='ん';i++;continue}
if(/[bcdfghjkmpqrstvwxyz]/.test(c)&&s[i+1]===c&&c!=='n'){o+='っ';i++;continue}
if(c==='t'&&s[i+1]==='c'&&s[i+2]==='h'){o+='っ';i++;continue}
let hit=false;for(const L of [3,2,1]){const p=s.slice(i,i+L);if(R[p]){o+=R[p];i+=L;hit=true;break}}if(!hit){o+=c;i++}}return o}
// 장음 기호(ō 등)는 두 가지로 바꿔 봐요: gakkō → がっこう / がっこお
const macron=s=>[s.replace(/ā/g,'aa').replace(/ī/g,'ii').replace(/ū/g,'uu').replace(/ē/g,'ei').replace(/ō/g,'ou').replace(/â/g,'aa').replace(/ô/g,'ou').replace(/û/g,'uu'),s.replace(/ā/g,'aa').replace(/ī/g,'ii').replace(/ū/g,'uu').replace(/ē/g,'ee').replace(/ō/g,'oo')];
// 입력을 비교용 히라가나 후보들로 바꿔요
function cands(input){const s=String(input||'').normalize('NFC').trim().replace(/[\s　。、．，.!?！？「」]/g,'');if(!s)return[];
if(/[a-zA-Zāīūēōâôû]/.test(s))return [...new Set(macron(s).map(x=>k2h(roma(x))))];return[k2h(s)]}
const norm=s=>k2h(String(s||'').normalize('NFC').replace(/[\s　。、．，.!?！？「」～〜]/g,''));
// answers: 정답으로 인정할 표기 목록 (한자·가나 모두)
function match(input,answers){const c=cands(input);const A=answers.filter(Boolean).map(norm);return c.some(x=>A.includes(x))}
window.KANA={k2h,roma,cands,norm,match};

// ---------- 동사 활용 ----------
const ROW={'う':'いわえお','く':'きかけこ','ぐ':'ぎがげご','す':'しさせそ','つ':'ちたてと','ぬ':'になねの','ぶ':'びばべぼ','む':'みまめも','る':'りられろ'};
const TE={'う':'って','つ':'って','る':'って','く':'いて','ぐ':'いで','す':'して','む':'んで','ぶ':'んで','ぬ':'んで'};
const FORMS=[['masu','ます형','정중: ~합니다'],['nai','ない형','부정: ~하지 않다'],['te','て형','~하고, ~해서'],['ta','た형','과거: ~했다'],['pot','가능형','~할 수 있다'],['pass','수동형','~당하다, ~되다'],['caus','사역형','~하게 하다'],['vol','의지형','~하자, ~하려고'],['ba','조건형(ば)','~하면']];
const FN=Object.fromEntries(FORMS.map(f=>[f[0],f]));
const BASIC=['masu','nai','te','ta','ba'];
function conj(v,f){const{w,r,g}=v;
if(g===3){const isK=/くる$/.test(r);const sw=w.slice(0,-2),sr=r.slice(0,-2);
const T=isK?{masu:['来ます','きます'],nai:['来ない','こない'],te:['来て','きて'],ta:['来た','きた'],pot:['来られる','こられる'],pass:['来られる','こられる'],caus:['来させる','こさせる'],vol:['来よう','こよう'],ba:['来れば','くれば']}
:{masu:['します','します'],nai:['しない','しない'],te:['して','して'],ta:['した','した'],pot:['できる','できる'],pass:['される','される'],caus:['させる','させる'],vol:['しよう','しよう'],ba:['すれば','すれば']};
if(isK&&!/来る$/.test(w))return{w:sr+T[f][1],r:sr+T[f][1]};return{w:sw+T[f][0],r:sr+T[f][1]}}
if(g===2){const sw=w.slice(0,-1),sr=r.slice(0,-1);const S={masu:'ます',nai:'ない',te:'て',ta:'た',pot:'られる',pass:'られる',caus:'させる',vol:'よう',ba:'れば'}[f];return{w:sw+S,r:sr+S}}
const u=r.slice(-1),sw=w.slice(0,-1),sr=r.slice(0,-1),row=ROW[u];let S;
if(f==='masu')S=row[0]+'ます';else if(f==='nai')S=(r==='ある'?'':row[1])+'ない';
else if(f==='te'||f==='ta'){S=TE[u];if(/(^|[^ぁ-ん])いく$|^いく$/.test(r)||/行く$/.test(w))S='って';if(f==='ta')S=S.replace('て','た').replace('で','だ')}
else if(f==='pot')S=row[2]+'る';else if(f==='pass')S=row[1]+'れる';else if(f==='caus')S=row[1]+'せる';else if(f==='vol')S=row[3]+'う';else if(f==='ba')S=row[2]+'ば';
if(r==='ある'&&f==='nai')return{w:'ない',r:'ない'};return{w:sw+S,r:sr+S}}
// 틀리기 쉬운 활용(보기용): 그룹을 잘못 본 경우, て형 규칙을 헷갈린 경우
function wrongs(v,f){const out=[];const other=v.g===1&&/る$/.test(v.r)?{...v,g:2}:v.g===2?{...v,g:1}:null;if(other){try{out.push(conj(other,f))}catch(e){}}
if(f==='te'||f==='ta'){const c=conj(v,f);const t=f==='te';const alt=[t?'って':'った',t?'いて':'いた',t?'んで':'んだ',t?'して':'した'];const base=c.r.replace(/(って|いて|いで|して|んで|った|いた|いだ|した|んだ|て|た)$/,'');alt.forEach(a=>{const r=base+a;if(r!==c.r)out.push({w:c.w.replace(/(って|いて|いで|して|んで|った|いた|いだ|した|んだ|て|た)$/,'')+a,r})})}
if(f==='pot'&&v.g===2){const c=conj(v,f);out.push({w:c.w.replace(/られる$/,'させる'),r:c.r.replace(/られる$/,'させる')})}
if(f==='pass'||f==='pot'||f==='caus'){['pot','pass','caus'].filter(x=>x!==f).forEach(x=>out.push(conj(v,x)))}
return out}
const RULE={
masu:{1:'1그룹: 끝 글자를 い단으로 바꾸고 ます (書く→書きます)',2:'2그룹: る를 떼고 ます (食べる→食べます)',3:'불규칙: する→します, 来る→来ます(きます)'},
nai:{1:'1그룹: 끝 글자를 あ단으로 바꾸고 ない. う로 끝나면 わ (買う→買わない). 예외: ある→ない',2:'2그룹: る를 떼고 ない',3:'불규칙: する→しない, 来る→来ない(こない)'},
te:{1:'1그룹: う·つ·る→って, む·ぶ·ぬ→んで, く→いて, ぐ→いで, す→して. 예외: 行く→行って',2:'2그룹: る를 떼고 て',3:'불규칙: する→して, 来る→来て(きて)'},
ta:{1:'1그룹: て형과 같은 규칙에서 て→た, で→だ (飲んで→飲んだ). 예외: 行く→行った',2:'2그룹: る를 떼고 た',3:'불규칙: する→した, 来る→来た(きた)'},
pot:{1:'1그룹: 끝 글자를 え단으로 바꾸고 る (書く→書ける)',2:'2그룹: る를 떼고 られる (食べる→食べられる). 말할 때 쓰는 "食べれる"(ら 빠진 말)는 시험에서는 틀린 답이에요',3:'불규칙: する→できる, 来る→来られる(こられる)'},
pass:{1:'1그룹: 끝 글자를 あ단으로 바꾸고 れる. う로 끝나면 わ (言う→言われる)',2:'2그룹: る를 떼고 られる (가능형과 모양이 같아요)',3:'불규칙: する→される, 来る→来られる(こられる)'},
caus:{1:'1그룹: 끝 글자를 あ단으로 바꾸고 せる. う로 끝나면 わ (買う→買わせる)',2:'2그룹: る를 떼고 させる',3:'불규칙: する→させる, 来る→来させる(こさせる)'},
vol:{1:'1그룹: 끝 글자를 お단으로 바꾸고 う (行く→行こう)',2:'2그룹: る를 떼고 よう',3:'불규칙: する→しよう, 来る→来よう(こよう)'},
ba:{1:'1그룹: 끝 글자를 え단으로 바꾸고 ば (行く→行けば)',2:'2그룹: る를 떼고 れば',3:'불규칙: する→すれば, 来る→来れば(くれば)'}};
const GNAME={1:'1그룹 동사(五段動詞)',2:'2그룹 동사(一段動詞)',3:'3그룹 동사(불규칙)'};
window.VERB={conj,FORMS};

// ---------- 훈련 화면 ----------
const A=()=>window.APP;let VT=null;
const ui=()=>A().ui();
function pool(){const o=ui().vt||{};const lv=o.lv||'all';return VERBS.filter(v=>lv==='all'||v.lv===lv)}
function start(){const o=ui().vt||(ui().vt={});const fs=(o.f&&o.f.length?o.f:['te']);const vs=A().shuffle(pool().slice());const qs=[];let guard=0;
while(qs.length<20&&guard++<400){const v=vs[guard%vs.length];const ok=fs.filter(f=>!v.b||BASIC.includes(f));if(!ok.length)continue;const f=ok[Math.random()*ok.length|0];if(qs.some(q=>q.v===v&&q.f===f))continue;qs.push({v,f})}
VT={qs,i:0,ok:0,mode:o.m||'i',hint:!!o.h,ans:null,wrong:[]};render()}
function choices(v,f){const c=conj(v,f);const s=new Map([[c.r,c]]);for(const x of A().shuffle(wrongs(v,f)))if(!s.has(x.r)&&s.size<4)s.set(x.r,x);for(const x of A().shuffle(FORMS.map(z=>z[0]).filter(z=>z!==f)))if(s.size<4){const y=conj(v,x);if(!s.has(y.r))s.set(y.r,y)}return A().shuffle([...s.values()])}
function render(){const app=document.getElementById('app');A().nav('verbs');
if(!VT){const o=ui().vt||{};const fs=o.f&&o.f.length?o.f:['te'];const lv=o.lv||'all';const ex=VERBS.find(v=>v.w==='書く');const sel=VERBS.find(v=>v.w===(o.tv||'書く'))||ex;
app.innerHTML=`<h1>동사 활용 훈련</h1><p class="lead">동사 ${VERBS.length}개(N5·N4)로 ます형·ない형·て형부터 가능·수동·사역형까지 연습해요. 표를 보는 데서 끝내지 말고 직접 써서 답해 보세요.</p>
<details class="g" open><summary><span>먼저 알아 둘 것: 동사 그룹 구별하기</span><span></span></summary><div class="gb">
<p><b>3그룹(불규칙)</b> する, 来る 두 개뿐이에요. 勉強する처럼 する가 붙은 말도 3그룹이에요.</p>
<p><b>2그룹</b> る로 끝나고, る 바로 앞 소리가 い단·え단이에요. 食べる(べ), 見る(み), 起きる(き).</p>
<p><b>1그룹</b> 나머지 전부. る 앞이 あ·う·お단이면 1그룹이에요(分かる, 作る, 乗る).</p>
<p class="tipline">주의: 모양은 2그룹인데 1그룹인 동사 — 帰る, 入る, 走る, 知る, 切る(자르다), 要る(필요하다), 減る, 滑る, 喋る. 시험에 자주 나와요.</p></div></details>
<h2>활용표 보기</h2><div class="row"><select class="field" id="vtsel" style="max-width:260px">${VERBS.map(v=>`<option${v===sel?' selected':''}>${E(v.w)}</option>`).join('')}</select></div>
<p><span class="jp" style="font-size:22px">${E(sel.w)}</span> <span class="sub">${E(sel.r)} · ${E(sel.ko)} · ${GNAME[sel.g]}</span></p>
<div class="vtab">${FORMS.filter(f=>!sel.b||BASIC.includes(f[0])).map(([k,n,d])=>{const c=conj(sel,k);return`<div><span class="sub">${n}</span><span class="jp">${E(c.w)}</span><span class="sub">${c.w!==c.r?E(c.r):''}</span><button class="say" data-say="${E(c.r)}">듣기</button></div>`}).join('')}</div>
<h2>훈련 설정</h2>
<p class="sub">범위</p><div class="chips">${[['all','전체'],['N5','N5 동사'],['N4','N4 동사']].map(([k,t])=>`<button class="chip${lv===k?' on':''}" data-vtlv="${k}">${t}</button>`).join('')}</div>
<p class="sub">연습할 형태 (여러 개 고를 수 있어요)</p><div class="chips">${FORMS.map(([k,n])=>`<button class="chip${fs.includes(k)?' on':''}" data-vtf="${k}">${n}</button>`).join('')}</div>
<p class="sub">답하는 방식</p><div class="chips"><button class="chip${(o.m||'i')==='i'?' on':''}" data-vtm="i">직접 입력</button><button class="chip${o.m==='c'?' on':''}" data-vtm="c">4개 중 고르기</button><button class="chip${o.h?' on':''}" data-vth="1">그룹 힌트 보기</button></div>
<p class="note">직접 입력은 히라가나, 한자, 로마자(kaite) 모두 돼요. 일본어 키보드가 없어도 로마자로 쓰면 돼요.</p>
<div class="row"><button class="btn" data-vtgo="1">20문제 시작</button></div>`;
const s=document.getElementById('vtsel');if(s)s.onchange=()=>{ui().vt={...(ui().vt||{}),tv:s.value};A().saveUi();render()};return}
if(VT.i>=VT.qs.length){const p=Math.round(VT.ok/VT.qs.length*100);app.innerHTML=`<h1>결과: ${VT.ok} / ${VT.qs.length}</h1><p class="lead">${p>=90?'활용이 아주 정확해요!':p>=70?'잘하고 있어요. 틀린 것만 다시 보세요.':'규칙을 다시 읽고 한 번 더 해 보세요.'}</p>
${VT.wrong.length?`<h2>틀린 활용</h2><div class="wl">${VT.wrong.map(({v,f,c})=>`<div class="wi"><div><span class="jp">${E(v.w)}</span> → ${FN[f][1]}: <b class="jp">${E(c.w)}</b> <span class="sub">${c.w!==c.r?E(c.r):''}</span></div><div class="sub">${E(RULE[f][v.g])}</div></div>`).join('')}</div>`:''}
<div class="row"><button class="btn" data-vtgo="1">다시 20문제</button><button class="btn ghost" data-vtback="1">설정으로</button></div>`;return}
const q=VT.qs[VT.i],c=conj(q.v,q.f),done=VT.ans!=null;
if(!q.ch)q.ch=choices(q.v,q.f);
app.innerHTML=`<div class="quiz"><div class="score"><span>동사 활용</span><span>${VT.i+1} / ${VT.qs.length} · 정답 ${VT.ok}</span></div><div class="meter" style="margin-bottom:14px"><i style="width:${VT.i/VT.qs.length*100}%"></i></div>
<div class="card q vq"><span class="k jp" style="font-size:${q.v.w.length>4?36:52}px">${E(q.v.w)}</span><span class="sub">${q.v.w!==q.v.r?E(q.v.r)+' · ':''}${E(q.v.ko)}${VT.hint||done?' · '+GNAME[q.v.g]:''}</span></div>
<p class="qq">${FN[q.f][1]}<span class="sub"> (${FN[q.f][2]})</span>으로 바꾸세요.</p>
${VT.mode==='i'?`<form id="vtf" autocomplete="off"><input class="field jp" id="vti" placeholder="히라가나·한자·로마자" ${done?'disabled':''} value="${done?E(VT.ans):''}" lang="ja" autocapitalize="off" spellcheck="false"><div class="row">${done?'':'<button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-vtskip="1">모르겠어요</button>'}</div></form>`
:`<div class="opts one">${q.ch.map(x=>`<button data-vtc="${E(x.r)}" class="${done?(x.r===c.r?'right':x.r===VT.ans?'wrong':''):''}"><span class="jp">${E(x.w)}</span>${x.w!==x.r?` <small>${E(x.r)}</small>`:''}</button>`).join('')}</div>`}
<div id="vtfb">${done?`<div class="box${VT.okNow?'':' tip'}"><b>${VT.okNow?'정답!':'정답'}</b><span class="jp" style="font-size:20px">${E(c.w)}</span> ${c.w!==c.r?`<span class="sub">${E(c.r)}</span>`:''}<br>${E(RULE[q.f][q.v.g])}${VT.note?'<br>'+E(VT.note):''}</div><div class="row"><button class="btn" data-vtnext="1">다음</button><button class="say" data-say="${E(c.r)}">듣기</button></div>`:''}</div>
<div class="row"><button class="btn ghost" data-vtback="1">그만하기</button></div></div>`;
const inp=document.getElementById('vti');if(inp&&!done)inp.focus();
const fm=document.getElementById('vtf');if(fm)fm.onsubmit=e=>{e.preventDefault();if(VT.ans!=null){next();return}grade(inp.value)}}
function grade(val){const q=VT.qs[VT.i],c=conj(q.v,q.f);if(VT.mode==='i'&&!String(val).trim())return;let ok;VT.note='';
if(VT.mode==='i'){ok=KANA.match(val,[c.w,c.r]);if(!ok&&q.f==='pot'&&q.v.g===2&&KANA.match(val,[c.r.replace(/られる$/,'れる')])){VT.note='"れる"만 붙이는 말(ら抜き言葉)은 일상 회화에서는 쓰지만 시험에서는 られる가 정답이에요.'}}
else ok=val===c.r;
VT.ans=val;VT.okNow=ok;if(ok)VT.ok++;else VT.wrong.push({v:q.v,f:q.f,c});if(window.SRS){const wq={kind:'input',prompt:`<span class="jp" style="font-size:24px">${E(q.v.w)}</span> <span class="sub">${E(q.v.r)} · ${E(q.v.ko)}</span><br>${FN[q.f][1]}<span class="sub"> (${FN[q.f][2]})</span>으로 바꾸세요.`,ans:[c.w,c.r],show:c.w+(c.w!==c.r?'（'+c.r+'）':''),why:RULE[q.f][q.v.g],sec:'동사 활용',lv:q.v.lv};ok?SRS.okWrong(wq):SRS.addWrong(wq,'verb')}window.DAY&&DAY.inc('verb');if(ok)window.DAY&&DAY.inc('verbok');render();if(ok)A().say(c.r)}
function next(){VT.i++;VT.ans=null;VT.note='';render();window.scrollTo(0,0)}
window.verbsPage=()=>{VT=null;render()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!document.getElementById('app').contains(b))return;const d=b.dataset;if(!A())return;
const o=()=>ui().vt||(ui().vt={});
if(d.vtlv){o().lv=d.vtlv;A().saveUi();render();return}
if(d.vtf){const f=o().f&&o().f.length?o().f:['te'];o().f=f.includes(d.vtf)?f.filter(x=>x!==d.vtf):[...f,d.vtf];if(!o().f.length)o().f=[d.vtf];A().saveUi();render();return}
if(d.vtm){o().m=d.vtm;A().saveUi();render();return}
if(d.vth){o().h=!o().h;A().saveUi();render();return}
if(d.vtgo){start();window.scrollTo(0,0);return}
if(d.vtback){VT=null;render();return}
if(d.vtskip){grade('?');return}
if(d.vtc!==undefined&&VT&&VT.ans==null){grade(d.vtc);return}
if(d.vtnext){next();return}
});
if(location.hash==='#verbs')window.dispatchEvent(new HashChangeEvent('hashchange'));
}
