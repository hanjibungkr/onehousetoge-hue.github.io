// Public deployment URL only. No spreadsheet credentials or access tokens belong here.
export const inquiries = Object.freeze({
  endpoint: "https://script.google.com/macros/s/AKfycbwtKlavAORmnOhxRQWAcPmbf6QeM8pz-WT50ehz_0gztxPLHfd_aE3X2uppJJe3so8o/exec",
  roomAssistant: "https://hanjibung-room-assistant.hometo-kr.workers.dev/interpret",
  // AI 검색 서버 주소(https://…/ask). 비어 있으면 정해 둔 답만 쓰고, 단추 이름도 "검색"이 된다.
  aiSearch: "https://hanjibung-ai-search.hometo-kr.workers.dev/ask",
  // 저장이 확인된 접수번호를 보내면 담당자 Slack에 알린다. 이름과 전화번호는 보내지 않는다.
  notify: "https://hanjibung-ai-search.hometo-kr.workers.dev/notify",
  consentVersion: "2026-09-24",
  registrationVersion: "2026-12-02",
  topics: {
    consultation: ['빈방·유휴공간 활용', '공동생활 준비', '가족과 생활규칙', '주거·복지정보', '기타 상담', '방 등록'],
    partnership: ['디지털·AI 교육', '세대교류·봉사', '주거문화 안내', '실태조사 협력', '기타 기관협력'],
  },
});
