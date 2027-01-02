// 글 페이지를 따라다니는 AI 검색 칸(#ask)과 네 컷 아래에 놓인 칸(#ask-in). 적은 말은 이 탭에만 잠깐 두고 /search/ 로 넘긴다. 답은 search.js 가 한다
(()=>{
const still=document.getElementById('ask-in'),ask=still||document.getElementById('ask');if(!ask)return;
const form=ask.querySelector('form'),t=ask.querySelector('textarea'),wide=matchMedia('(min-width:1280px)');
// 글이 길어지면 칸도 늘어난다. 너무 길면 칸 안에서 움직인다
const size=max=>{t.style.height='0px';const h=t.scrollHeight+t.offsetHeight-t.clientHeight;t.style.height=Math.min(max,h)+'px';t.style.overflowY=h>max?'auto':'hidden';return h};
// 좁은 화면에서 두 줄이 넘으면 글이 가로를 다 쓰고, 그림과 단추는 그 아래로 내려간다
const grow=()=>{ask.classList.remove('tall');ask.classList.toggle('has',!!t.value);if(still){if(size(290)>60&&t.value){ask.classList.add('tall');size(290)}return}if(wide.matches){size(innerHeight<700?132:290);return}if(size(184)>60&&t.value){ask.classList.add('tall');size(184)}};
const go=q=>{q=q.replace(/\s+/g,' ').trim();if(!q){t.focus();return}try{sessionStorage.setItem('hanjibung.search.v1',JSON.stringify({v:'search',data:q,at:Date.now()}))}catch{/* 저장이 막혀 있으면 빈 검색 화면이 열린다 */}location.assign('/search/')};
form.addEventListener('submit',e=>{e.preventDefault();go(t.value)});
// 엔터는 줄을 바꾸지 않고 검색한다
t.addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();go(t.value)}});
t.addEventListener('input',grow);addEventListener('resize',grow);addEventListener('pageshow',grow);
ask.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)go(b.textContent)});
// 휴대폰 자판이 올라오면 그 위로 올린다
const v=window.visualViewport,lift=()=>ask.style.setProperty('--kb',(v.scale>1.01?0:Math.max(0,innerHeight-v.height-v.offsetTop))+'px');
if(v&&!still){v.addEventListener('resize',lift);v.addEventListener('scroll',lift);lift()}
// 맨 아래 단체 정보를 가리지 않는다
const foot=document.querySelector('.site-footer');
if(foot&&!still&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>ask.classList.toggle('end',e.isIntersecting),{rootMargin:'0px 0px -60px'}).observe(foot);
grow();
})();
