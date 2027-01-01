// 말로 적은 방 이야기와 질문을 알아듣는 규칙. 월세자료.js 다음에 불러온다. 밖으로 아무것도 보내지 않는다.
// 진짜 AI를 붙일 때는 HJ_AI.read 하나만 바꾸면 된다(같은 모양의 값을 돌려주면 화면은 그대로 쓴다).
(()=>{
const R=window.HJ_RENT,ALL=Object.keys(R.dong),by={};for(const k of ALL){const [g,d]=k.split(' ');(by[d]??=[]).push(k)}
// 학교·역·흔히 부르는 이름 → 가까운 동네
const NEAR={'서울과학기술대':'공릉동','서울과기대':'공릉동','과기대':'공릉동','서울여대':'공릉동','삼육대':'공릉동','태릉':'공릉동','화랑대역':'공릉동','광운대':'월계동','인덕대':'월계동','석계':'월계동','노원역':'상계동','경희대':'회기동','외국어대':'이문동','한국외대':'이문동','외대앞':'이문동','외대':'이문동','시립대':'전농동','고려대':'안암동','고대':'안암동','성신여대':'동선동','한성대':'삼선동','국민대':'정릉동','서경대':'정릉동','동덕여대':'하월곡동','한예종':'석관동','건국대':'화양동','건대':'화양동','세종대':'군자동','한양대':'행당동','왕십리':'행당동','연세대':'창천동','연대':'창천동','신촌':'창천동','이화여대':'대현동','이대':'대현동','서강대':'신수동','홍익대':'상수동','홍대':'상수동','서울대입구':'봉천동','서울대':'신림동','중앙대':'흑석동','중대':'흑석동','숭실대':'상도동','총신대':'사당동','성균관대':'명륜동','성대':'명륜동','대학로':'혜화동','동국대':'필동','숙명여대':'청파동','숙대':'청파동','명지대':'남가좌동','상명대':'홍지동','덕성여대':'쌍문동','교대':'서초동','강남역':'역삼동','잠실역':'잠실동','까치산':'화곡동','구로디지털':'구로동','가산디지털':'가산동'};
// '동'을 빼면 다른 뜻으로 읽히는 이름은 역·쪽·근처가 붙을 때만 동네로 본다
const RISK=new Set('방이 대신 신정 도선 이화 장안 가산 상수 신당 문정 수색 창전 고덕 명일 면목 개화 오류 보문 연희 중화 성내 필운 도화 신수 정릉 사근 신원 궁정 와룡 안국 세곡 하중 당주 예장 효창 신창 신설 신계 중림 상일 천연 송정 산천 현석 신공덕 홍익 숭인 연건 원남 주성 동자 초동 인사 내자 도원 관철 무학 본 번 창 묵 목 궁 길 능 중 합 저 항'.split(' '));
const B='(^|[^가-힣]|구|서울|시)';
function place(t){
  const gu=Object.keys(R.gu).find(g=>t.includes(g));const s=t.replace(/([가-힣])\s*제?\d+(?:[·.,]\d+)?\s*동/g,'$1동').replace(/동\d가/g,'동');
  const pick=(d,near)=>{const c=by[d].filter(k=>!gu||k.startsWith(gu));const l=c.length?c:by[d];return l.length>1?{choose:l}:{key:l[0],near}};
  for(const d of Object.keys(by).sort((a,b)=>b.length-a.length)){const b=/^.{2}$/.test(d)||/로$/.test(d);if(b?new RegExp(B+d+(/로$/.test(d)?'(?!구)':'')+'(?![적안생물네호])').test(s):s.includes(d))return pick(d)}
  for(const n of Object.keys(NEAR).sort((a,b)=>b.length-a.length))if(new RegExp((n.length<3?B:'')+n).test(s))return pick(NEAR[n],n);
  for(const d of Object.keys(by).sort((a,b)=>b.length-a.length)){const n=d.replace(/동$/,'');if(n.length<2||n===d)continue;if(new RegExp(B+n+'\\s?(역|쪽|근처|부근)').test(s)||!RISK.has(n)&&new RegExp(B+n+'(?=에|\\s|,|\\.|인데|이고|$)').test(s))return pick(d)}
  if(gu)return {key:gu};
  for(const g of Object.keys(R.gu)){const n=g.slice(0,-1);if(n.length>1&&new RegExp(B+n+'(?=에|역|쪽|\\s|,|$)').test(s))return {key:g}}
  const m=s.match(/(?:^|\s)([가-힣]{1,6}(?:동|읍|역|시))(?=[에의은는이가\s,.]|$)/);if(m&&!/^(운동|활동|행동|이동|자동|공동|다시|잠시|혹시|역시|몇시|즉시|필요시|아동|노동)$/.test(m[1]))return {other:m[1]};
  return {};
}
// 책상·에어컨·침대: "침대랑 책상은 있고 에어컨은 없어요"처럼 뒤에 오는 말로 있고 없음을 정한다
function things(t){
  const o={},re=/(책상)|(에어컨|에어콘|냉방기)|(침대)|(살 예정|살게요|사려고|살 거|사 ?놓을|사 ?줄|사 ?드릴|놓아 ?줄|구매|들여놓을)|(없|치웠|빼놨|뺐)|(있|놓여|놓인|달려|딸려|갖춰)/g;let m,w=[];
  while(m=re.exec(t)){if(m[1])w.push('desk');else if(m[2])w.push('air');else if(m[3])w.push('bed');else{if(m[6]&&/비어\s*$/.test(t.slice(0,m.index)))continue;const v=m[4]?'살 예정':m[5]?'없음':'있음';w.forEach(k=>o[k]=v);w=[]}}
  return o;
}
const NUM={'하나':1,'한':1,'1':1,'둘':2,'두':2,'2':2,'셋':3,'세':3,'3':3,'넷':4,'네':4,'4':4};
function read(text){
  const t=String(text||'').replace(/\s+/g,' ').trim(),o={text:t},p=place(t);
  if(p.key){o.key=p.key;o.area=p.key.split(' ').pop();if(p.near)o.near=p.near}else if(p.choose)o.choose=p.choose;else if(p.other)o.area=p.other;
  if(/아파트|아빠트/.test(t))o.home='아파트';else if(/빌라|다세대|연립/.test(t))o.home='빌라';else if(/단독|주택(?!연금)|다가구|마당/.test(t))o.home='단독주택';
  if(/혼자|홀로|독거|나 ?홀로/.test(t))o.with='혼자 살아요';else if(/부부|식구|둘이|(남편|아내|집사람|영감|할아버지|할머니|아들|딸|손주|손자|손녀|가족|어머니|아버지|엄마|아빠|며느리)(들)?(이랑|랑|와|과|하고)/.test(t))o.with='가족과 살아요';
  let m=t.match(/화장실[이은도]?\s*(하나|한|둘|두|셋|세|[1-4])/);if(m)o.bath=NUM[m[1]]>1?'2개 이상':'1개';
  Object.assign(o,things(t));
  m=t.match(/(작은|큰|문간|건넌|안|옥탑|현관 ?옆 ?|끝)\s?방/);if(m)o.room=m[1].trim()+(/작은|큰|문간|건넌|안|옥탑|끝/.test(m[1])?'방':' 방');
  m=t.replace(/화장실[^,.]*/,'').match(/방[이은도]?\s*(하나|둘|셋|넷|[1-4]|한|두|세|네)|(한|두|세|네|[1-4])\s*(칸|개)/);if(m)o.count=NUM[m[1]||m[2]];
  m=t.replace(/보증금[^,.]*?만/g,'').match(/(\d{2,3})\s*만/);if(m)o.want=Number(m[1]);
  // 방 이야기가 아니라 궁금한 것을 물은 때
  const ask=/[?？]|나요|까요|가요|되나|인가|궁금|알려|어떻|얼마|무엇|뭐/.test(t),T=[['pension',/기초연금|연금.*(줄|깎|영향|끊)/],['tax',/세금|소득세|신고/],['jobs',/일자리|시니어클럽|공공근로|일거리/],['living',/생활비|주택연금|노후/],['meal',/식사|밥|빨래|청소|간병|돌봄|돌봐|심부름/],['who',/어떤 (학생|사람)|누가 (오|들)|학생.*(믿|안전|확인|골|고르|정하|무서|이상)|안전|무서|모르는 사람|낯선/],['rule',/규칙|귀가|손님|친구.*데려|늦게|시끄|소음/],['fix',/고쳐야|수리|도배|장판|꾸며|준비/],['share',/홈셰어링|홈쉐어링|세대공감|세대공존/],['call',/전화|상담|카톡|카카오|사람이랑|직원|매니저/]].find(([,r])=>r.test(t));
  o.ask=ask;
  if(T&&(ask||!o.key||T[0]==='jobs'))o.topic=T[0];
  return o;
}
// 동네 월세. 동네 자료가 모자라면 그 구 전체로 넓히고, 넓혔다는 것을 함께 돌려준다
function rent(key){if(!key)return null;const g=key.split(' ')[0],d=R.dong[key],v=d||R.gu[g];if(!v)return null;return {name:d?(by[key.split(' ')[1]].length>1?key:key.split(' ')[1]):g,gu:g,wide:!d&&key!==g?key.split(' ')[1]:'',n:v[0],low:v[1],mid:v[2],high:v[3]}}
window.HJ_AI={read,rent};
})();
