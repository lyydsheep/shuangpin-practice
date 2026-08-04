const copy = (state) => ({ ...state });

export function createCityState() {
  return { lanes: [4, 4, 4], turn: 0, defense: 3, defeated: 0, boss: false, bossStep: 0, status: "ready", preview: "" };
}

export function cityPreview(state, key, lane = 0) {
  if (state.status !== "ready" && state.status !== "playing") return state;
  return { ...state, preview: key, selectedLane: Math.max(0, Math.min(2, lane)), status: "playing" };
}

export function cityResolve(state, correct, lane = state.selectedLane || 0) {
  if (["won", "lost"].includes(state.status)) return state;
  const next = copy(state);
  next.selectedLane = Math.max(0, Math.min(2, lane));
  next.preview = "";
  if (correct) {
    if (next.boss) {
      next.bossStep += 1;
      next.feedback = next.bossStep >= 2 ? "双字 Boss 已击破，字城守住了！" : "Boss 护甲削弱，还差一个字。";
      if (next.bossStep >= 2) next.status = "won";
    } else {
      next.lanes[next.selectedLane] = Math.max(0, next.lanes[next.selectedLane] - 1);
      next.defeated += 1;
      if (next.defeated >= 12) {
        next.boss = true;
        next.bossStep = 0;
        next.feedback = "普通敌人清除，双字 Boss 出现。";
      } else next.feedback = `击破目标，已清除 ${next.defeated} / 12。`;
    }
    return next;
  }
  next.turn += 1;
  const gates = next.lanes.filter((distance) => distance <= 1).length;
  next.lanes = next.lanes.map((distance) => Math.max(0, distance - 1));
  if (gates) {
    next.defense = Math.max(0, next.defense - gates);
    next.lanes = next.lanes.map((distance) => distance || 4);
  }
  if (next.defense <= 0) next.status = "lost";
  next.feedback = next.status === "lost" ? "三路抵达城门，城防失守。" : "编码错误，全路推进；错项会稍后重现。";
  return next;
}

export function createStationState(capacity = 3) {
  return { cars: Array.from({ length: 3 }, (_, index) => ({ id: index + 1, status: "waiting", lock: "" })), sent: 0, congestion: 0, capacity, status: "ready", selected: 0, feedback: "" };
}

export function stationLock(state, column, key) {
  if (["won", "lost"].includes(state.status)) return state;
  const next = copy(state);
  next.cars = state.cars.map((car, index) => index === column ? { ...car, lock: key } : car);
  next.selected = Math.max(0, Math.min(2, column));
  next.status = "playing";
  next.feedback = `第 ${next.selected + 1} 列已锁车，等待韵母键。`;
  return next;
}

export function stationResolve(state, column = state.selected, correct = false) {
  if (["won", "lost"].includes(state.status)) return state;
  const next = copy(state);
  const index = Math.max(0, Math.min(2, column));
  const car = next.cars[index];
  next.selected = index;
  if (correct && car.status === "repair") {
    next.cars[index] = { ...car, status: "waiting", lock: "" };
    next.congestion = Math.max(0, next.congestion - 1);
    next.feedback = "返修列车恢复待发，拥堵减少。";
  } else if (correct) {
    next.sent += 1;
    next.cars[index] = { ...car, status: "waiting", lock: "" };
    next.feedback = `列车已送达韵母站，完成 ${next.sent} / 12。`;
    if (next.sent >= 12) next.status = "won";
  } else {
    next.cars[index] = { ...car, status: "repair", lock: "" };
    next.congestion += 1;
    next.feedback = next.congestion >= next.capacity ? "返修线已满，调度站失败。" : "道岔错误，列车进入返修线。";
    if (next.congestion >= next.capacity) next.status = "lost";
  }
  return next;
}

function slideLine(line) {
  const values = line.filter(Boolean);
  const result = [];
  for (let index = 0; index < values.length; index += 1) {
    if (values[index] === values[index + 1]) {
      result.push(values[index] * 2);
      index += 1;
    } else result.push(values[index]);
  }
  while (result.length < 4) result.push(null);
  return result;
}

export function createForgeState(target = 4) {
  return { board: Array(16).fill(null), ink: 0, target, moves: 0, status: "ready", feedback: "" };
}

export function forgeAnswer(state, correct, value = 1) {
  if (["won", "lost"].includes(state.status)) return state;
  const next = { ...state, board: [...state.board], moves: state.moves + 1 };
  if (!correct) {
    next.ink += 1;
    next.feedback = next.ink >= 3 ? "墨渍铺满，铸字坊停摆。" : `错误留下墨渍（${next.ink} / 3）。`;
    if (next.ink >= 3) next.status = "lost";
    return next;
  }
  const empty = next.board.findIndex((cell) => cell === null);
  if (empty < 0) {
    next.status = "lost";
    next.feedback = "棋盘已满，无法铸字。";
    return next;
  }
  next.board[empty] = value;
  next.status = "playing";
  next.feedback = "完整编码生成音节块。";
  return next;
}

export function forgeSlide(state, direction) {
  if (["won", "lost"].includes(state.status)) return state;
  const before = state.board;
  const board = Array(16).fill(null);
  const get = (row, column) => before[row * 4 + column];
  const put = (row, column, value) => { board[row * 4 + column] = value; };
  for (let line = 0; line < 4; line += 1) {
    const values = [];
    for (let offset = 0; offset < 4; offset += 1) {
      const row = direction === "up" ? offset : direction === "down" ? 3 - offset : line;
      const column = direction === "left" ? offset : direction === "right" ? 3 - offset : line;
      values.push(get(row, column));
    }
    const result = slideLine(values);
    for (let offset = 0; offset < 4; offset += 1) {
      const row = direction === "up" ? offset : direction === "down" ? 3 - offset : line;
      const column = direction === "left" ? offset : direction === "right" ? 3 - offset : line;
      put(row, column, result[offset]);
    }
  }
  const moved = board.some((cell, index) => cell !== before[index]);
  const next = { ...state, board, moves: state.moves + 1, status: state.status === "ready" ? "playing" : state.status, feedback: moved ? `向${direction}滑动，尝试合并音节块。` : "没有可合并的移动。" };
  if (Math.max(0, ...board.filter(Boolean)) >= state.target) next.status = "won";
  else if (!moved && board.every(Boolean)) next.status = "lost";
  return next;
}

export function createRhythmState(total = 4) {
  return { beat: 0, section: 0, total, firstHits: 0, secondHits: 0, misses: 0, repeat: [], status: "ready", slow: false, muted: true, feedback: "" };
}

export function rhythmOptions(state, option, value) {
  return { ...state, [option]: Boolean(value) };
}

export function rhythmBeat(state, key, expected) {
  if (["won", "lost"].includes(state.status)) return state;
  const next = { ...state, status: "playing" };
  const position = state.beat;
  const hit = key === expected[position];
  if (position === 0) {
    next.beat = 1;
    next.firstHits += hit ? 1 : 0;
    next.feedback = hit ? "声母拍命中，等待韵母拍。" : "声母拍偏差，仍可完成第二拍。";
  } else {
    next.beat = 0;
    next.secondHits += hit ? 1 : 0;
    if (!hit) {
      next.misses += 1;
      next.repeat = [...state.repeat, expected];
      next.feedback = "韵母拍偏差，这个音节会在后续小节重现。";
    } else {
      next.section += 1;
      next.feedback = `两拍完成 ${next.section} / ${next.total}。`;
      if (next.section >= next.total) next.status = "won";
    }
  }
  return next;
}

export function createGhostState(total = 12, ghostTimes = null) {
  return { total, index: 0, times: [], ghostTimes: ghostTimes ? [...ghostTimes] : null, deltas: [], status: "ready", feedback: "" };
}

export function ghostRecord(state, elapsed, correct) {
  if (["won", "ghost-created"].includes(state.status) || !correct) return { ...state, feedback: correct ? state.feedback : "输入错误，幽灵进度不前进。" };
  const times = [...state.times, Math.max(0, elapsed)];
  const index = state.index + 1;
  if (index < state.total) return { ...state, index, times, status: "playing", feedback: `完成第 ${index} / ${state.total} 个音节。` };
  if (!state.ghostTimes) return { ...state, index, times, ghostTimes: times, status: "ghost-created", feedback: "首局完成，已建立昨日幽灵。" };
  const deltas = times.map((time, item) => time - state.ghostTimes[item]);
  return { ...state, index, times, deltas, status: "won", feedback: "本局完成，已显示与昨日幽灵的逐项差值。" };
}

export function restartGhost(state) {
  return createGhostState(state.total, state.ghostTimes);
}

export function createDetectiveState(candidates, targetCode, clue, steps = 3) {
  return { candidates: candidates.map((candidate) => ({ ...candidate })), targetCode, clue, remaining: steps, status: "ready", explanation: "", feedback: "" };
}

export function detectiveResolve(state, code) {
  if (["won", "lost"].includes(state.status)) return state;
  if (code === state.targetCode) return { ...state, status: "won", explanation: `结案：目标编码 ${code} 与线索吻合；混淆键已记录。`, feedback: "确认目标，案件结案。" };
  const match = state.candidates.find((candidate) => candidate.code === code);
  const candidates = match ? state.candidates.filter((candidate) => candidate.code !== code) : state.candidates;
  const remaining = state.remaining - 1;
  return { ...state, candidates, remaining, status: remaining <= 0 ? "lost" : "playing", explanation: match ? `排除 ${match.character}：混淆键来自 ${code[0]} / ${code[1]}。` : "编码不在候选中，仍消耗一步。", feedback: remaining <= 0 ? "步骤用尽，案件未能结案。" : "候选已排除，继续根据线索判断。" };
}
