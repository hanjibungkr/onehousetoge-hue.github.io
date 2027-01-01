// 상담과 방 등록을 기존 접수 시트에 저장한다. 서버가 같은 접수번호를 돌려줘야만 완료로 본다.
import { callbackPayload, callbackAttempt, submitCallback } from "../callback.js?v=3e31b795bcfb";

const { endpoint, consentVersion, registrationVersion, phone, notify } = document.body.dataset;

// 고른 답을 접수 시트의 '등록할 방' 한 칸(80자)에 맞춘다
export function roomValues(d) {
  const things = [["책상", d.desk], ["에어컨", d.air], ["침대", d.bed]].filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(", ");
  const targetRoom = [d.room || "빈방", things, d.bath && `화장실 ${d.bath}`, d.with].filter(Boolean).join(" / ").slice(0, 80);
  return { location: d.area, targetRoom, rooms: d.count ? String(d.count) : "", rent: d.want ? `${d.want}만 원` : "", homeType: d.home, contact: d.tel, consent: true };
}
export function applyPayload(kind, d) {
  return kind === "방 등록"
    ? callbackPayload(roomValues(d), undefined, registrationVersion, true)
    : callbackPayload({ name: d.name, contact: d.tel, message: `전화받으실 시간: ${d.when}`, consent: true }, undefined, consentVersion);
}

// 같은 내용을 다시 보내면 같은 접수번호를 써서 두 번 저장되지 않게 한다
const waiting = {};
window.HJ_SAVE = async (kind, data) => {
  waiting[kind] = callbackAttempt(applyPayload(kind, data), waiting[kind]);
  const receipt = await submitCallback(endpoint, waiting[kind]);
  delete waiting[kind];
  window.HJ_RECEIPT = receipt.requestId;
  // 담당자에게 알린다. 알림이 안 가도 저장은 끝났으므로 손님 화면은 그대로 둔다
  if (notify) fetch(notify, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: receipt.requestId, room: kind === "방 등록" }), credentials: "omit", keepalive: true }).catch(() => {});
  return receipt.requestId;
};
window.HJ_SAVED = (id = window.HJ_RECEIPT) => `접수번호 ${String(id || "").slice(0, 8)}`;
window.HJ_FAIL = (error) => {
  if (error?.message === "SENSITIVE" || error?.message === "INVALID") return `적은 내용을 다시 확인해 주세요. 동네 칸에는 '공릉동'처럼 동네 이름만 적으시면 됩니다. 어려우시면 ${phone}로 전화해 주세요.`;
  if (/^[가-힣]/.test(error?.message || "")) return error.message;
  return `저장됐는지 확인하지 못했습니다. 그대로 다시 눌러 주세요. 두 번 접수되지 않습니다. 급하시면 ${phone}로 전화해 주세요.`;
};
