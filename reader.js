// 붙여넣기 읽기 도우미: 붙여 넣은 일본어를 브라우저 안에서만 분석해서 후리가나·단어 뜻·문법을 보여 줘요.
// 형태소 분석: kuromoji.js (Apache-2.0) + mecab-ipadic. 사전 파일은 처음 쓸 때만 내려받아요.
(function(){
let TK=null,loading=null,tokens=[],furi=true,text='',dict=null,gram=null;
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const k2h=s=>(s||'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const KJ=/[\u4e00-\u9fff々〆ヶ]/;
const POS={'名詞':'명사','動詞':'동사','形容詞':'い형용사','副詞':'부사','助詞':'조사','助動詞':'조동사','連体詞':'연체사','接続詞':'접속사','感動詞':'감동사','記号':'기호','接頭詞':'접두사','フィラー':'추임새'};
const CLICK=new Set(['名詞','動詞','形容詞','副詞','連体詞','接続詞','感動詞','接頭詞']);
function loadTk(){if(TK)return Promise.resolve(TK);if(loading)return loading;
loading=new Promise((ok,ng)=>{const go=()=>kuromoji.builder({dicPath:'vendor/kuromoji/dict/'}).build((err,t)=>{if(err){loading=null;ng(err);return}TK=t;ok(t)});
if(window.kuromoji)go();else{const s=document.createElement('script');s.src='vendor/kuromoji/kuromoji.js';s.onload=go;s.onerror=()=>{loading=null;ng(new Error('load'))};document.head.appendChild(s)}});return loading}
function buildDict(){if(dict)return dict;dict={w:{},r:{}};
const lv=[['N5',window.VOCAB],['N4',window.N4&&N4.VOCAB],['N3',window.N3&&N3.VOCAB],['N2',window.N2&&N2.VOCAB]];
for(const [l,V] of lv){if(!V)continue;for(const [c,s] of V)for(const line of s.split('\n')){const [w,r,ko]=line.split('|');if(!w||!ko)continue;const k=w.replace(/[～〜]/g,'');const e={w:k,r,ko,lv:l};
for(const x of [k,k.replace(/する$/,'')])if(x&&!dict.w[x])dict.w[x]=e;if(r&&!KJ.test(k)&&!dict.r[r])dict.r[r]=e}}
return dict}
function buildGram(){if(gram)return gram;gram=[];
const G=[['N5',window.GRAMMAR],['N4',window.N4&&N4.GRAMMAR],['N3',window.N3&&N3.GRAMMAR],['N2',window.N2&&N2.GRAMMAR]];
for(const [l,gr] of G){if(!gr)continue;for(const [c,items] of gr)for(const it of items){for(let p of it.t.split(/\s*\/\s*/)){p=p.replace(/\(.*?\)|（.*?）|<.*?>/g,'').replace(/[～〜\s]/g,'');if(p.length<2||(p.length<3&&!KJ.test(p)))continue;if(/[가-힣]/.test(p))continue;gram.push({p,t:it.t,m:it.m,lv:l})}}}
gram.sort((a,b)=>b.p.length-a.p.length);return gram}
function look(t){const D=buildDict();const b=t.basic_form&&t.basic_form!=='*'?t.basic_form:t.surface_form;
return D.w[b]||D.w[t.surface_form]||(t.reading&&!KJ.test(b)?D.r[k2h(b)]:null)||null}
function rubyTok(s,r){if(!KJ.test(s)||!r)return E(s);r=k2h(r);
const segs=s.match(/[\u4e00-\u9fff々〆ヶ]+|[^\u4e00-\u9fff々〆ヶ]+/g);const re=new RegExp('^'+segs.map(x=>KJ.test(x)?'(.+?)':x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))).join('')+'$');
const m=re.exec(r);if(!m)return `<ruby>${E(s)}<rt>${E(r)}</rt></ruby>`;let gi=1;return segs.map(x=>KJ.test(x)?`<ruby>${E(x)}<rt>${E(m[gi++])}</rt></ruby>`:E(x)).join('')}
const ASK=t=>`다음 일본어를 공부하고 있어요. 한국어로 설명해 주세요.\n1) 자연스러운 번역\n2) 직역\n3) 주요 단어 (읽기·뜻)\n4) 문법 포인트 (왜 이렇게 해석되는지)\n\n${t}`;
const claudeUrl=t=>'https://claude.ai/new?q='+encodeURIComponent(ASK(t));
const gptUrl=t=>'https://chatgpt.com/?q='+encodeURIComponent(ASK(t));
function sentences(ts){const out=[];let cur=[];for(const t of ts){cur.push(t);if(/^[。！？!?]$/.test(t.surface_form)||t.surface_form.includes('\n')){out.push(cur);cur=[]}}if(cur.length)out.push(cur);return out.filter(s=>s.some(t=>t.surface_form.trim()))}
function render(){const app=document.getElementById('app');
if(!tokens.length){app.querySelector('#rdout').innerHTML='';return}
const S=sentences(tokens);const seen={},unknown={};let total=0,known=0;const lvc={N5:0,N4:0,N3:0,N2:0};
const html=S.map((s,si)=>{const sent=s.map(t=>t.surface_form).join('');
const body=s.map((t,ti)=>{const surf=t.surface_form;if(surf==='\n')return'';const pos=t.pos;const rt=furi?rubyTok(surf,t.reading):E(surf);
if(!CLICK.has(pos)||!/[\u3040-\u30ff\u4e00-\u9fff]/.test(surf))return rt;
const e=look(t);const b=t.basic_form!=='*'?t.basic_form:surf;
if(!seen[b]&&!['非自立','数','接尾','代名詞'].includes(t.pos_detail_1)){seen[b]=1;total++;if(e){known++;lvc[e.lv]++}else if(KJ.test(b)||pos!=='名詞')unknown[b]=k2h(t.reading||'')}
return `<button class="rw${e?' k'+e.lv:''}" data-rw="${si}:${ti}">${rt}</button>`}).join('');
return `<div class="ns"><p class="jp">${body}</p><div class="nsb"><button class="say" data-rsay="${si}">듣기</button><a class="say" href="${claudeUrl(sent.trim())}" target="_blank" rel="noopener">Claude에게 묻기</a><a class="say" href="${gptUrl(sent.trim())}" target="_blank" rel="noopener">ChatGPT에게 묻기</a><button class="say" data-rcopy="${si}">질문 복사</button><a class="say" href="https://papago.naver.com/?sk=ja&tk=ko&st=${encodeURIComponent(sent.trim())}" target="_blank" rel="noopener">파파고</a></div></div>`}).join('');
const plain=tokens.map(t=>t.surface_form).join('');const G=buildGram().filter(g=>plain.includes(g.p));const gs=[];const used=new Set();for(const g of G){if(used.has(g.t))continue;if(gs.some(x=>x.p.includes(g.p)))continue;used.add(g.t);gs.push(g)}
app.querySelector('#rdout').innerHTML=`<div class="box"><b>이 글의 단어</b>내용어 ${total}개 중 사이트 단어장에 있는 단어 ${known}개 (N5 ${lvc.N5} · N4 ${lvc.N4} · N3 ${lvc.N3} · N2 ${lvc.N2}). 밑줄 색: <span class="rw kN5">N5</span> <span class="rw kN4">N4</span> <span class="rw kN3">N3</span> <span class="rw kN2">N2</span> <span class="rw">단어장에 없음</span></div>
<article class="passage nart${furi?'':' nofuri'}">${html}</article>
${gs.length?`<h2>이 글에 나온 문법</h2><div class="nwl">${gs.slice(0,30).map(g=>`<div class="nwi"><span class="jp">${E(g.t)}</span><span>${E(g.m)}</span><span class="sub">${g.lv}</span></div>`).join('')}</div><p class="sub">글자가 같아서 자동으로 찾은 거라 실제로는 다른 뜻일 수도 있어요.</p>`:''}
${Object.keys(unknown).length?`<h2>단어장에 없는 단어</h2><div class="nwl">${Object.entries(unknown).slice(0,80).map(([w,r])=>`<a class="nwi" href="https://ja.dict.naver.com/#/search?query=${encodeURIComponent(w)}" target="_blank" rel="noopener"><span class="jp">${E(w)}</span><span class="sub">${E(r)}</span><span>사전에서 찾기 →</span></a>`).join('')}</div>`:''}
<div class="npop" id="rpop" hidden></div>`;
app.querySelector('#rdout')._S=S}
function pop(si,ti){const out=document.getElementById('rdout');const t=out._S[si][ti];const e=look(t);const b=t.basic_form!=='*'?t.basic_form:t.surface_form;
const p=document.getElementById('rpop');p.innerHTML=`<div class="npc"><div><span class="jp" style="font-size:24px">${E(b)}</span> <span class="sub">${E(k2h(e?e.r:(TK.tokenize(b)[0]||{}).reading||t.reading||''))}</span></div>
<div class="sub" style="margin:2px 0">${POS[t.pos]||t.pos}${t.conjugated_form&&t.conjugated_form!=='*'?' · 활용됨 ('+E(t.surface_form)+')':''}</div>
<div style="margin:6px 0 8px">${e?`${E(e.ko)} <span class="sub">· ${e.lv} 단어</span>`:'사이트 단어장에 없는 단어예요.'}</div>
<div class="row"><button class="btn ghost" data-rsayw="${E(b)}">발음 듣기</button><a class="btn ghost" href="https://ja.dict.naver.com/#/search?query=${encodeURIComponent(b)}" target="_blank" rel="noopener">사전</a><button class="btn ghost" data-rclose="1">닫기</button></div></div>`;p.hidden=false}
window.readerPage=function(){if(typeof nav==='function')nav('reader');const app=document.getElementById('app');
try{text=text||sessionStorage.getItem('jp_reader')||''}catch(e){}
app.innerHTML=`<h1>붙여넣기 읽기 도우미</h1><p class="lead">읽고 싶은 일본어(뉴스, 블로그 글 등)를 복사해서 붙여 넣으세요. 후리가나를 달고, 단어를 누르면 기본형·품사·뜻을 보여 줘요. 글은 이 기기 브라우저 안에서만 처리되고 어디에도 보내지 않아요.</p>
<textarea id="rdin" class="jp" rows="6" placeholder="例：今日は朝から雨が降っています。" style="width:100%;font-size:18px;padding:10px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink);box-sizing:border-box">${E(text)}</textarea>
<div class="row" style="margin:8px 0"><button class="btn" id="rdgo">읽기</button><button class="btn ghost" id="rdfuri">${furi?'후리가나 끄기':'후리가나 켜기'}</button><button class="btn ghost" id="rdclear">지우기</button><button class="btn ghost" id="rdall">전체 듣기</button><button class="btn ghost" id="rdask">글 전체 Claude에게 묻기</button><button class="btn ghost" id="rdaskg">글 전체 ChatGPT에게 묻기</button></div>
<details class="g" style="margin:0 0 10px"><summary><span>AI로 해석 보기 사용법 (Claude·ChatGPT)</span><span></span></summary><div class="gb">
<p>1. 위에 글을 붙여 넣고 "읽기"를 누르세요.</p>
<p>2. 문장 아래 "Claude에게 묻기" 또는 "ChatGPT에게 묻기"를 누르면, 쓰고 있는 AI 서비스가 새 탭으로 열리고 해석 질문이 미리 채워져 있어요. 질문은 자연스러운 번역, 직역, 주요 단어, 문법 포인트를 물어봐요.</p>
<p>3. 질문 내용을 확인하고 보내기를 누르면 돼요. 이미 로그인되어 있으면 내 계정 그대로 쓰고, 처음이면 로그인(무료 가입 가능)부터 해야 해요.</p>
<p>4. 질문이 비어 있는 채로 열리면 "질문 복사"를 누르고 AI 입력창에 붙여 넣으세요. 다른 AI(Gemini 등)에서도 이렇게 쓸 수 있어요.</p>
<p class="sub">알아 두세요: 이 사이트는 여러분의 AI 계정에 접근하지 않아요. 버튼을 누르면 그 문장이 해당 AI 서비스로 넘어가요. 개인 정보가 들어 있는 글은 보내지 마세요. AI 해석도 가끔 틀릴 수 있으니 단어 뜻과 함께 확인하세요.</p></div></details>
<div class="note" id="rdmsg">처음 한 번은 분석 사전(약 18MB)을 내려받느라 시간이 조금 걸려요. 그다음부터는 빨라요.</div>
<div id="rdout"></div>
<div class="box" style="margin-top:14px"><b>읽을거리 찾기</b><a href="https://www3.nhk.or.jp/news/easy/" target="_blank" rel="noopener">NHK NEWS WEB EASY</a>(쉬운 뉴스)부터 시작해서, 익숙해지면 <a href="https://www3.nhk.or.jp/news/" target="_blank" rel="noopener">NHK NEWS WEB</a>으로 넘어가 보세요.</div>
<p class="sub" style="margin-top:10px">형태소 분석: kuromoji.js (Apache License 2.0), mecab-ipadic. 단어 뜻은 이 사이트 단어장(N5~N2)에서 찾아요. "Claude에게 묻기"·"ChatGPT에게 묻기"를 누르면 새 대화에 해석 질문이 채워진 채로 열려요(각 서비스 계정 필요). 질문이 채워지지 않으면 "질문 복사"로 복사해 붙여 넣으세요. 자동 분석이라 읽기나 단어 나누기가 가끔 틀릴 수 있어요.</p>`;
if(tokens.length)render()};
async function run(){const ta=document.getElementById('rdin');text=ta.value;try{sessionStorage.setItem('jp_reader',text)}catch(e){}
const msg=document.getElementById('rdmsg');if(!text.trim()){msg.textContent='먼저 일본어 글을 붙여 넣어 주세요.';return}
if(text.length>5000){msg.textContent='한 번에 5,000자까지 분석할 수 있어요. 나눠서 붙여 넣어 주세요.';return}
msg.textContent=TK?'분석 중…':'분석 사전을 내려받는 중이에요… (처음 한 번만)';
try{const t=await loadTk();tokens=t.tokenize(text);msg.textContent='';render()}catch(e){msg.textContent='분석 사전을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(!location.hash.startsWith('#reader'))return;const d=t.dataset;
if(t.id==='rdgo'){run();return}
if(t.id==='rdfuri'){furi=!furi;t.textContent=furi?'후리가나 끄기':'후리가나 켜기';render();return}
if(t.id==='rdclear'){text='';tokens=[];try{sessionStorage.removeItem('jp_reader')}catch(e){}readerPage();return}
if(t.id==='rdall'){if(tokens.length&&window.playSeq)playSeq(sentences(tokens).map(s=>['N',s.map(x=>x.surface_form).join('')]));return}
if(d.rw){const [a,b]=d.rw.split(':').map(Number);pop(a,b);return}
if(d.rsay!==undefined){const S=document.getElementById('rdout')._S;window.playSeq&&playSeq([['N',S[+d.rsay].map(x=>x.surface_form).join('')]]);return}
if(d.rsayw){window.playSeq&&playSeq([['N',d.rsayw]]);return}
if(d.rcopy!==undefined){const S=document.getElementById('rdout')._S;const txt=ASK(S[+d.rcopy].map(x=>x.surface_form).join('').trim());(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{t.textContent='복사됨 ✓';setTimeout(()=>t.textContent='질문 복사',1500)}).catch(()=>{prompt('아래 내용을 복사해서 Claude에게 붙여 넣으세요.',txt)});return}
if(t.id==='rdaskg'){const all=sentences(tokens).map(s=>s.map(x=>x.surface_form).join('')).join('').trim();if(all)window.open(gptUrl(all.slice(0,3000)),'_blank','noopener');return}
if(t.id==='rdask'){const all=sentences(tokens).map(s=>s.map(x=>x.surface_form).join('')).join('').trim();if(all)window.open(claudeUrl(all.slice(0,3000)),'_blank','noopener');return}
if(d.rclose){document.getElementById('rpop').hidden=true;return}
});
if((location.hash||'').startsWith('#reader'))readerPage();
})();
