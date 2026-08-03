import test from "node:test";
import assert from "node:assert/strict";
import { judgeAnswer, nextOrderedIndex } from "./practice-logic.mjs";

test("accepts the correct answer", () => {
  assert.deepEqual(judgeAnswer("de", "de"), { correct: true });
});

test("rejects the wrong answer", () => {
  assert.deepEqual(judgeAnswer("aa", "de"), { correct: false });
});

test("advances ordered questions and wraps at the end", () => {
  assert.equal(nextOrderedIndex(0, 3), 1);
  assert.equal(nextOrderedIndex(2, 3), 0);
});
