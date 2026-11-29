// 오늘의 학습 계획(홈) · 학습 기록 대시보드
{
const A=()=>window.APP;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 하루 목표 시간별 분량. 카드는 1장 약 12초, 새 카드 약 25초, 오답 1문제 약 1분으로 계산해요
const GOALS={15:{nw:6,cap:30,wr:2,read:0,listen:1},30:{nw:15,cap:60,wr:4,read:1,listen:1,conv:1},60:{nw:25,cap:150,wr:8,read:1,listen:2,news:1,drill:10,conv:1,write:1}};
const KN={vocab:'단어',kanji:'한자',grammar:'문법',kana:'가나'};
function planItems(){const ap=A(),ui=ap.ui(),G=GOALS[ui.goal]?ui.goal:30,g=GOALS[G],S=window.SRS,D=window.DAY;if(!S||!D)return{G,items:[]};
if(ui.srsNew!==g.nw&&!ui.srsNewManual){ui.srsNew=g.nw;ap.saveUi()}
const lv=ap.getLV(),ts=S.todayStat(),due=S.dueCount(),items=[];
const cap=window.SRS&&SRS.revCap?SRS.revCap():g.cap;const revT=Math.min(cap,ts.rev+due);
if(revT>0)items.push({k:'due',t:`이전에 외운 것 복습 ${revT}장${ts.rev+due>cap?` (나머지 ${ts.rev+due-cap}장은 내일)`:''}`,m:Math.max(1,Math.round(revT*12/60)),done:due===0||ts.rev>=cap,p:Math.min(ts.rev,revT)+'/'+revT});
const nw=Math.max(0,(ui.srsNew||g.nw));const mix=S.newMix(Math.max(0,nw-ts.newDone));const nwT=Math.min(nw,ts.newDone+Object.values(mix).reduce((a,b)=>a+b,0));
if(nwT>0){const mx=S.newMix(nw);items.push({k:'new',t:`새 카드 ${nwT}장`+(Object.keys(mx).length?' ('+Object.entries(mx).map(([k,n])=>`${KN[k]||k} ${n}`).join(' · ')+')':''),m:Math.max(1,Math.round(nwT*25/60)),done:ts.newDone>=nwT,p:Math.min(ts.newDone,nwT)+'/'+nwT})}
const wo=S.wrongOpen(lv)+D.get('wrongtry');if(wo>0){const T=Math.min(g.wr,wo);items.push({k:'wrong',t:`오답 다시 풀기 ${T}문제`,m:T,done:D.get('wrongtry')>=T,p:Math.min(D.get('wrongtry'),T)+'/'+T})}
if(g.read)items.push({k:'read',t:`독해 ${g.read}지문`,m:4*g.read,done:D.get('read')>=g.read,p:Math.min(D.get('read'),g.read)+'/'+g.read});
if(g.listen)items.push({k:'listen',t:`청해 ${g.listen}문제`,m:2*g.listen,done:D.get('listen')>=g.listen,p:Math.min(D.get('listen'),g.listen)+'/'+g.listen});
if(g.conv&&(window.CONV||[]).some(c=>c.lv===lv))items.push({k:'conv',t:'상황별 회화 1개',m:6,done:D.get('conv')>=1,p:Math.min(D.get('conv'),1)+'/1'});
if(g.write&&window.SAKUBUN)items.push({k:'write',t:'일기 · 작문 1편',m:10,done:D.get('write')>=1,p:Math.min(D.get('write'),1)+'/1'});
if(g.news)items.push({k:'news',t:'기사 1편 읽기',m:8,done:D.get('news')>=1,p:Math.min(D.get('news'),1)+'/1'});
if(g.drill)items.push({k:'drill',t:`시험 유형별 연습 ${g.drill}문제`,m:6,done:D.get('drill')>=g.drill,p:Math.min(D.get('drill'),g.drill)+'/'+g.drill});
return{G,items}}
window.planHtml=function(){const ap=A();if(!window.SRS)return'';const{G,items}=planItems();const dn=items.filter(x=>x.done).length,mins=items.reduce((a,x)=>a+x.m,0);
return `<section class="plan"><div class="planh"><h2>오늘의 공부 <span class="sub">${ap.getLV()} · 예상 ${mins}분</span></h2><div class="chips">${[15,30,60].map(m=>`<button class="chip${G===m?' on':''}" data-goal="${m}">${m}분</button>`).join('')}</div></div>
${items.length?`<div class="pl">${items.map(x=>`<button class="pli${x.done?' done':''}" data-plan="${x.k}"><span class="ck">${x.done?'✓':''}</span><span class="plt">${E(x.t)}</span><span class="plm">${x.done?'완료':`${x.p} · ${x.m}분`}</span></button>`).join('')}</div>
<div class="meter" style="margin-top:10px"><i style="width:${items.length?dn/items.length*100:0}%"></i></div><p class="note">${dn===items.length?'오늘 계획을 모두 끝냈어요! 내일 또 와요.':`진행률 ${dn}/${items.length} 완료 · 공부하면 자동으로 체크돼요.`}</p>`
:`<p class="note">오늘 할 것을 모두 끝냈어요.</p>`}</section>`};

// ---------- 학습 기록 ----------
const pct=(c,t)=>t?Math.round(c/t*100):null;
function streak(log){let n=0;const d=new Date();const act=k=>{const o=log[k];return o&&Object.values(o).some(v=>v>0)};if(!act(DAY.tday(d)))d.setDate(d.getDate()-1);while(act(DAY.tday(d))){n++;d.setDate(d.getDate()-1)}return n}
const sum=o=>o?['card','new','quiz','drill','read','listen','wrongtry','news','conv','verb','speak','write'].reduce((a,k)=>a+(o[k]||0),0):0;
function barChart(days,log){const W=640,H=120,pd=18,n=days.length,bw=(W-pd*2)/n,vals=days.map(k=>sum(log[k])),mx=Math.max(4,...vals);
return `<svg class="chart" viewBox="0 0 ${W} ${H+20}" role="img" aria-label="최근 ${n}일 학습량"><line x1="${pd}" y1="${H}" x2="${W-pd}" y2="${H}" class="ax"/>${vals.map((v,i)=>{const h=v/mx*(H-10),x=pd+i*bw+1;const k=days[i];const lab=+k.slice(8);return`<g><title>${k.slice(5).replace('-','/')} · ${v}개</title><rect x="${x}" y="0" width="${bw-2}" height="${H}" fill="transparent"/>${v?`<path d="M${x},${H} v${-Math.max(0,h-4)} q0,-4 4,-4 h${Math.max(0,bw-10)} q4,0 4,4 v${Math.max(0,h-4)} z" class="bar"/>`:''}${i%5===0||i===n-1?`<text x="${x+bw/2-1}" y="${H+15}" text-anchor="middle">${lab}</text>`:''}</g>`}).join('')}</svg>`}
function lineChart(h,pass){const W=640,H=150,pd=30;if(!h.length)return'';const n=h.length,xs=i=>n===1?W/2:pd+i*(W-pd*2)/(n-1),ys=v=>H-v/180*(H-12);
return `<svg class="chart" viewBox="0 0 ${W} ${H+20}" role="img" aria-label="모의고사 점수 변화"><line x1="${pd}" y1="${ys(pass)}" x2="${W-pd}" y2="${ys(pass)}" class="pass"/><text x="${W-pd}" y="${ys(pass)-5}" text-anchor="end" class="pt">합격선 ${pass}</text><line x1="${pd}" y1="${H}" x2="${W-pd}" y2="${H}" class="ax"/>
<polyline points="${h.map((x,i)=>xs(i)+','+ys(x.tot)).join(' ')}" class="ln"/>${h.map((x,i)=>`<g><title>${new Date(x.d).toLocaleDateString('ko-KR')} · ${x.full?'실전':'빠른'} · ${x.tot}점</title><circle cx="${xs(i)}" cy="${ys(x.tot)}" r="9" fill="transparent"/><circle cx="${xs(i)}" cy="${ys(x.tot)}" r="4.5" class="${x.full?'dt full':'dt'}"/></g>`).join('')}
<text x="${pd}" y="${H+15}">${new Date(h[0].d).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</text>${n>1?`<text x="${W-pd}" y="${H+15}" text-anchor="end">${new Date(h[n-1].d).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</text>`:''}</svg>`}
window.statsPage=function(){const ap=A(),ui=ap.ui(),lv=ap.getLV(),log=DAY.log(),acc=DAY.accs()[lv]||{},app=document.getElementById('app');
const t=log[DAY.tday()]||{},days=[...Array(30)].map((_,i)=>DAY.tday(Date.now()-(29-i)*86400000));
const cards=window.SRS?SRS.cards():{};const nCard=Object.keys(cards).length;
const mods=ap.ORDERS[lv].map(m=>{const M=ap.MODS[m],n=M.items.length;let l=0,s=0;M.items.forEach(x=>{const v=ap.mastery(m,x.id);if(v===2)l++;else if(v===1||cards[m+':'+x.id])s++});return{m,name:M.name,n,l,s}});
const allL=mods.reduce((a,x)=>a+x.l,0),allN=mods.reduce((a,x)=>a+x.n,0);
const secs=['문자·어휘','문법','독해','청해'];
const tps=ap.TYPES.filter(x=>x.sec&&x.groups().length&&ui['best_'+lv+x.k]!=null);
const mh=ui['mh'+lv]||[];
app.innerHTML=`<h1>학습 기록</h1><p class="lead">${lv} 기준이에요. 위에서 레벨을 바꾸면 그 레벨 기록이 나와요. 기록은 이 기기에만 저장돼요.</p>
<div class="tiles">
<div class="tile"><span class="tl">연속 학습</span><span class="tv">${streak(log)}<small>일</small></span></div>
<div class="tile"><span class="tl">오늘 복습한 카드</span><span class="tv">${t.card||0}<small>장</small></span><span class="ts">새 카드 ${t.new||0}장</span></div>
<div class="tile"><span class="tl">오늘 푼 문제</span><span class="tv">${(t.quiz||0)+(t.drill||0)+(t.read||0)+(t.listen||0)}<small>개</small></span><span class="ts">퀴즈 정답률 ${t.quiz?pct(t.quizok||0,t.quiz)+'%':'-'}</span></div>
<div class="tile"><span class="tl">${lv} 회화 완료</span><span class="tv">${(window.CONV||[]).filter(c=>c.lv===lv&&(ui.cvd||{})[c.id]&&ui.cvd[c.id].real!=null).length}<small>/ ${(window.CONV||[]).filter(c=>c.lv===lv).length}</small></span><span class="ts">실전 회화까지 끝낸 상황</span></div>
<div class="tile"><span class="tl">${lv} 전체 외움</span><span class="tv">${pct(allL,allN)||0}<small>%</small></span><span class="ts">${allL} / ${allN}</span></div>
</div>
<h2>최근 30일 학습량</h2><p class="note">카드 복습, 퀴즈, 문제 풀이, 기사 읽기를 합친 개수예요. 막대에 손가락을 올리면 날짜별 숫자가 보여요.</p>${barChart(days,log)}
<h2>${lv} 진도</h2><p class="note">진한 부분은 암기 완료(서로 다른 3일 이상 맞히고 처음 맞힌 지 1주 지남), 옅은 부분은 학습·복습 중이에요. 복습 카드 ${nCard}장.</p>
<div class="prg">${mods.map(x=>`<div class="pr"><span class="prn">${E(x.name)}</span><span class="prb" title="외움 ${x.l} · 학습 중 ${x.s} · 전체 ${x.n}"><i class="l" style="width:${x.l/x.n*100}%"></i><i class="s" style="width:${x.s/x.n*100}%"></i></span><span class="prv">${x.l} / ${x.n}<small> · 학습 중 ${x.s}</small></span></div>`).join('')}</div>
<h2>영역별 정답률</h2><p class="note">독해·청해·유형별 연습·모의고사에서 푼 문제 기준이에요. "최근"은 마지막 50문제예요.</p>
<div class="acc"><div class="acr ach"><span>영역</span><span>전체</span><span>최근</span><span>푼 문제</span></div>${secs.map(s=>{const a=acc[s];const r=a&&a.r.length?pct(a.r.reduce((x,y)=>x+y,0),a.r.length):null;return`<div class="acr"><span>${s}</span><span>${a?pct(a.c,a.t)+'%':'-'}</span><span>${r!=null?r+'%':'-'}${r!=null&&r<60&&a.r.length>=10?' <b class="lo">보강 필요</b>':''}</span><span>${a?a.t:0}</span></div>`}).join('')}</div>
${tps.length?`<h2>유형별 최근 점수</h2><div class="chips">${tps.map(x=>`<button class="chip" data-tk="${x.k}">${E(x.ko)} ${ui['best_'+lv+x.k]}%</button>`).join('')}</div>`:''}
<h2>모의고사 기록</h2>${mh.length?`<p class="note">점은 응시 한 번이에요. 채워진 점은 실전 모드, 빈 점은 빠른 모의고사예요. 점수는 참고용 환산 점수예요.</p>${lineChart(mh.slice(-30),ap.SCORE[lv].pass)}${ap.mhistHtml()}`:`<div class="empty">아직 ${lv} 모의고사 기록이 없어요. <a href="#mock">모의고사 보기 →</a></div>`}`};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,ap=A();if(!ap)return;
if(d.goal){const ui=ap.ui();ui.goal=+d.goal;ui.srsNew=GOALS[+d.goal].nw;ui.srsNewManual=false;ap.saveUi();location.hash==='#home'||!location.hash?window.dispatchEvent(new HashChangeEvent('hashchange')):0;return}
if(d.plan){const k=d.plan;if(k==='due'||k==='new'){if(!SRS.start(k))location.hash='review'}else if(k==='wrong')SRS.startWrong();else if(k==='read'||k==='listen')ap.goFirst(k);else if(k==='news')location.hash='news';else if(k==='write')location.hash='sakubun/d';else if(k==='drill')location.hash='types';else if(k==='conv'){const r=ap.ui().cvd||{},lv=ap.getLV();const c=(window.CONV||[]).filter(x=>x.lv===lv).find(x=>!(r[x.id]&&r[x.id].real!=null))||(window.CONV||[]).find(x=>x.lv===lv);location.hash=c?'conv/'+c.id:'conv'}return}
if(d.srnew){const ui=ap.ui();ui.srsNewManual=true;ap.saveUi()}
});
if(!location.hash||/^#(home|stats)$/.test(location.hash))window.dispatchEvent(new HashChangeEvent('hashchange'));
}
