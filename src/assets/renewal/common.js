// 새 홈페이지의 모든 화면이 함께 쓰는 것: 메뉴, 방문 기록, 전화 약속 시각
(()=>{
const d=document.body.dataset;
window.HJ={KAKAO:d.kakao,PHONE:d.phone};
// 개인정보 동의: 한지붕이 받아 쓰는 것과 주식회사 핀타에 주는 것을 따로 받는다. 문구를 바꾸면 src/content/privacy.mjs 도 함께 바꾼다
const KEEP='상담이 끝난 날부터 최대 1년. 계약하시면 그 뒤의 보관 기간은 계약할 때 따로 안내해 드립니다.';
const INFO={room:{short:'전화번호와 집·빈방 이야기를',all:'전화번호, 동네, 건물 종류, 함께 사는 사람, 화장실 개수, 책상·에어컨·침대가 있는지. 검색 칸에 적으신 방 이름과 개수, 희망 월세',why:'방 등록 확인, 월세 안내, 무료 상담, 홈투게더 서비스 안내'},call:{short:'성함과 전화번호, 전화받으실 시간을',all:'성함, 전화번호, 전화받으실 시간',why:'문의 확인, 상담 전화, 무료 상담, 홈투게더 서비스 안내'}};
const list=a=>`<dl>${a.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
window.HJ.CONSENT=(kind,own,pinta,error)=>{const o=INFO[kind],item=(attr,title,text,rows,key)=>`<div class="ci"><label><input type="checkbox" ${attr}><span><b>[필수] ${title}</b><small>${text}</small></span></label><details><summary aria-label="${title} 자세히">자세히</summary>${list(rows)}</details></div>${error(key)}`;
return `<div class="cs"><label class="all"><input type="checkbox" data-all${/ checked/.test(own)&&/ checked/.test(pinta)?' checked':''}><span>필수 두 가지에 모두 동의합니다</span></label>${item(own,'개인정보 수집·이용',`한지붕이 ${o.short} 받아 상담에 씁니다.`,[['받는 곳','비영리단체 한지붕'],['받는 정보',o.all+'. 접수와 동의 기록'],['쓰는 곳',o.why],['보관',KEEP],['거부하면','동의하지 않으셔도 됩니다. 다만 온라인으로 신청하기 어렵습니다.'],['더 보기','<a href="/reservation/privacy/">개인정보 처리방침</a>']],'ok')}${item(pinta,'주식회사 핀타에 제공','홈투게더를 운영하는 핀타가 상담 전화를 드리고, 이용 방법과 비용을 알려 드립니다.',[['주는 곳','비영리단체 한지붕'],['받는 곳','<b>주식회사 핀타</b> (홈투게더 운영 회사)'],['주는 정보',o.all],['쓰는 곳','무료 상담, 방 진단과 방 등록, 이용 방법과 비용 안내, 이용 신청'],['보관',KEEP],['거부하면','동의하지 않으셔도 됩니다. 다만 핀타가 맡는 상담과 방 등록이 어려울 수 있습니다.']],'pinta')}</div>`};
// '모두 동의'와 두 칸을 맞춘다
document.addEventListener('change',e=>{const c=e.target.closest?.('.cs');if(!c)return;const a=c.querySelector('[data-all]'),each=[...c.querySelectorAll('.ci input')];if(e.target===a)each.forEach(x=>{x.checked=a.checked;x.dispatchEvent(new Event('input',{bubbles:true}))});else a.checked=each.every(x=>x.checked)});
// AI 검색 서버 주소. src/config/inquiries.mjs의 aiSearch가 비어 있으면 정해 둔 답만 쓴다.
window.HJ_ASK=d.ask||'';
window.HJ_POST=async(u,b)=>{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),credentials:'omit',referrerPolicy:'origin',signal:AbortSignal.timeout(50000)});if(!r.ok)throw Error(r.status);return r.json()};
// 시험용 기기 표시: 우리 기기에서 hanjibung.kr/#test-on 을 한 번 열면, 그 브라우저에서 한 질문은 질문 데이터에 쌓이지 않는다
const TK='hanjibung.test.v1';
window.HJ.TEST=()=>{try{return localStorage.getItem(TK)==='1'}catch{return false}};
const mark=()=>{if(location.hash!=='#test-on')return;history.replaceState(null,'',location.pathname+location.search);try{localStorage.setItem(TK,'1')}catch{}
document.querySelector('.tm')?.remove();const m=document.createElement('dialog');m.className='tm';
m.innerHTML=HJ.TEST()?'<form method="dialog"><h2>시험용 기기로 표시했습니다</h2><p>이 브라우저에서 AI 검색에 묻는 것은 질문 데이터에 쌓이지 않습니다. 답은 똑같이 나옵니다.</p><div><button value="off">표시 풀기</button><button value="ok" autofocus>확인</button></div></form>':'<form method="dialog"><h2>표시하지 못했습니다</h2><p>이 브라우저가 저장을 막고 있습니다. 개인정보 보호 창이 아닌 보통 창에서 다시 열어 주세요.</p><div><button value="ok" autofocus>확인</button></div></form>';
m.addEventListener('close',()=>{if(m.returnValue==='off'){try{localStorage.removeItem(TK)}catch{}m.querySelector('form').innerHTML='<h2>표시를 풀었습니다</h2><p>이제 이 브라우저에서 묻는 것도 질문 데이터에 쌓입니다.</p><div><button value="ok" autofocus>확인</button></div>';m.returnValue='';m.showModal()}else m.remove()});
document.body.append(m);m.showModal()};
document.addEventListener('DOMContentLoaded',()=>{mark();window.addEventListener('hashchange',mark)});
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
