import { readFileSync } from "node:fs";
import { checkAnswers } from "../../lib/answers.mjs";

// 질문과 답은 answers.json 한 곳에만 둔다. 첫 줄이 요약(굵은 글씨), 나머지가 설명이다.
export const answers = JSON.parse(readFileSync(new URL("./answers.json", import.meta.url), "utf8"));
const problems = checkAnswers(answers.items);
if (problems.length) throw new Error(problems.map(({ id, message }) => `${id}: ${message}`).join("\n"));

export const hostQuestions = answers.items.filter(item => item.category !== "search").map(({ answer, ...item }) => {
  const [summary, ...rest] = answer.split("\n");
  return { ...item, summary, detail: rest.join("\n").trim() };
});
