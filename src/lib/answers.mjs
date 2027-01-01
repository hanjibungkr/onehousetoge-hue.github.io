// 답변 관리 앱과 홈페이지 빌드가 함께 쓰는 검사. 여기를 통과한 답만 올라간다.
import { site } from "../config/site.mjs";

export const categories = { service: "한지붕 소개와 신청", living: "방 준비와 함께 살기", contract: "계약과 월세, 비용", tax: "세금과 연금", search: "그 밖의 안내" };
// 홈페이지 전체 검사(scripts/audit.mjs)도 같은 목록을 쓴다.
export const banned = ["하루 한 말씀", "무료 사주풀이", "50+ 인연마당", "성경", "묵상", "운세", "소개팅", "데이팅", "오픈채팅", "추후 안내", "임시", "샘플", "lorem ipsum", "TODO", "TBD", "example.com", "test@"];
const own = site.phone.replace(/\D/g, "");

export function checkAnswers(items) {
  const problems = [], ids = new Set(), questions = new Set();
  for (const item of items) {
    const say = message => problems.push({ id: item.id, message });
    const { title, faq, question, answer, words, links } = item;
    if (!/^[a-z][a-z0-9-]{2,60}$/.test(item.id) || ids.has(item.id)) say("정보 번호가 잘못됐거나 겹칩니다.");
    ids.add(item.id);
    if (!Object.hasOwn(categories, item.category)) say("갈래를 골라 주세요.");
    if (typeof title !== "string" || title.trim().length < 2 || title.length > 40 || title.includes("\n")) say("제목은 2자에서 40자까지 한 줄로 적어 주세요.");
    if (typeof faq !== "boolean" || (faq && item.category === "search")) say("자주 묻는 질문에 보이려면 갈래를 '그 밖의 안내'가 아닌 것으로 골라 주세요.");
    if (!faq && !question) { /* AI만 읽는 정보는 질문이 없어도 된다 */ } else if (typeof question !== "string" || question.trim().length < 2 || question.length > 80 || question.includes("\n")) say("질문은 2자에서 80자까지 한 줄로 적어 주세요.");
    else if (faq && questions.has(question)) say("같은 질문이 또 있습니다.");
    if (faq) questions.add(question);
    if (typeof answer !== "string" || answer.trim().length < 5 || answer.length > 1500) { say("정보는 5자에서 1,500자까지 적어 주세요."); continue; }
    if (!answer.split("\n")[0].trim()) say("정보의 첫 줄이 비어 있습니다.");
    if (!Array.isArray(words) || words.length > 20 || words.some(word => typeof word !== "string" || word.replace(/\s/g, "").length < 2 || word.length > 20)) say("알아들을 말은 2자 이상으로, 20개까지 적어 주세요.");
    if (!Array.isArray(links) || links.some(link => !Array.isArray(link) || link.length !== 2 || !/^(https:\/\/|\/(?!\/))[^\s"<>]+$/.test(link[0]) || !String(link[1]).trim())) say("링크 주소를 확인해 주세요.");
    const text = [title, question, answer, ...(Array.isArray(words) ? words : [])].join("\n");
    if (/[<>]/.test(text)) say("꺾쇠 기호(< >)는 쓸 수 없습니다.");
    if (/[\u0000-\u0009\u000b-\u001f\u007f]/.test(text)) say("보이지 않는 글자가 섞여 있습니다. 지우고 다시 적어 주세요.");
    if (/\d{6}[\s-]?[1-8]\d{6}/.test(text)) say("주민등록번호처럼 보이는 숫자가 있습니다.");
    for (const match of text.matchAll(/01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/g)) if (match[0].replace(/\D/g, "") !== own) say("한지붕 번호가 아닌 휴대전화 번호가 있습니다.");
    for (const word of [...banned, "http://"]) if (text.toLowerCase().includes(word.toLowerCase()) && !(word === "임시" && !/임시(?!저장)/.test(text))) say(`'${word}'라는 말은 홈페이지 검사에 걸립니다. 다른 말로 바꿔 주세요.`);
  }
  return problems;
}
