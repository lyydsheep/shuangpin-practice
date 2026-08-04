import test from "node:test";
import assert from "node:assert/strict";
import { cityPreview, cityResolve, createCityState, createDetectiveState, createForgeState, createGhostState, createRhythmState, createStationState, detectiveResolve, forgeAnswer, forgeSlide, ghostRecord, rhythmBeat, stationLock, stationResolve } from "./game-logic.mjs";

test("city previews first key, defeats targets, advances all lanes on error and wins Boss", () => {
  let state = cityPreview(createCityState(), "d", 1);
  assert.equal(state.preview, "d");
  state = cityResolve(state, true, 1);
  assert.equal(state.defeated, 1);
  state = { ...state, defeated: 12, boss: true, bossStep: 0 };
  state = cityResolve(state, true, 1);
  assert.equal(state.status, "playing");
  state = cityResolve(state, true, 1);
  assert.equal(state.status, "won");
  state = cityResolve({ ...createCityState(), lanes: [2, 1, 4], defense: 3 }, false);
  assert.deepEqual(state.lanes, [1, 4, 3]);
  assert.equal(state.defense, 2);
});

test("station locks, repairs wrong dispatches, wins at twelve and loses at capacity", () => {
  let state = stationLock(createStationState(), 0, "d");
  assert.equal(state.cars[0].lock, "d");
  state = stationResolve(state, 0, false);
  assert.equal(state.cars[0].status, "repair");
  state = stationResolve(state, 0, true);
  assert.equal(state.congestion, 0);
  state = { ...state, sent: 11 };
  state = stationResolve(state, 0, true);
  assert.equal(state.status, "won");
  let failed = createStationState();
  failed = stationResolve(failed, 0, false);
  failed = stationResolve(failed, 1, false);
  failed = stationResolve(failed, 2, false);
  assert.equal(failed.status, "lost");
});

test("forge creates blocks, merges equal blocks, records ink and detects no-move failure", () => {
  let state = createForgeState(2);
  state = forgeAnswer(state, true);
  state = forgeAnswer(state, true);
  state = forgeSlide(state, "left");
  assert.equal(state.board[0], 2);
  assert.equal(state.status, "won");
  state = forgeAnswer(createForgeState(), false);
  assert.equal(state.ink, 1);
  const blocked = forgeSlide({ ...createForgeState(), board: Array.from({ length: 16 }, (_, index) => index % 2 ? 2 : 1) }, "left");
  assert.equal(blocked.status, "lost");
});

test("rhythm records two beats and schedules a wrong syllable for replay", () => {
  let state = rhythmBeat(createRhythmState(1), "d", "de");
  assert.equal(state.beat, 1);
  state = rhythmBeat(state, "x", "de");
  assert.equal(state.misses, 1);
  assert.deepEqual(state.repeat, ["de"]);
  state = rhythmBeat(state, "d", "de");
  state = rhythmBeat(state, "e", "de");
  assert.equal(state.status, "won");
  assert.equal(state.firstHits, 2);
});

test("ghost creates local baseline then compares every syllable", () => {
  let first = createGhostState(2);
  first = ghostRecord(first, 100, true);
  first = ghostRecord(first, 200, true);
  assert.equal(first.status, "ghost-created");
  let second = createGhostState(2, first.ghostTimes);
  second = ghostRecord(second, 80, true);
  second = ghostRecord(second, 240, true);
  assert.equal(second.status, "won");
  assert.deepEqual(second.deltas, [-20, 40]);
});

test("detective eliminates candidates, explains confusion and confirms target", () => {
  const candidates = [{ character: "的", code: "de" }, { character: "得", code: "de" }, { character: "地", code: "di" }];
  let state = createDetectiveState(candidates, "di", "线索：落地的动作", 2);
  state = detectiveResolve(state, "de");
  assert.equal(state.candidates.length, 1);
  state = detectiveResolve(state, "di");
  assert.equal(state.status, "won");
  assert.match(state.explanation, /结案/);
  const failed = detectiveResolve(detectiveResolve(createDetectiveState(candidates, "di", "线索", 2), "aa"), "bb");
  assert.equal(failed.status, "lost");
});
