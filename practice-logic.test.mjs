import test from "node:test";
import assert from "node:assert/strict";
import { cloudPathStatus, judgeAnswer, moveCloudPath, nextOrderedIndex } from "./practice-logic.mjs";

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
