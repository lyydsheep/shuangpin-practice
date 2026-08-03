import test from "node:test";
import assert from "node:assert/strict";
import { judgeAnswer, nextOrderedIndex, scoreGameAnswer } from "./practice-logic.mjs";

test("accepts the correct answer", () => {
  assert.deepEqual(judgeAnswer("de", "de"), { correct: true });
});

test("rejects the wrong answer", () => {
  assert.deepEqual(judgeAnswer("aa", "de"), { correct: false });
});

test("advances article characters and wraps at the end", () => {
  assert.equal(nextOrderedIndex(0, 3), 1);
  assert.equal(nextOrderedIndex(2, 3), 0);
});

test("scores a correct game answer and resets a wrong streak", () => {
  assert.deepEqual(scoreGameAnswer(true, 0, 0), { score: 10, streak: 1 });
  assert.deepEqual(scoreGameAnswer(true, 10, 1), { score: 21, streak: 2 });
  assert.deepEqual(scoreGameAnswer(false, 21, 2), { score: 21, streak: 0 });
});
