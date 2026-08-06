import test from "node:test";
import assert from "node:assert/strict";
import { ARTICLE_CATALOG } from "./article-data.mjs";
import { chooseWeightedMistake, cloudPathStatus, completeCourseLesson, courseLessonUnlocked, judgeAnswer, mistakeWeight, moveCloudPath, nextArticleSession, nextOrderedIndex, nextPhrasePosition, prepareArticle, startArticleSession, summarizeResults } from "./practice-logic.mjs";

test("accepts the correct answer", () => {
  assert.deepEqual(judgeAnswer("de", "de"), { correct: true });
});

test("rejects the wrong answer", () => {
  assert.deepEqual(judgeAnswer("aa", "de"), { correct: false });
});

test("advances ordered items and wraps at the end", () => {
  assert.equal(nextOrderedIndex(0, 3), 1);
  assert.equal(nextOrderedIndex(2, 3), 0);
});

test("starts and switches articles from their first practice item", () => {
  assert.deepEqual(startArticleSession(0, ARTICLE_CATALOG.length), { articleIndex: 0, practiceIndex: 0, finished: false });
  assert.deepEqual(startArticleSession(1, ARTICLE_CATALOG.length), { articleIndex: 1, practiceIndex: 0, finished: false });
});

test("moves to the next article and wraps to the first", () => {
  assert.equal(nextArticleSession(0, ARTICLE_CATALOG.length).articleIndex, 1);
  assert.equal(nextArticleSession(ARTICLE_CATALOG.length - 1, ARTICLE_CATALOG.length).articleIndex, 0);
});

test("keeps punctuation visible but excludes it from article progress", () => {
  const article = prepareArticle({ title: "测试", author: "作者", text: "你，好！", encodings: { 你: { pinyin: "ni", code: "ni" }, 好: { pinyin: "hao", code: "hc" } } });
  assert.equal(article.tokens.map((token) => token.character).join(""), "你，好！");
  assert.deepEqual(article.items.map((item) => item.character), ["你", "好"]);
});

test("validates all article excerpts and rejects unsupported Chinese characters", () => {
  assert.deepEqual(ARTICLE_CATALOG.map(({ title, author, items }) => [title, author, items.length]), [
    ["三国演义", "罗贯中", 142],
    ["西游记", "吴承恩", 160],
    ["红楼梦", "曹雪芹", 155],
    ["匆匆", "朱自清", 163],
    ["荷塘月色", "朱自清", 167],
    ["故都的秋", "郁达夫", 182]
  ]);
  assert.ok(ARTICLE_CATALOG.every((article) => article.items.every((item) => /^[a-z;]{2}$/.test(item.code))));
  assert.throws(() => prepareArticle({ title: "测试", author: "作者", text: "龘。", encodings: {} }), /缺少“龘”的有效编码/);
});

test("moves forward and triggers tailwind only on the third streak", () => {
  assert.deepEqual(moveCloudPath(0, 0, true), { position: 1, streak: 1, tailwind: false });
  assert.deepEqual(moveCloudPath(1, 1, true), { position: 2, streak: 2, tailwind: false });
  assert.deepEqual(moveCloudPath(2, 2, true), { position: 4, streak: 3, tailwind: true });
  assert.deepEqual(moveCloudPath(4, 5, true), { position: 6, streak: 6, tailwind: true });
});

test("moves backward without crossing zero and resets streak", () => {
  assert.deepEqual(moveCloudPath(0, 4, false), { position: 0, streak: 0, tailwind: false });
  assert.deepEqual(moveCloudPath(5, 2, false), { position: 4, streak: 0, tailwind: false });
});

test("detects cloud path victory and timeout failure", () => {
  assert.equal(cloudPathStatus(12, 44), "won");
  assert.equal(cloudPathStatus(11, 0), "lost");
  assert.equal(cloudPathStatus(11, 1), "playing");
});

test("unlocks course groups in order and keeps completed progress", () => {
  const lessons = ["initial", "final", "zero"];
  assert.equal(courseLessonUnlocked([], lessons, "initial"), true);
  assert.equal(courseLessonUnlocked([], lessons, "final"), false);
  assert.deepEqual(completeCourseLesson(["initial"], "final", lessons), {
    completed: ["initial", "final"],
    nextLesson: "zero"
  });
  assert.deepEqual(completeCourseLesson(["initial", "final"], "final", lessons), {
    completed: ["initial", "final"],
    nextLesson: "zero"
  });
});

test("advances phrase characters and then the next phrase", () => {
  assert.deepEqual(nextPhrasePosition(0, 0, 2, 3), {
    phraseIndex: 0,
    characterIndex: 1,
    phraseComplete: false,
    allComplete: false
  });
  assert.deepEqual(nextPhrasePosition(0, 1, 2, 3), {
    phraseIndex: 1,
    characterIndex: 0,
    phraseComplete: true,
    allComplete: false
  });
  assert.deepEqual(nextPhrasePosition(2, 1, 2, 3), {
    phraseIndex: 2,
    characterIndex: 0,
    phraseComplete: true,
    allComplete: true
  });
});

test("summarizes attempts, accuracy and errors", () => {
  assert.deepEqual(summarizeResults({ completed: 3, attempts: 5, correct: 4 }), {
    completed: 3,
    attempts: 5,
    accuracy: 80,
    errors: 1
  });
  assert.deepEqual(summarizeResults({ completed: 0, attempts: 0, correct: 0 }), {
    completed: 0,
    attempts: 0,
    accuracy: null,
    errors: 0
  });
});

test("weights mistakes by count and error rate", () => {
  assert.equal(mistakeWeight({ errors: 0, attempts: 0 }), 1);
  assert.equal(mistakeWeight({ errors: 1, attempts: 1 }), 4);
  assert.equal(mistakeWeight({ errors: 3, attempts: 5 }), 7.6);
});

test("chooses a weighted weak item and handles an empty book", () => {
  const items = [
    { character: "甲", code: "ja", errors: 3, attempts: 5 },
    { character: "乙", code: "yi", errors: 1, attempts: 5 }
  ];
  assert.equal(chooseWeightedMistake(items, 0).character, "甲");
  assert.equal(chooseWeightedMistake([], 0), null);
});
