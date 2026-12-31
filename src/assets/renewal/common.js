// 새 홈페이지의 모든 화면이 함께 쓰는 것: 메뉴, 방문 기록, 전화 약속 시각
(()=>{
const d=document.body.dataset;
window.HJ={KAKAO:d.kakao,PHONE:d.phone,PRIVACY:(why,what)=>`<details class="pv"><summary>개인정보 수집·이용 안내</summary><p>한지붕은 ${why}를 위해 ${what}와 접수·동의 기록을 받습니다. 상담 종료일로부터 최대 1년간 보관한 뒤 삭제합니다. 동의하지 않으셔도 되지만, 그러면 온라인으로 신청하기 어렵습니다. <a href="/reservation/privacy/">개인정보 처리방침</a></p></details>`};
// AI 검색 서버 주소. src/config/inquiries.mjs의 aiSearch가 비어 있으면 정해 둔 답만 쓴다.
window.HJ_ASK=d.ask||'';
window.HJ_POST=async(u,b)=>{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),credentials:'omit',referrerPolicy:'origin',signal:AbortSignal.timeout(50000)});if(!r.ok)throw Error(r.status);return r.json()};
// 상담 시간(10~18시) 안에서 지킬 수 있는 날만 말한다
window.HJ_DAY=(when,h)=>{const today=when==='오전'?h<11:h<18;return (today?'오늘 ':'내일 ')+(when==='아무 때나'?'안에':when+'에')};
// 접수 완료 기록은 접수 서버가 저장을 확인한 뒤 callback.js가 남긴다. 여기서는 이름만 보내고 적은 말은 보내지 않는다.
const ONCE={room_registration_start:'start',room_registration_phone:'phone'},SEND=['ai_search','rent_range_view','kakao_consult_click','phone_click'];
window.HJ_EVENT=n=>{try{const id=document.querySelector('script[data-analytics-id]')?.dataset.analyticsId;if(!id||!window.gtag)return;if(ONCE[n]){if(!window.hanjibungLeadVisit?.markRegistrationStage(ONCE[n]))return}else if(!SEND.includes(n))return;window.gtag('event',n,{send_to:id})}catch{/* 기록이 안 돼도 화면은 그대로 쓴다 */}};
document.addEventListener('click',e=>{const a=e.target.closest?.('a');if(!a)return;if(a.href.startsWith('https://pf.kakao.com/'))HJ_EVENT('kakao_consult_click');else if(a.href.startsWith('tel:'))HJ_EVENT('phone_click')});
const menu=document.querySelector('.main-nav'),b=document.querySelector('.menu-toggle'),set=o=>{menu.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o))};
b?.addEventListener('click',()=>set(!menu.classList.contains('open')));
menu?.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){set(false);b.focus()}});
const big=document.querySelector('[data-big]');big?.addEventListener('click',()=>{const on=document.getElementById('ilbo').classList.toggle('big');big.textContent=on?'글자 원래대로':'글자 더 크게'});
})();
