// 자주 묻는 질문: 다른 화면이 보낸 주소(#질문 이름)를 찾아 묶음과 답을 함께 펼친다
(()=>{
const OLD={"faq-costs":"faq-category-contract","faq-application":"faq-category-service","faq-move-in":"faq-category-living","faq-living":"faq-category-living","faq-tax":"faq-category-tax",
"faq-rent-estimate":"faq-host-payout","faq-utilities":"faq-host-payout","faq-after-estimate":"faq-registration-steps","faq-room-furniture":"faq-room-preparation","faq-air-conditioning":"faq-room-preparation","faq-photos-address":"faq-registration-steps","faq-visit-area":"faq-registration-steps","faq-consultation-options":"faq-registration-steps"};
const open=()=>{const id=location.hash.slice(1);if(!id)return;const e=document.getElementById(OLD[id]||id);if(!e?.matches('#fq details'))return;e.open=true;const g=e.parentElement.closest('details');if(g)g.open=true;e.scrollIntoView({block:'start',behavior:'instant'})};
addEventListener('hashchange',open);open();
})();
