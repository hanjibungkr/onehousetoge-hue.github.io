(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const make=(tag,text,className)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node};
const processes=[
  {title:'우리 집 빈방 알려주기',description:'어느 동네에 어떤 방이 있는지 편하게 적어 주세요. 자세히 모르셔도 괜찮습니다.',rows:['동네와 집의 종류','비어 있는 방의 모습','궁금한 점과 연락처']},
  {title:'매니저와 방 준비하기',description:'지금 있는 방을 살펴보고, 남겨 둘 짐과 필요한 가구를 함께 정합니다. 미리 모두 준비하지 마세요.',rows:['남겨 둘 짐 살펴보기','필요한 가구 의논하기','함께 쓰는 공간 확인하기']},
  {title:'학생 소개서를 읽고 만나기',description:'함께 살 학생의 소개서를 먼저 읽어 보세요. 직접 만나 생활 습관과 궁금한 점을 이야기합니다.',rows:['학생 소개서 읽기','만날 시간 정하기','생활 습관 이야기하기']},
  {title:'집주인이 직접 결정하기',description:'충분히 이야기한 뒤, 함께 살 학생을 집주인이 최종 결정합니다. 궁금한 점은 매니저와 상의하세요.',rows:['궁금한 점 더 물어보기','매니저와 상의하기','집주인이 최종 결정하기']},
  {title:'서로의 생활 규칙 남기기',description:'주방 사용, 조용히 지낼 시간 등 생활 규칙을 서로 정해 문서로 남깁니다. 식사와 빨래는 각자 합니다.',rows:['함께 쓰는 공간의 약속','서로 배려할 시간','의논한 규칙 문서로 남기기']},
  {title:'입주 후에도 함께 조율하기',description:'함께 지내며 말하기 어려운 일이 생기면 알려 주세요. 입주 뒤에도 매니저가 학생과 조율합니다.',rows:['생활 중 불편한 점 듣기','매니저와 함께 의논하기','서로의 약속 다시 맞추기']}
];
let processIndex=0;
function showProcess(index){
  processIndex=Math.max(0,Math.min(5,index));const item=processes[processIndex];
  $('#process-number').textContent=String(processIndex+1).padStart(2,'0');
  $('#process-title').textContent=item.title;$('#process-description').textContent=item.description;
  $('#process-count').textContent=(processIndex+1)+' / 6';$('#process-window-title').textContent=item.title;
  const rows=$('#process-window-rows');rows.replaceChildren();item.rows.forEach((text,i)=>{const row=make('div',undefined,'window-step');row.append(make('span',String(i+1).padStart(2,'0')),document.createTextNode(text));rows.append(row);});
  $('#process-prev').disabled=processIndex===0;$('#process-next').disabled=processIndex===5;
  $$('[data-process]').forEach((b,i)=>{if(i===processIndex)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
}
$('#process-prev').addEventListener('click',()=>showProcess(processIndex-1));$('#process-next').addEventListener('click',()=>showProcess(processIndex+1));
$$('[data-process]').forEach(b=>b.addEventListener('click',()=>showProcess(Number(b.dataset.process))));
})();
