// 저장 안전장치: 브라우저 저장 공간이 가득 차거나(용량 초과) 저장이 막혀 있으면(사생활 보호 모드 등) 화면에 알려 줘요.
// 모든 기능이 localStorage.setItem을 쓰기 때문에 여기서 한 번에 감싸요.
(function(){
let warned=0;
function toast(msg){try{let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','alert');document.body.appendChild(t)}t.innerHTML=msg;t.className='show';clearTimeout(t._h);t._h=setTimeout(()=>{t.className=''},8000)}catch(e){}}
window.TOAST=toast;
try{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){try{return orig.call(this,k,v)}catch(e){
  if(Date.now()-warned>15000){warned=Date.now();const full=e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014);
    toast(full?'⚠ 저장 공간이 가득 차서 방금 기록이 저장되지 않았어요. <a href="#review">복습 → 기록 관리</a>에서 백업 파일을 받은 뒤, 오래된 기록을 정리해 주세요.':'⚠ 이 브라우저에서는 기록을 저장할 수 없어요(사생활 보호 모드이거나 저장이 막혀 있어요). 공부한 내용이 남지 않을 수 있어요.')}
  throw e}}}catch(e){}
// 시작할 때 저장이 되는지 확인
window.addEventListener('DOMContentLoaded',()=>{try{localStorage.setItem('kaidan-ping','1');localStorage.removeItem('kaidan-ping')}catch(e){}});
})();
