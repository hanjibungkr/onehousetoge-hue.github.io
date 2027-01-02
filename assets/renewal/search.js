// AI 검색과 방 등록하기. save.js, rent-data.js, ai-read.js, consultA.js 다음에 불러온다.
// 적은 말의 종류에 따라 화면이 갈린다: 방 내놓기 → 월세+3단계(#register) / 월세만 → 월세(#search) / 그 밖의 질문 → 답만(#search)
(()=>{
const A=window.HJ_AI,VIEW=document.body.dataset.view,reg=document.getElementById('reg')||document.createElement('div'),find=document.getElementById('find')||document.createElement('div');reg.className=find.className='hj';
const PIC={'아파트':'/assets/renewal/reg-apt.webp','단독주택':'/assets/renewal/reg-house.webp','빌라':'/assets/renewal/reg-villa.webp'},YN=['있음','없음','살 예정'];
const F={home:['건물 종류를 알려주세요',Object.keys(PIC),1],with:['지금 누구와 살고 계신가요?',['혼자 살아요','가족과 살아요']],bath:['집에 화장실이 몇 개인가요?',['1개','2개 이상']],desk:['빈방에 책상이 있나요?',YN],air:['빈방에 에어컨이 있나요?',YN],bed:['빈방에 침대가 있나요?',YN]};
const STEP=[['area','home','with'],['bath','desk','air','bed'],['tel','ok','pinta']];
const EX=['공릉동 아파트 작은방 하나 비어 있어요','홍대 근처 월세 얼마예요?','월세 받으면 기초연금이 줄어드나요?'];
const LINK={jobs:['/guide/senior-jobs/','노인 일자리 글 읽기'],living:['/guide/retirement-living-cost/','생활비에 보탤 방법 읽기'],rent:['/area/gongneung/','공릉동 월세 글 읽기'],share:['/homeshare/','대학생과 함께 살기 글 읽기'],family:['/guide/for-family/','부모님 댁 빈방 글 읽기']};
// 답은 src/content/host/answers.json 한 곳에서 고친다(한지붕 답변 관리 앱). 적어 둔 말이 나오면 그 답, 아니면 주제별 답을 쓴다
const ANS=()=>window.HJ_ANSWERS||[],flat=s=>s.replace(/\s/g,'');
const find1=o=>{const t=flat(o.text);let m,n=0;if((!o.key&&!o.choose)||o.ask)for(const x of ANS())for(const w of x.words){const k=flat(w);if(k.length>n&&t.includes(k)){m=x;n=k.length}}return m||(o.topic&&ANS().find(x=>x.id==='topic-'+o.topic))};
const phones=s=>esc(s).replace(/\n+/g,'<br>').replace(/(?<![\d,.-])(109|119|1355|1544-3388|1688-8114)(?![\d,.\-%만억개명건호동])/g,n=>`<a href="tel:${n.replace('-','')}">${n}</a>`);
// 이 브라우저가 오늘 받은 AI 답의 수. 다섯 번째부터 상담 단추를 함께 보이고, 열 번을 넘으면 적어 둔 답으로 알려 준다
const HELP=5,MAX=10,CK='hanjibung.ai-count.v1',today=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);let mine={};
const asked=()=>{try{mine=JSON.parse(localStorage.getItem(CK))||mine}catch{}return mine.day===today()?mine.n:0},tick=n=>{mine={day:today(),n};try{localStorage.setItem(CK,JSON.stringify(mine))}catch{}};
let step=1,D={},O=null,turn=0,sending=false;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tel=s=>/^(010\d{8}|01[16789]\d{7,8}|02\d{7,8}|0[3-6][1-5]\d{7,8}|070\d{8})$/.test(String(s||'').replace(/[\s()-]/g,'')),bad=k=>k==='tel'?!tel(D.tel):!D[k];
const MSG={area:'동네 이름을 적어 주세요. 예: 공릉동',tel:'전화번호를 확인해 주세요. 예: 010-1234-5678',ok:'개인정보 수집·이용 동의 칸을 눌러 주세요.',pinta:'주식회사 핀타 제공 동의 칸을 눌러 주세요.'},er=k=>`<p class="er" id="e-${k}" role="alert"></p>`;
const opts=k=>{const [,a,pic]=F[k];return `<div class="op${pic?' pc':''}" style="--n:${a.length}">${a.map(x=>`<label><input type="radio" name="g-${k}" value="${x}"${D[k]===x?' checked':''}><span>${pic?`<img src="${PIC[x]}" alt="">`:''}${x}</span></label>`).join('')}</div>${er(k)}`};
const fs=(k,n)=>`<fieldset class="q" aria-describedby="e-${k}"><legend><em>${n}</em>${F[k][0]}</legend>${opts(k)}</fieldset>`;
const rent=(key,area)=>{const e=A.rent(key);return e?`<div class="rent"><p>${e.name} 작은 원룸 월세</p><b>${e.low}만~${e.high}만 원</b><small>${e.wide?`${e.wide}은 계약이 적어 ${e.gu} 전체로 보여 드립니다. `:''}혼자 쓰는 원룸 금액입니다. 집주인과 함께 사는 방 한 칸은 다를 수 있습니다.<br>서울시 전월세 자료, 2026년 계약 ${e.n.toLocaleString()}건</small></div>`:`<div class="rent"><p>${esc(area||'우리 동네')} 월세는 매니저가 알아보고 전화로 알려 드립니다.</p></div>`};
// AI가 말한 월세 범위가 자료와 하나라도 다르면 그 말은 보이지 않고 자료의 금액만 보인다
const priced=(t,ks)=>{const ok=ks.map(k=>A.rent(k)).filter(Boolean);return [...String(t||'').matchAll(/(\d+)만?\s*(?:원)?\s*[~∼-]\s*(\d+)만/g)].every(m=>ok.some(e=>e.low===+m[1]&&e.high===+m[2]))};
// AI가 알려 준 가까운 동네가 여럿이면 나란히 보인다. 금액은 AI의 말이 아니라 월세 자료에서 읽는다
const rents=ks=>`<div class="rs">${ks.map(k=>{const e=A.rent(k);return `<div class="rent"><p>${k}</p><b>${e.low}만~${e.high}만 원</b><small>${e.wide?`계약이 적어 ${e.gu} 전체 금액입니다.`:`2026년 계약 ${e.n.toLocaleString()}건`}</small></div>`}).join('')}</div><div class="rent"><small>혼자 쓰는 작은 원룸 월세입니다. 집주인과 함께 사는 방 한 칸은 다를 수 있습니다. 서울시 전월세 자료</small></div>`;
const FT='<p class="ft">AI 답은 틀릴 수 있습니다. 중요한 일은 매니저나 담당 기관에 확인하세요. 전화번호와 주소는 검색 칸에 적지 마세요. <a href="/reservation/privacy/#ai-search">개인정보 안내</a></p>';
const box=()=>`<form class="sb" data-s novalidate role="search"><textarea rows="1" aria-label="빈방 이야기나 궁금한 것" placeholder="${VIEW==='faq'?'예: 학생 밥도 챙겨 줘야 하나요?':matchMedia('(max-width:1100px)').matches?'공릉동 집, 얼마 받을 수 있어?':'공릉동 집 내놓고 싶어. 얼마 받을 수 있어?'}" maxlength="200" autocomplete="off" enterkeyhint="search">${esc(O?.text)}</textarea><button>${HJ_ASK?'AI 검색':'검색'}</button></form>`;
// 글이 길어지면 칸도 늘어난다. 한 줄일 때는 글을 칸 가운데에 둔다
const grow=t=>{const c=getComputedStyle(t),line=parseFloat(c.lineHeight),low=parseFloat(c.minHeight),max=Math.max(low,line*8+20),pad=Math.max(8,(low-line)/2);t.style.setProperty('padding-block',pad+'px','important');t.style.height='0px';const h=t.scrollHeight;t.style.height=Math.min(max,Math.max(low,h))+'px';t.style.overflowY=h>max?'auto':'hidden';t.classList.toggle('long',h>low+line/2)},grows=()=>document.querySelectorAll?.('.sb textarea').forEach(grow);
const ex=()=>`<p class="sx">${EX.map(x=>`<button type="button" data-x="${esc(x)}">${x}</button>`).join('')}</p>`;
const head=(small,t)=>`<div class="sh${small?' s':''}"><div><h1 tabindex="-1">${t}</h1>${box()}${small?'':ex()}</div></div>`;
const phone=()=>`<div class="q"><label for="i-tel">전화번호를 알려주세요</label><input type="tel" id="i-tel" name="g-tel" value="${esc(D.tel)}" placeholder="010-0000-0000" maxlength="20" inputmode="tel" autocomplete="tel" aria-describedby="e-tel">${er('tel')}<p class="hn">매니저가 우리 집 방에 맞는 월세를 전화로 알려 드립니다.</p></div><div>${HJ.CONSENT('room',`name="g-ok" aria-describedby="e-ok"${D.ok?' checked':''}`,`name="g-pinta" aria-describedby="e-pinta"${D.pinta?' checked':''}`,er)}</div><p class="er" id="e-send" role="alert"></p>`;
const steps=()=>`<form class="r1 n" data-f data-callback-intake="registration" novalidate><div><ol aria-label="방 등록 순서">${['집에 대해','빈방에 대해','연락처'].map((t,i)=>`<li${i+1===step?' aria-current="step"':''}><i>${i+1}</i><span>${t}</span></li>`).join('')}</ol><div class="bx">${step===1?`<div class="q"><label for="i-area"><em>1-1</em>집 위치를 알려주세요</label><input type="text" id="i-area" name="g-area" value="${esc(D.area)}" placeholder="예: 공릉동" maxlength="40" autocomplete="off" aria-describedby="e-area">${er('area')}</div>`+fs('home','1-2')+fs('with','1-3'):step===2?STEP[1].map((k,i)=>fs(k,'2-'+(i+1))).join(''):phone()}</div><div class="bt">${step>1?'<button type="button" class="bk" data-a="back">뒤로</button>':''}<button class="go">${step<3?'다음 단계로':'신청하기'}</button></div></div></form>`;
const done=()=>`<div class="dn"><h1 tabindex="-1">신청되었습니다</h1><p class="lg">${HJ_DAY('아무 때나',new Date().getHours())} ${esc(D.tel)} 번호로<br>매니저가 전화드리겠습니다.</p>${rent(D.key,D.area)}<p class="n">${HJ_SAVED(D.receipt)}</p><button type="button" class="bk" data-a="new">처음부터 다시</button></div>`;
const drawReg=()=>{if(step===4){reg.innerHTML=done();return}reg.innerHTML=head(!!D.area,D.area?'빈방 등록하기':'우리 집 빈방 이야기를 적어 주세요')+(D.area?`<div class="an">${rent(D.key,D.area)}</div>`:'')+steps();grows()};
// 검색 결과(방 내놓기가 아닌 말)
const HP=()=>`<div class="hp"><p>매니저에게 바로 물어보세요<small>매일 오전 10시부터 오후 6시까지</small></p><div><a class="k" href="${HJ.KAKAO}" target="_blank" rel="noopener noreferrer">카카오톡</a><a href="tel:${HJ.PHONE.replace(/-/g,'')}">전화 걸기</a><a href="/rooms/register/">방 등록하기</a></div></div>`,TRY=()=>`<div class="tryq"><p>이렇게 물어보세요</p>${ex()}</div>`;
const answer=()=>{if(!O)return '';if(O.wait)return `<p class="ld">알아보고 있습니다</p>`;return (O.over?'<p class="over">오늘은 미리 적어 둔 답으로 알려 드립니다.</p>':'')+body()+(O.test?'<p class="ft">시험용으로 표시한 기기라 이 질문은 쌓이지 않았습니다.</p>':'')+(O.help?HP():'')};
const body=()=>{const K=O.help?'':'<a href="/consultation/">매니저에게 물어보기</a>',link=O.link?`<a href="${O.link[0]}">${O.link[1]}</a>`:'';
 if(O.kind==='choose')return `<p class="say">어느 구에 있는 동네인가요?</p><div class="op" style="--n:${O.choose.length}">${O.choose.map(k=>`<button type="button" data-g="${k}">${k}</button>`).join('')}</div>`;
 if(O.kind==='rent'){const many=O.keys?.length>1;return (O.ai&&O.answer?`<p class="say">${esc(O.answer)}</p>`:'')+(many?rents(O.keys):rent(O.key,O.area))+`<button type="button" class="go" data-a="reg">${many?'내 빈방 등록하기':'이 집 방 등록하기'}</button>`+(O.ai?FT:'')}
 if(O.kind==='question')return `<p class="say">${phones(O.answer)}</p>${O.sub?`<p>${O.sub}</p>`:''}<p class="lk">${link}${O.key?`<button type="button" class="tb" data-a="rent">${esc(O.area)} 월세 보기</button>`:''}${O.link?.[0]==='/consultation/'?'':K}</p>${O.odd?TRY():''}${O.ai?FT:''}`;
 return `<p class="say">잘 알아듣지 못했습니다.\n동네와 집을 함께 적거나, 궁금한 것을 물어보세요.</p>${TRY()}<p class="lk">${K}</p>`};
const drawFind=()=>{find.innerHTML=head(!!O,O?(HJ_ASK?'AI 검색':'검색 결과'):'무엇이든 물어보세요')+(O?`<div class="an" aria-live="polite">${answer()}</div>`:'');grows()};
const top=r=>{scrollTo({top:0,behavior:'instant'});r.querySelector('h1').focus({preventScroll:true})};
// 다른 화면으로 넘길 말과 고른 답은 이 탭에만 잠깐 두고, 읽자마자 지운다
const KEY='hanjibung.search.v1',PAGE={search:'/search/',register:'/rooms/register/'};
const hand=(v,data)=>{try{sessionStorage.setItem(KEY,JSON.stringify({v,data,at:Date.now()}))}catch{}location.assign(PAGE[v])};
const taken=()=>{try{const x=JSON.parse(sessionStorage.getItem(KEY)||'null');if(x?.v!==VIEW)return null;sessionStorage.removeItem(KEY);return Date.now()-x.at<120000?x.data:null}catch{return null}};
const go=h=>{const [v,s]=h.split('/');if(v!==VIEW){hand(v,D);return}const w=s?'#'+s:'';if(location.hash===w)show();else if(w)location.hash=w;else{history.pushState(null,'',location.pathname+location.search);show()}},goStep=n=>go(n===4?'register/done':n===1?'register':'register/'+n);
// 단계는 주소로 나눠 인터넷 창의 뒤로 단추도 듣는다. 앞 단계 답이 없으면 그 단계로 돌린다
let ready=false;
const show=()=>{const vis=ready;if(VIEW==='search'){drawFind();if(vis)top(find);return}if(VIEW!=='register')return;const s=location.hash.slice(1),moved=s;if(reg.querySelector('[data-f]')&&!D.fresh)save();delete D.fresh;let w=s==='done'?4:Math.min(3,Math.max(1,Number(s)||1));if(D.saved)w=4;else{if(w===4)w=3;for(let i=1;i<w;i++)if(STEP[i-1].some(bad)){w=i;break}}step=w;drawReg();if(vis){if(moved&&w<4){const f=reg.querySelector('[data-f]');f.scrollIntoView({block:'start',behavior:'instant'});scrollBy({top:-110,behavior:'instant'});reg.querySelector('[aria-current]')?.setAttribute('tabindex','-1');reg.querySelector('[aria-current]')?.focus({preventScroll:true})}else top(reg)}};
// 방 내놓기: 알아들은 것을 3단계에 채우고, 다 찬 단계는 건너뛴다
const toRoom=()=>{D={tel:D.saved?'':D.tel,ok:D.saved?false:D.ok,pinta:D.saved?false:D.pinta,...(O.keys?.length>1&&O.kind2==='rent'?{area:'',key:''}:{area:O.area,key:O.key||''}),room:O.room,count:O.count,want:O.want,text:O.text,fresh:1};for(const k in F)if(O[k])D[k]=O[k];start()};
const start=()=>{HJ_EVENT('room_registration_start');goStep(STEP[0].some(bad)?1:STEP[1].some(bad)?2:3)};
const ROOM=/비어|비었|비는|빈 ?방|남는|남아|남았|내놓|내주|내어|등록|빌려|세 ?놓|세를? ?주/;
// 동네와 집을 함께 적은 방 내놓기만 AI 없이 바로 신청 화면으로 간다. 나머지는 모두 AI가 읽고 답한다
const local=o=>{const say=o.home||o.with||o.room||o.count||ROOM.test(o.text);if(o.hit)return 'question';if(o.choose)return 'choose';if(o.area)return say?'room':'rent';return ''};
const sure=o=>!o.topic&&o.key!==undefined&&o.text.length<=60&&!/왜|어떻|무엇|뭐|누가|언제|되나|괜찮|가능|않나|인가|까요|규칙|계약|보증금/.test(o.text.replace(/얼마[^ ]*/g,''))||!!o.choose&&o.text.length<=30;
const finish=()=>{if(O.kind==='room')toRoom();else{if(O.kind==='rent')HJ_EVENT('rent_range_view');go('search')}};
const search=async t=>{const o=A.read(t);if(!o.text){document.querySelector('[data-view]:not([hidden]) .sb textarea')?.focus();return}
 O=o;O.hit=find1(o);O.kind=local(o)||'none';
 // 낱자나 기호, 숫자뿐인 말은 뜻이 없어 AI에 보내지 않는다
 // 목숨이 걸린 말에는 횟수나 AI와 상관없이 늘 상담전화를 먼저 보인다
 const sos=/죽고\s*싶|죽고만\s*싶|자살|목숨을?\s*끊|살기\s*싫/.test(o.text);if(sos){O.kind='question';O.hit=null;O.answer='많이 힘드셨겠습니다. 자살예방 상담전화 109가 하루 종일 전화를 받습니다.';O.sub=phones('지금 위험하면 119에 연락하세요.')}
 const blank=!/[가-힣a-z]/i.test(o.text),want=HJ_ASK&&!sos&&!blank&&!(O.kind==='room'&&sure(o)),used=asked(),ask=want&&!(VIEW==='search'&&used>=MAX);if(want&&!ask)O.over=O.help=1;
 // 방 이야기는 방 등록 화면으로, 나머지는 검색 화면으로 넘긴다. 적은 말은 주소에 남기지 않는다
 if(VIEW!=='search'&&(ask||O.kind!=='room')){hand('search',o.text);return}
 HJ_EVENT('ai_search');const my=++turn;
 if(ask){O.wait=1;go('search');let x=null;try{x=await HJ_POST(HJ_ASK,{q:o.text,...(HJ.TEST()&&{test:true})});O.test=x.test===true;tick(used+1);O.help=used+1>=HELP}catch{O.help=O.down=1}if(my!==turn)return;delete O.wait;
  if(x){const ks=[...new Set(x.areas||[])].filter(k=>k in HJ_RENT.dong&&A.rent(k)),p=x.area?A.read(x.area):{};if(ks.length){delete O.choose;O.keys=ks;if(!ks.includes(O.key))O.key=ks[0];O.area=O.key.split(' ')[1]}else if(p.key){O.key=p.key;O.area=p.area}else if(p.choose&&!O.key){O.choose=p.choose}else if(x.area&&!O.area)O.area=x.area;for(const k in F)if(F[k][1].includes(x[k]))O[k]=x[k];
   O.kind=x.kind==='room'||x.kind==='rent'?(O.choose&&!O.key?'choose':O.area?x.kind:'question'):'question';O.ai=1;O.odd=x.kind==='other';if(O.kind==='rent'&&!O.key)O.kind='question';O.answer=(O.kind==='rent'&&!priced(x.answer,O.keys||[O.key])?'':x.answer)||(O.kind==='rent'?'':'그 내용은 매니저가 직접 알려 드리겠습니다.');O.link=LINK[x.link]}
  else fallback();finish();return}
 fallback();finish()};
const fallback=()=>{if(O.kind==='question'&&O.hit){const [a,...b]=O.hit.answer.split('\n');O.answer=a;O.sub=phones(b.join('\n').trim());O.link=O.hit.links[0]&&O.hit.links[0].map(esc)}else if(O.kind==='none'&&(O.over||O.down)){O.kind='question';O.answer='그 내용은 매니저가 직접 알려 드리겠습니다.'}else if(O.kind==='none'&&(O.home||O.room||O.count||ROOM.test(O.text))){O.kind='question';O.answer='어느 동네인지 함께 적어 주세요.';O.sub='예: 공릉동, 노원역 근처, 과기대 앞'}};
const save=()=>reg.querySelectorAll('[data-f] [name^="g-"]').forEach(e=>{const k=e.name.slice(2);if(e.type==='radio'){if(e.checked)D[k]=e.value}else if(e.type==='checkbox')D[k]=e.checked;else{const x=e.value.trim();if(k==='area'){if(x!==(D.area||'')){const o=A.read(x);D.key=o.choose?'':o.key||'';D.area=o.area||x}}else D[k]=x}});
const ok=need=>{save();let f;need.forEach(k=>{const e=reg.querySelector(`[name="g-${k}"]`),b=bad(k);reg.querySelector('#e-'+k).textContent=b?MSG[k]||'하나를 눌러 주세요.':'';if(e.type!=='radio')e.setAttribute('aria-invalid',b);if(b&&!f)f=e});if(f){f.focus({preventScroll:true});f.closest('.q,label').scrollIntoView({block:'center',behavior:'instant'})}return !f};
const send=async()=>{if(sending)return;sending=true;const b=reg.querySelector('[data-f] .go');b.textContent='보내는 중';try{const {ok:_,key,...d}=D;D.receipt=await HJ_SAVE('방 등록',d);D.saved=1;HJ_EVENT('room_registration_complete');goStep(4)}catch(x){b.textContent='신청하기';reg.querySelector('#e-send').textContent=HJ_FAIL(x)}finally{sending=false}};
document.addEventListener('submit',e=>{if(e.target.matches('[data-s]')){e.preventDefault();search(e.target.querySelector('textarea').value.replace(/\s+/g,' '))}else if(reg.contains(e.target)){e.preventDefault();if(ok(STEP[step-1])){if(step===3)send();else{if(step===1)HJ_EVENT('room_registration_start');if(step===2)HJ_EVENT('room_registration_phone');goStep(step+1)}}}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)return search(b.dataset.x);if(!b.closest('.hj'))return;const a=b.dataset.a;if(a==='back')goStep(step-1);if(a==='new'){D={fresh:1};O=null;turn++;goStep(1)}if(a==='reg'){O.kind2=O.kind;O.kind='room';toRoom()}if(a==='rent'){O.kind='rent';drawFind();top(find)}if(b.dataset.g){O.key=b.dataset.g;O.area=O.key.split(' ')[1];delete O.choose;O.kind=local(O);finish()}});
reg.addEventListener('input',e=>{const p=e.target.name&&reg.querySelector('#e-'+e.target.name.slice(2));if(p){p.textContent='';e.target.removeAttribute('aria-invalid')}});
const h=document.getElementById('hero-search');if(h){h.innerHTML=box()+(VIEW==='faq'?'':ex());grows()}
addEventListener('hashchange',show);addEventListener('resize',grows);document.fonts?.ready.then(grows);
document.addEventListener('input',e=>{if(e.target.matches?.('.sb textarea'))grow(e.target)});
// 엔터는 줄을 바꾸지 않고 검색한다
document.addEventListener('beforeinput',e=>{if(e.target.matches?.('.sb textarea')&&(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph')){e.preventDefault();e.target.form.requestSubmit()}});
const got=taken();
if(VIEW==='register'){if(got){D={...got,fresh:1};start()}else show()}
else if(VIEW==='search'){if(got)search(got);else show()}
ready=true;
})();
