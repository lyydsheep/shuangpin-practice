import { chooseWeightedMistake, cloudPathStatus, completeCourseLesson, courseLessonUnlocked, judgeAnswer, mistakeWeight, moveCloudPath, nextArticleSession, nextOrderedIndex, nextPhrasePosition, startArticleSession, summarizeResults } from "./practice-logic.mjs";
import { ARTICLE_CATALOG } from "./article-data.mjs";
import { cityPreview, cityResolve, createCityState, createDetectiveState, createForgeState, createGhostState, createRhythmState, createStationState, detectiveResolve, forgeAnswer, forgeSlide, ghostRecord, rhythmBeat, rhythmOptions, stationLock, stationResolve } from "./game-logic.mjs";

const ITEMS = [
  ["的", "de", "d", "e", "de"], ["一", "yi", "y", "i", "yi"], ["是", "shi", "sh", "i", "ui"],
  ["不", "bu", "b", "u", "bu"], ["了", "le", "l", "e", "le"], ["在", "zai", "z", "ai", "zd"],
  ["人", "ren", "r", "en", "rf"], ["有", "you", "y", "ou", "yz"], ["我", "wo", "w", "o", "wo"],
  ["他", "ta", "t", "a", "ta"], ["这", "zhe", "zh", "e", "ve"], ["个", "ge", "g", "e", "ge"],
  ["们", "men", "m", "en", "mf"], ["中", "zhong", "zh", "ong", "vs"], ["来", "lai", "l", "ai", "ld"],
  ["上", "shang", "sh", "ang", "uh"], ["大", "da", "d", "a", "da"], ["国", "guo", "g", "uo", "go"],
  ["和", "he", "h", "e", "he"], ["到", "dao", "d", "ao", "dc"], ["说", "shuo", "sh", "uo", "uo"],
  ["要", "yao", "y", "ao", "yc"], ["就", "jiu", "j", "iu", "jq"], ["出", "chu", "ch", "u", "iu"],
  ["会", "hui", "h", "ui", "hv"], ["可", "ke", "k", "e", "ke"], ["也", "ye", "y", "e", "ye"],
  ["你", "ni", "n", "i", "ni"], ["对", "dui", "d", "ui", "dv"], ["生", "sheng", "sh", "eng", "ug"],
  ["能", "neng", "n", "eng", "ng"], ["下", "xia", "x", "ia", "xx"], ["进", "jin", "j", "in", "jb"],
  ["等", "deng", "d", "eng", "dg"], ["年", "nian", "n", "ian", "nm"], ["发", "fa", "f", "a", "fa"],
  ["后", "hou", "h", "ou", "hz"], ["作", "zuo", "z", "uo", "zo"], ["里", "li", "l", "i", "li"],
  ["用", "yong", "y", "ong", "ys"], ["行", "xing", "x", "ing", "xk"], ["家", "jia", "j", "ia", "jx"],
  ["成", "cheng", "ch", "eng", "ig"], ["多", "duo", "d", "uo", "do"], ["经", "jing", "j", "ing", "jk"],
  ["学", "xue", "x", "ue", "xt"], ["如", "ru", "r", "u", "ru"], ["现", "xian", "x", "ian", "xm"],
  ["只", "zhi", "zh", "i", "vi"], ["从", "cong", "c", "ong", "cs"], ["当", "dang", "d", "ang", "dh"],
  ["面", "mian", "m", "ian", "mm"], ["起", "qi", "q", "i", "qi"], ["看", "kan", "k", "an", "kj"],
  ["样", "yang", "y", "ang", "yh"], ["很", "hen", "h", "en", "hf"], ["前", "qian", "q", "ian", "qm"],
  ["些", "xie", "x", "ie", "xp"], ["明", "ming", "m", "ing", "mk"], ["问", "wen", "w", "en", "wf"],
  ["都", "dou", "d", "ou", "dz"], ["点", "dian", "d", "ian", "dm"], ["开", "kai", "k", "ai", "kd"],
  ["头", "tou", "t", "ou", "tz"], ["没", "mei", "m", "ei", "mw"], ["同", "tong", "t", "ong", "ts"],
  ["反", "fan", "f", "an", "fj"], ["本", "ben", "b", "en", "bf"], ["分", "fen", "f", "en", "ff"],
  ["见", "jian", "j", "ian", "jm"], ["主", "zhu", "zh", "u", "vu"], ["无", "wu", "w", "u", "wu"],
  ["相", "xiang", "x", "iang", "xl"], ["把", "ba", "b", "a", "ba"], ["定", "ding", "d", "ing", "dk"],
  ["结", "jie", "j", "ie", "jp"], ["意", "yi", "y", "i", "yi"], ["练", "lian", "l", "ian", "lm"],
  ["习", "xi", "x", "i", "xi"], ["双", "shuang", "sh", "uang", "ul"], ["拼", "pin", "p", "in", "pb"],
  ["输", "shu", "sh", "u", "uu"], ["入", "ru", "r", "u", "ru"], ["让", "rang", "r", "ang", "rh"],
  ["手", "shou", "sh", "ou", "uz"], ["指", "zhi", "zh", "i", "vi"], ["记", "ji", "j", "i", "ji"],
  ["住", "zhu", "zh", "u", "vu"], ["新", "xin", "x", "in", "xb"], ["节", "jie", "j", "ie", "jp"],
  ["奏", "zou", "z", "ou", "zz"]
].map(([character, pinyin, initial, final, code]) => ({ character, pinyin, initial, final, code }));

const PHRASES = ["双拼", "输入", "手指", "练习", "新的", "节奏", "我在", "让手", "记住"];
const PHRASE_ITEMS = PHRASES.map((phrase) => [...phrase].map((character) => ITEMS.find((item) => item.character === character)));
const CLOUD_PATH_LENGTH = 12;
const CLOUD_PATH_DURATION = 45;
const COURSE_PROGRESS_KEY = "shuangpin-course-progress";
const MISTAKE_BOOK_KEY = "shuangpin-mistake-book";
const GHOST_KEY = "shuangpin-ghost-times";
const GHOST_ITEMS = ITEMS.slice(0, 12);
const DETECTIVE_CASE = {
  clue: "线索：它表示相互正确，声母相同但韵母决定含义。",
  target: ITEMS.find((item) => item.character === "对") || ITEMS[0],
  candidates: ["的", "大", "到", "对"].map((character) => ITEMS.find((item) => item.character === character)).filter(Boolean)
};
const GAME_MODES = {
  classic: "鹤行云路",
  city: "A 字城守夜",
  station: "B 声韵调度站",
  forge: "C 声韵铸字坊",
  rhythm: "D 鹤弦二拍",
  ghost: "E 昨日纸鹤",
  detective: "F 声韵侦探社"
};

const COURSE_LESSONS = [
  { id: "initial", title: "声母基础", note: "b / p / m / f", field: "initial", values: ["b", "p", "m", "f"] },
  { id: "final", title: "韵母基础", note: "a / e / o", field: "final", values: ["a", "e", "o"] },
  { id: "zero", title: "零声母", note: "一 / 我 / 有 / 无", characters: ["一", "我", "有", "无"] },
  { id: "common", title: "常用组合", note: "zh / ch / sh / r", field: "initial", values: ["zh", "ch", "sh", "r"] }
];

function loadStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local-only progress is best effort when storage is unavailable.
  }
}

const KEY_ROWS = [
  [["q", "iu"], ["w", "ei"], ["e", "e"], ["r", "uan"], ["t", "ue"], ["y", "un"], ["u", "sh / u"], ["i", "ch / i"], ["o", "uo / o"], ["p", "ie"]],
  [["a", "a"], ["s", "iong / ong"], ["d", "ai"], ["f", "en"], ["g", "eng"], ["h", "ang"], ["j", "an"], ["k", "ing / uai"], ["l", "iang / uang"], [";", ""]],
  [["z", "ou"], ["x", "ia / ua"], ["c", "ao"], ["v", "zh / ui"], ["b", "in"], ["n", "iao"], ["m", "ian"]]
];

const state = {
  form: "single",
  mode: "ordered",
  index: 0,
  question: ITEMS[0],
  articleCatalogIndex: 0,
  articleIndex: 0,
  articleFinished: false,
  gameRunning: false,
  gameRemaining: CLOUD_PATH_DURATION,
  gamePosition: 0,
  gameStreak: 0,
  gameLastInput: "",
  gameTimer: null,
  gameMode: "classic",
  gameCenterRunning: false,
  gameCenterPaused: false,
  gameCenterState: null,
  gameCenterFirstKey: "",
  ghostStartAt: null,
  ghostTimes: loadStored(GHOST_KEY, null),
  courseLessonId: COURSE_LESSONS[0].id,
  courseIndex: 0,
  courseRunning: false,
  courseCompleted: loadStored(COURSE_PROGRESS_KEY, []),
  phraseIndex: 0,
  phraseCharacterIndex: 0,
  phraseRunning: false,
  phraseFinished: false,
  mistakes: loadStored(MISTAKE_BOOK_KEY, []),
  practiceSource: "normal",
  completed: 0,
  attempts: 0,
  correct: 0,
  streak: 0,
  startedAt: null
};

const $ = (selector) => document.querySelector(selector);
const character = $("#character");
const pinyin = $("#pinyin");
const targetCode = $("#target-code");
const input = $("#code-input");
const feedback = $("#feedback");
const practiceTitle = $("#practice-title");
const modeLabel = $("#mode-label");
const questionCount = $("#question-count");
const modeButtons = [...document.querySelectorAll(".mode-button")];
const formButtons = [...document.querySelectorAll(".form-button")];
const singleModes = $("#single-modes");
const courseProgress = $("#course-progress");
const courseLessons = $("#course-lessons");
const courseAction = $("#course-action");
const phraseProgress = $("#phrase-progress");
const phraseProgressText = $("#phrase-progress-text");
const phraseText = $("#phrase-text");
const phraseAction = $("#phrase-action");
const articleProgress = $("#article-progress");
const articleProgressText = $("#article-progress-text");
const articleProgressBar = $("#article-progress-bar");
const articleText = $("#article-text");
const articleSelect = $("#article-select");
const articleAttribution = $("#article-attribution");
const articleActions = $("#article-actions");
const articleAction = $("#article-action");
const articleNext = $("#article-next");
const gameStatus = $("#game-status");
const cloudPath = $("#cloud-path");
const wingInput = $("#wing-input");
const initialWing = $("#initial-wing");
const finalWing = $("#final-wing");
const initialKey = $("#initial-key");
const finalKey = $("#final-key");
const gamePosition = $("#game-position");
const gameTime = $("#game-time");
const gameStreak = $("#game-streak");
const gameAction = $("#game-action");
const gameCenter = $("#game-center");
const gameCenterBoard = $("#game-center-board");
const gameCenterAction = $("#game-center-action");
const gameCenterPause = $("#game-center-pause");
const gameModeButtons = [...document.querySelectorAll("[data-game-mode]")];
const mistakeList = $("#mistake-list");
const mistakeEmpty = $("#mistake-empty");
const retryMistakes = $("#retry-mistakes");
const clearMistakes = $("#clear-mistakes");

articleSelect.innerHTML = ARTICLE_CATALOG.map((article, index) => `<option value="${index}">《${article.title}》—${article.author}</option>`).join("");

function currentArticle() {
  return ARTICLE_CATALOG[state.articleCatalogIndex];
}

function currentArticleItems() {
  return currentArticle().items;
}

function currentItems() {
  if (state.mode === "initial") return ITEMS.filter((item) => item.initial === state.question.initial);
  if (state.mode === "final") return ITEMS.filter((item) => item.final === state.question.final);
  return ITEMS;
}

function pickQuestion({ resetIndex = false } = {}) {
  const list = currentItems();
  if (state.mode === "random") {
    state.question = list[Math.floor(Math.random() * list.length)];
  } else {
    if (resetIndex) state.index = 0;
    state.question = list[state.index % list.length] || ITEMS[0];
  }
  renderQuestion();
}

function currentCourseLesson() {
  return COURSE_LESSONS.find((lesson) => lesson.id === state.courseLessonId) || COURSE_LESSONS[0];
}

function courseItems(lesson = currentCourseLesson()) {
  if (lesson.characters) return ITEMS.filter((item) => lesson.characters.includes(item.character));
  return ITEMS.filter((item) => lesson.values.includes(item[lesson.field]));
}

function renderCourse() {
  const lessonIds = COURSE_LESSONS.map((lesson) => lesson.id);
  courseLessons.innerHTML = COURSE_LESSONS.map((lesson) => {
    const done = state.courseCompleted.includes(lesson.id);
    const unlocked = courseLessonUnlocked(state.courseCompleted, lessonIds, lesson.id);
    const current = lesson.id === state.courseLessonId;
    const status = done ? "已完成" : unlocked ? "可开始" : "待解锁";
    return `<button class="course-lesson${done ? " is-done" : ""}${current ? " is-current" : ""}" type="button" data-lesson="${lesson.id}"${unlocked ? "" : " disabled"}>
      <strong>${lesson.title}</strong><span>${lesson.note}</span><small>${status}</small>
    </button>`;
  }).join("");
  courseLessons.querySelectorAll(".course-lesson:not(:disabled)").forEach((button) => {
    button.addEventListener("click", () => selectCourseLesson(button.dataset.lesson));
  });
  const selected = currentCourseLesson();
  courseAction.hidden = false;
  courseAction.disabled = state.courseRunning;
  courseAction.textContent = state.courseRunning ? "课程进行中" : state.courseCompleted.includes(selected.id) ? "再练本组" : "开始本组";
}

function selectCourseLesson(lessonId) {
  if (!courseLessonUnlocked(state.courseCompleted, COURSE_LESSONS.map((lesson) => lesson.id), lessonId)) return;
  state.courseLessonId = lessonId;
  state.courseIndex = 0;
  state.courseRunning = false;
  state.question = courseItems()[0] || ITEMS[0];
  input.disabled = true;
  renderCourse();
  renderQuestion();
  setFeedback(`已选择${currentCourseLesson().title}，点击开始本组。`, "");
}

function startCourseLesson() {
  state.courseRunning = true;
  state.courseIndex = 0;
  state.question = courseItems()[0] || ITEMS[0];
  input.disabled = false;
  renderCourse();
  renderQuestion();
  setFeedback(`${currentCourseLesson().title}开始，输入当前练习题的编码。`, "");
  input.focus();
}

function currentPhraseItems() {
  return PHRASE_ITEMS[state.phraseIndex] || PHRASE_ITEMS[0];
}

function renderPhrase() {
  const items = currentPhraseItems();
  phraseProgressText.textContent = `${state.phraseIndex + 1} / ${PHRASE_ITEMS.length} 词组`;
  phraseText.innerHTML = items.map((item, index) => `<span class="${index < state.phraseCharacterIndex ? "done" : index === state.phraseCharacterIndex && !state.phraseFinished ? "current" : ""}">${item.character}</span>`).join("");
  phraseAction.hidden = false;
  phraseAction.disabled = state.phraseRunning;
  phraseAction.textContent = state.phraseRunning ? "词组进行中" : state.phraseFinished ? "再练词组" : "开始词组";
}

function startPhrase() {
  state.phraseIndex = 0;
  state.phraseCharacterIndex = 0;
  state.phraseRunning = true;
  state.phraseFinished = false;
  state.question = currentPhraseItems()[0];
  input.disabled = false;
  renderPhrase();
  renderQuestion();
  setFeedback("词组开始，按顺序输入两个汉字的编码。", "");
  input.focus();
}

function renderArticle() {
  const article = currentArticle();
  const completed = Math.min(state.articleIndex, article.items.length);
  articleSelect.value = String(state.articleCatalogIndex);
  articleAttribution.textContent = `《${article.title}》—${article.author}`;
  articleProgressText.textContent = `${completed} / ${article.items.length}`;
  articleProgressBar.style.width = `${(completed / article.items.length) * 100}%`;
  articleText.innerHTML = article.tokens.map((token) => {
    const status = token.practiceIndex === null ? "" : token.practiceIndex < completed ? "done" : token.practiceIndex === state.articleIndex && !state.articleFinished ? "current" : "";
    return `<span class="${status}">${token.character}</span>`;
  }).join("");
}

function updateGameStatus() {
  gameTime.textContent = state.gameRemaining;
  gamePosition.textContent = state.gamePosition;
  gameStreak.textContent = state.gameStreak;
  cloudPath.innerHTML = Array.from({ length: CLOUD_PATH_LENGTH }, (_, index) => {
    const occupied = index < state.gamePosition;
    const current = index === state.gamePosition;
    return `<span class="cloud-cell${occupied ? " passed" : ""}${current ? " current" : ""}">${current ? "纸鹤" : index + 1}</span>`;
  }).join("");
}

function updateWingSlots() {
  const value = state.form === "game" ? (input.value || state.gameLastInput) : "";
  const first = value[0] || "";
  const second = value[1] || "";
  initialKey.textContent = first || "—";
  finalKey.textContent = second || "—";
  initialWing.classList.toggle("filled", Boolean(first));
  finalWing.classList.toggle("filled", Boolean(second));
}

function centerItem() {
  if (state.gameMode === "ghost") return GHOST_ITEMS[Math.min(state.gameCenterState?.index || 0, GHOST_ITEMS.length - 1)] || ITEMS[0];
  if (state.gameMode === "detective") return DETECTIVE_CASE.target;
  return state.question || ITEMS[0];
}

function centerStatus(stateValue) {
  return stateValue?.status === "won" || stateValue?.status === "ghost-created" ? "已完成" : stateValue?.status === "lost" ? "失败" : state.gameCenterPaused ? "已暂停" : state.gameCenterRunning ? "进行中" : "准备开始";
}

function renderGameCenter() {
  if (!gameCenter) return;
  gameModeButtons.forEach((button) => {
    const active = button.dataset.gameMode === state.gameMode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const modeState = state.gameCenterState;
  gameCenterPause.hidden = !["rhythm", "ghost"].includes(state.gameMode) || !state.gameCenterRunning || ["won", "lost", "ghost-created"].includes(modeState?.status);
  gameCenterPause.textContent = state.gameCenterPaused ? "继续" : "暂停";
  gameCenterAction.hidden = state.gameMode === "classic";
  gameCenterAction.textContent = ["won", "lost", "ghost-created"].includes(modeState?.status) ? "再玩一次" : !state.gameCenterRunning ? "开始本模式" : "重新开始";
  if (state.gameMode === "classic") {
    gameCenterBoard.innerHTML = `<p class="game-center-note"><strong>经典鹤行云路</strong>：下方云路保留原有 45 秒、12 格、顺风和纸鹤反馈。</p>`;
    return;
  }
  const status = centerStatus(modeState);
  let board = `<div class="game-center-status"><strong>${GAME_MODES[state.gameMode]}</strong><span>${status}</span></div>`;
  if (state.gameMode === "city") {
    const city = modeState || createCityState();
    board += `<p>城防 ${city.defense} 点 · 普通敌人 ${city.defeated} / 12${city.boss ? " · 双字 Boss" : ""}</p><div class="city-lanes">${city.lanes.map((distance, index) => `<button class="city-lane${city.selectedLane === index ? " is-selected" : ""}" data-city-lane="${index}" type="button"><strong>第 ${index + 1} 路</strong><span>${"● ".repeat(Math.max(0, distance)) || "城门"}</span><small>${city.selectedLane === index && state.gameCenterFirstKey ? `首键预览：${state.gameCenterFirstKey}` : "点击选路"}</small></button>`).join("")}</div><p class="game-center-feedback">${city.feedback || "首键预览声母目标，次键完成击破；Backspace 可撤销。"}</p>`;
  } else if (state.gameMode === "station") {
    const station = modeState || createStationState();
    board += `<p>已送达 ${station.sent} / 12 · 返修拥堵 ${station.congestion} / ${station.capacity}</p><div class="station-cars">${station.cars.map((car, index) => `<button class="station-car${station.selected === index ? " is-selected" : ""}" data-station-column="${index}" type="button"><strong>第 ${index + 1} 列</strong><span>${car.status === "repair" ? "返修中" : car.lock ? `已锁车 · ${car.lock}` : "待发车"}</span><small>${car.status === "repair" ? "输入正确编码修复" : "点击选择列车"}</small></button>`).join("")}</div><p class="game-center-feedback">${station.feedback || "首键锁车，次键送到韵母站。"}</p>`;
  } else if (state.gameMode === "forge") {
    const forge = modeState || createForgeState();
    board += `<p>目标阶 ${forge.target} · 墨渍 ${forge.ink} / 3 · ${forge.feedback || "完整编码生成方块，再用方向键合成。"}</p><div class="forge-board">${forge.board.map((cell) => `<span>${cell || "·"}</span>`).join("")}</div><div class="forge-controls" aria-label="棋盘方向"><button type="button" data-forge-direction="up">↑ 上</button><button type="button" data-forge-direction="left">← 左</button><button type="button" data-forge-direction="down">↓ 下</button><button type="button" data-forge-direction="right">→ 右</button></div><p class="game-center-feedback">${forge.feedback || ""}</p>`;
  } else if (state.gameMode === "rhythm") {
    const rhythm = modeState || createRhythmState();
    board += `<p>小节 ${rhythm.section} / ${rhythm.total} · 当前拍 ${rhythm.beat === 0 ? "声母" : "韵母"} · 首键命中 ${rhythm.firstHits} · 次键命中 ${rhythm.secondHits}</p><div class="rhythm-beat" aria-label="视觉节拍"><span class="${rhythm.beat === 0 ? "is-current" : ""}">1 声母</span><span class="${rhythm.beat === 1 ? "is-current" : ""}">2 韵母</span></div><div class="game-options"><button type="button" data-rhythm-option="slow">${rhythm.slow ? "慢速已开" : "开启慢速"}</button><button type="button" data-rhythm-option="muted">${rhythm.muted ? "静音中" : "开启提示音"}</button></div><p class="game-center-feedback">${rhythm.feedback || "宽判定窗；静音也可通过视觉节拍完成。"}</p>`;
  } else if (state.gameMode === "ghost") {
    const ghost = modeState || createGhostState(12, state.ghostTimes);
    const deltas = ghost.deltas.length ? ` · 本局逐项差值：${ghost.deltas.map((delta) => `${delta > 0 ? "+" : ""}${delta}ms`).join(" ")}` : "";
    board += `<p>音节 ${Math.min(ghost.index, ghost.total)} / ${ghost.total} · ${ghost.ghostTimes ? "已有昨日幽灵" : "首局将建立幽灵"}</p><div class="ghost-track"><span style="width:${(Math.min(ghost.index, ghost.total) / ghost.total) * 100}%"></span></div><p class="game-center-feedback">${ghost.feedback || "逐个完成固定音节，记录自己的节奏。"}${deltas}</p>`;
  } else if (state.gameMode === "detective") {
    const detective = modeState || createDetectiveState(DETECTIVE_CASE.candidates, DETECTIVE_CASE.target.code, DETECTIVE_CASE.clue);
    board += `<p class="detective-clue">${detective.clue}</p><p>剩余步骤 ${detective.remaining} · 候选 ${detective.candidates.length}</p><div class="detective-candidates">${detective.candidates.map((candidate) => `<button type="button" data-detective-code="${candidate.code}"><strong>${candidate.character}</strong><code>${candidate.code}</code></button>`).join("")}</div><p class="game-center-feedback">${detective.feedback || "输入完整编码排除或确认候选。"}</p><p class="detective-explanation">${detective.explanation || "结案后会说明混淆键。"}</p>`;
  }
  gameCenterBoard.innerHTML = board;
  gameCenterBoard.querySelectorAll("[data-city-lane]").forEach((button) => button.addEventListener("click", () => {
    state.gameCenterState = { ...state.gameCenterState, selectedLane: Number(button.dataset.cityLane) };
    renderGameCenter();
  }));
  gameCenterBoard.querySelectorAll("[data-station-column]").forEach((button) => button.addEventListener("click", () => {
    state.gameCenterState = { ...state.gameCenterState, selected: Number(button.dataset.stationColumn) };
    renderGameCenter();
  }));
  gameCenterBoard.querySelectorAll("[data-forge-direction]").forEach((button) => button.addEventListener("click", () => {
    state.gameCenterState = forgeSlide(state.gameCenterState, button.dataset.forgeDirection);
    renderGameCenter();
    finishCenterIfNeeded();
  }));
  gameCenterBoard.querySelectorAll("[data-rhythm-option]").forEach((button) => button.addEventListener("click", () => {
    const option = button.dataset.rhythmOption;
    state.gameCenterState = rhythmOptions(state.gameCenterState, option, !state.gameCenterState[option]);
    renderGameCenter();
  }));
}

function renderQuestion() {
  character.textContent = state.question.character;
  pinyin.textContent = state.question.pinyin;
  targetCode.textContent = $("#hint-toggle").checked ? state.question.code : "";
  if (state.form === "phrase") {
    modeLabel.textContent = "词组练习";
    questionCount.textContent = `${state.phraseCharacterIndex + 1} / 2 字`;
    renderPhrase();
  } else if (state.form === "course") {
    modeLabel.textContent = currentCourseLesson().title;
    questionCount.textContent = `${state.courseIndex + 1} / ${courseItems().length} 题`;
    renderCourse();
  } else if (state.form === "article") {
    modeLabel.textContent = "文章练习";
    questionCount.textContent = `第 ${Math.min(state.articleIndex + 1, currentArticleItems().length)} / ${currentArticleItems().length} 字`;
    renderArticle();
  } else if (state.form === "game") {
    modeLabel.textContent = GAME_MODES[state.gameMode];
    questionCount.textContent = state.gameMode === "classic" ? (state.gameRunning ? "随机题目" : "准备开始") : centerStatus(state.gameCenterState);
    if (state.gameMode === "classic") updateGameStatus();
    else renderGameCenter();
  } else {
    modeLabel.textContent = state.practiceSource === "mistakes" ? "弱项再练" : { ordered: "顺序模式", random: "随机模式", initial: "声母模式", final: "韵母模式" }[state.mode];
    questionCount.textContent = `第 ${state.mode === "random" ? "?" : (state.index % currentItems().length) + 1} 题`;
  }
  renderKeyboard();
}

function renderKeyboard() {
  const keyboard = $("#keyboard");
  const targetKeys = new Set(state.question.code.split(""));
  keyboard.innerHTML = KEY_ROWS.map((row) => `<div class="keyboard-row">${row.map(([key, hint]) => `<div class="key${targetKeys.has(key) ? " target" : ""}" data-key="${key}"><span class="key-label">${key}</span><span class="key-hint">${hint}</span></div>`).join("")}</div>`).join("");
}

function activeMistakes() {
  return state.mistakes.filter((mistake) => mistake.errors > 0);
}

function weakestMistake() {
  return [...activeMistakes()].sort((left, right) => mistakeWeight(right) - mistakeWeight(left))[0] || null;
}

function formatMistakeTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("zh-CN");
}

function renderMistakeBook() {
  const entries = [...activeMistakes()].sort((left, right) => mistakeWeight(right) - mistakeWeight(left));
  mistakeEmpty.hidden = entries.length > 0;
  retryMistakes.disabled = entries.length === 0;
  clearMistakes.disabled = entries.length === 0;
  mistakeList.innerHTML = entries.map((mistake) => `<li class="mistake-entry">
    <div><strong>${mistake.character}</strong><code>${mistake.code}</code></div>
    <span>错误 ${mistake.errors} 次 · 尝试 ${mistake.attempts} 次</span>
    <small>最近错误：${formatMistakeTime(mistake.lastError)}</small>
  </li>`).join("");
  $("#weakest").textContent = entries[0]?.character || "—";
}

function recordAttempt(item, correct) {
  const key = `${item.character}:${item.code}`;
  const existing = state.mistakes.find((mistake) => mistake.key === key);
  if (!existing && correct) return;
  const next = existing ? { ...existing } : { key, character: item.character, code: item.code, errors: 0, attempts: 0, lastError: "" };
  next.attempts += 1;
  if (!correct) {
    next.errors += 1;
    next.lastError = new Date().toISOString();
  }
  state.mistakes = existing ? state.mistakes.map((mistake) => mistake.key === key ? next : mistake) : [...state.mistakes, next];
  saveStored(MISTAKE_BOOK_KEY, state.mistakes);
  renderMistakeBook();
}

function startMistakePractice() {
  const selected = chooseWeightedMistake(activeMistakes(), Math.random());
  if (!selected) {
    setFeedback("错项本还是空的，先完成一次错误输入。", "");
    return;
  }
  setForm("single");
  state.practiceSource = "mistakes";
  state.question = ITEMS.find((item) => item.character === selected.character && item.code === selected.code) || ITEMS[0];
  renderQuestion();
  setFeedback(`弱项再练：优先练习${selected.character}（${selected.code}）。`, "");
  input.focus();
}

function clearMistakeBook() {
  state.mistakes = [];
  saveStored(MISTAKE_BOOK_KEY, state.mistakes);
  renderMistakeBook();
  updateStats();
  setFeedback("错项本已清空。", "success");
}

function updateStats() {
  const summary = summarizeResults({ completed: state.completed, attempts: state.attempts, correct: state.correct });
  $("#completed").textContent = summary.completed;
  $("#attempts").textContent = summary.attempts;
  $("#accuracy").textContent = summary.accuracy === null ? "—" : `${summary.accuracy}%`;
  $("#errors").textContent = summary.errors;
  $("#weakest").textContent = weakestMistake()?.character || "—";
  $("#streak").textContent = state.streak;
  const minutes = state.startedAt ? Math.max((Date.now() - state.startedAt) / 60000, 1 / 60) : 0;
  $("#speed").textContent = state.completed && minutes ? Math.round(state.completed / minutes) : 0;
}

function setFeedback(message, type = "") {
  feedback.textContent = message;
  feedback.className = `feedback${type ? ` is-${type}` : ""}`;
}

function clearGameTimer() {
  if (state.gameTimer) window.clearInterval(state.gameTimer);
  state.gameTimer = null;
}

function newCenterState(mode = state.gameMode) {
  if (mode === "city") return createCityState();
  if (mode === "station") return createStationState();
  if (mode === "forge") return createForgeState();
  if (mode === "rhythm") return createRhythmState();
  if (mode === "ghost") return createGhostState(GHOST_ITEMS.length, state.ghostTimes);
  if (mode === "detective") return createDetectiveState(DETECTIVE_CASE.candidates, DETECTIVE_CASE.target.code, DETECTIVE_CASE.clue);
  return null;
}

function finishCenterIfNeeded() {
  const modeState = state.gameCenterState;
  if (!modeState || !["won", "lost", "ghost-created"].includes(modeState.status)) return false;
  state.gameCenterRunning = false;
  state.gameCenterPaused = false;
  input.disabled = true;
  if (state.gameMode === "ghost" && modeState.ghostTimes) {
    state.ghostTimes = modeState.ghostTimes;
    saveStored(GHOST_KEY, state.ghostTimes);
  }
  const message = modeState.feedback || (modeState.status === "won" ? `${GAME_MODES[state.gameMode]}完成！` : `${GAME_MODES[state.gameMode]}失败，可以重新开始。`);
  setFeedback(message, modeState.status === "lost" ? "error" : "success");
  renderGameCenter();
  updateStats();
  return true;
}

function startGameCenter() {
  if (state.gameMode === "classic") {
    startGame();
    return;
  }
  clearGameTimer();
  state.gameCenterState = newCenterState();
  state.gameCenterRunning = true;
  state.gameCenterPaused = false;
  state.gameCenterFirstKey = "";
  state.question = centerItem();
  state.startedAt = Date.now();
  state.ghostStartAt = Date.now();
  input.disabled = false;
  input.value = "";
  renderGameCenter();
  renderQuestion();
  setFeedback(`${GAME_MODES[state.gameMode]}开始，${state.gameMode === "ghost" && state.ghostTimes ? "这次挑战昨日幽灵。" : "先输入声母键。"}`, "");
  input.focus();
}

function selectGameMode(mode) {
  clearGameTimer();
  state.gameRunning = false;
  state.gameMode = mode;
  state.gameCenterRunning = false;
  state.gameCenterPaused = false;
  state.gameCenterFirstKey = "";
  state.gameCenterState = newCenterState(mode);
  state.question = mode === "detective" ? DETECTIVE_CASE.target : mode === "ghost" ? GHOST_ITEMS[0] : ITEMS[0];
  gameStatus.hidden = mode !== "classic";
  cloudPath.hidden = mode !== "classic";
  wingInput.hidden = mode !== "classic";
  gameAction.hidden = mode !== "classic";
  gameCenter.hidden = false;
  input.value = "";
  input.disabled = true;
  renderQuestion();
  setFeedback(`${GAME_MODES[mode]}已准备，点击开始本模式。`, "");
}

function completeCenterAttempt(correct) {
  if (correct) {
    state.correct += 1;
    state.completed += 1;
    state.streak += 1;
  } else state.streak = 0;
}

function handleGameCenterInput() {
  if (!state.gameCenterRunning || state.gameCenterPaused) return;
  input.value = input.value.toLowerCase().replace(/[^a-z;]/g, "").slice(0, 2);
  state.gameCenterFirstKey = input.value[0] || "";
  if (input.value.length === 1) {
    if (state.gameMode === "city") state.gameCenterState = cityPreview(state.gameCenterState, input.value, state.gameCenterState.selectedLane || 0);
    if (state.gameMode === "station") state.gameCenterState = stationLock(state.gameCenterState, state.gameCenterState.selected || 0, input.value);
    if (state.gameMode === "rhythm") state.gameCenterState = rhythmBeat(state.gameCenterState, input.value, state.question.code);
    renderGameCenter();
    return;
  }
  if (input.value.length < 2) return;
  const answer = input.value;
  const expected = state.question.code;
  const correct = judgeAnswer(answer, expected).correct;
  state.startedAt ||= Date.now();
  state.attempts += 1;
  recordAttempt(state.question, correct);
  completeCenterAttempt(correct);
  if (state.gameMode === "city") state.gameCenterState = cityResolve(state.gameCenterState, correct, state.gameCenterState.selectedLane || 0);
  else if (state.gameMode === "station") state.gameCenterState = stationResolve(state.gameCenterState, state.gameCenterState.selected || 0, correct);
  else if (state.gameMode === "forge") state.gameCenterState = forgeAnswer(state.gameCenterState, correct);
  else if (state.gameMode === "rhythm") state.gameCenterState = rhythmBeat(state.gameCenterState, answer[1], expected);
  else if (state.gameMode === "ghost") state.gameCenterState = ghostRecord(state.gameCenterState, Date.now() - (state.ghostStartAt || Date.now()), correct);
  else if (state.gameMode === "detective") state.gameCenterState = detectiveResolve(state.gameCenterState, answer);
  input.value = "";
  state.gameCenterFirstKey = "";
  if (state.gameMode === "ghost" && state.gameCenterState.index < GHOST_ITEMS.length) state.question = GHOST_ITEMS[state.gameCenterState.index];
  else if (state.gameMode === "rhythm" && !correct) state.question = state.question;
  else if (!["detective"].includes(state.gameMode)) state.question = ITEMS[Math.floor(Math.random() * ITEMS.length)];
  finishCenterIfNeeded();
  if (state.gameCenterRunning) {
    renderQuestion();
    setFeedback(state.gameCenterState.feedback || (correct ? "正确，局面继续。" : "错误，局面已改变。"), correct ? "success" : "error");
    input.focus();
  }
  updateStats();
}

function nextSingleQuestion() {
  if (state.practiceSource === "mistakes") {
    const selected = chooseWeightedMistake(activeMistakes(), Math.random());
    state.question = ITEMS.find((item) => item.character === selected?.character && item.code === selected?.code) || ITEMS[0];
    renderQuestion();
    return;
  }
  if (state.mode !== "random") state.index = nextOrderedIndex(state.index, currentItems().length);
  pickQuestion();
}

function finishArticle() {
  state.articleIndex = currentArticleItems().length;
  state.articleFinished = true;
  input.disabled = true;
  articleActions.hidden = false;
  renderQuestion();
  setFeedback("文章完成！可以重新练习或继续下一篇。", "success");
  updateStats();
}

function startArticle(articleCatalogIndex, feedbackText) {
  const session = startArticleSession(articleCatalogIndex, ARTICLE_CATALOG.length);
  state.articleCatalogIndex = session.articleIndex;
  state.articleIndex = session.practiceIndex;
  state.articleFinished = session.finished;
  state.question = currentArticleItems()[0];
  input.disabled = false;
  input.value = "";
  articleActions.hidden = true;
  renderQuestion();
  setFeedback(feedbackText, "");
  input.focus();
}

function restartArticle() {
  startArticle(state.articleCatalogIndex, "文章已重新开始，输入当前汉字的双拼编码。");
}

function startNextArticle() {
  const session = nextArticleSession(state.articleCatalogIndex, ARTICLE_CATALOG.length);
  startArticle(session.articleIndex, "已进入下一篇，输入当前汉字的双拼编码。");
}

function startGame() {
  clearGameTimer();
  state.form = "game";
  state.gameMode = "classic";
  state.gameCenterRunning = false;
  state.gameCenterPaused = false;
  state.gameRunning = true;
  state.gameRemaining = CLOUD_PATH_DURATION;
  state.gamePosition = 0;
  state.gameStreak = 0;
  state.gameLastInput = "";
  state.question = ITEMS[Math.floor(Math.random() * ITEMS.length)];
  state.startedAt = Date.now();
  gameAction.disabled = true;
  gameAction.textContent = "云路进行中";
  input.disabled = false;
  input.value = "";
  updateWingSlots();
  renderQuestion();
  setFeedback("鹤行云路开始，纸鹤从第 0 格出发。", "");
  input.focus();
  state.gameTimer = window.setInterval(() => {
    state.gameRemaining -= 1;
    updateGameStatus();
    if (cloudPathStatus(state.gamePosition, state.gameRemaining, CLOUD_PATH_LENGTH) === "lost") finishGame("lost");
  }, 1000);
}

function finishGame(outcome) {
  clearGameTimer();
  state.gameRunning = false;
  if (outcome === "lost") state.gameRemaining = 0;
  input.disabled = true;
  gameAction.disabled = false;
  gameAction.textContent = "再飞一次";
  updateWingSlots();
  updateGameStatus();
  setFeedback(outcome === "won" ? "抵达第 12 格，胜利！" : "45 秒结束，纸鹤未抵达第 12 格，失败。", outcome === "won" ? "success" : "error");
  updateStats();
}

function handleCorrectAnswer() {
  state.correct += 1;
  state.completed += 1;
  state.streak += 1;
  if (state.form === "phrase") {
    const position = nextPhrasePosition(state.phraseIndex, state.phraseCharacterIndex, currentPhraseItems().length, PHRASE_ITEMS.length);
    state.phraseIndex = position.phraseIndex;
    state.phraseCharacterIndex = position.characterIndex;
    input.value = "";
    if (position.allComplete) {
      state.phraseRunning = false;
      state.phraseFinished = true;
      input.disabled = true;
      state.question = currentPhraseItems()[0];
      renderQuestion();
      setFeedback("词组练习完成！可以再练一遍。", "success");
    } else {
      state.question = currentPhraseItems()[state.phraseCharacterIndex];
      renderQuestion();
      setFeedback(position.phraseComplete ? "词组完成，进入下一词组。" : "正确，继续下一个字。", "success");
      input.focus();
    }
    updateStats();
  } else if (state.form === "course") {
    const items = courseItems();
    state.courseIndex += 1;
    input.value = "";
    if (state.courseIndex >= items.length) {
      const result = completeCourseLesson(state.courseCompleted, state.courseLessonId, COURSE_LESSONS.map((lesson) => lesson.id));
      state.courseCompleted = result.completed;
      saveStored(COURSE_PROGRESS_KEY, state.courseCompleted);
      state.courseRunning = false;
      state.courseIndex = 0;
      state.question = items[0] || ITEMS[0];
      input.disabled = true;
      renderCourse();
      renderQuestion();
      setFeedback(`${currentCourseLesson().title}完成！下一组已解锁。`, "success");
    } else {
      state.question = items[state.courseIndex];
      renderQuestion();
      setFeedback("正确，继续下一题。", "success");
      input.focus();
    }
    updateStats();
  } else if (state.form === "article") {
    state.articleIndex += 1;
    if (state.articleIndex >= currentArticleItems().length) finishArticle();
    else {
      state.question = currentArticleItems()[state.articleIndex];
      input.value = "";
      renderQuestion();
      setFeedback("正确，继续下一字。", "success");
      input.focus();
      updateStats();
    }
  } else if (state.form === "game") {
    const move = moveCloudPath(state.gamePosition, state.gameStreak, true, CLOUD_PATH_LENGTH);
    state.gamePosition = move.position;
    state.gameStreak = move.streak;
    state.question = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    input.value = "";
    updateWingSlots();
    renderQuestion();
    if (cloudPathStatus(state.gamePosition, state.gameRemaining, CLOUD_PATH_LENGTH) === "won") finishGame("won");
    else setFeedback(move.tailwind ? "顺风！额外前进 1 格。" : `前进 1 格，纸鹤到达第 ${state.gamePosition} 格。`, "success");
    input.focus();
    updateStats();
  } else {
    const formAtAnswer = state.form;
    setFeedback("正确！下一题准备好。", "success");
    updateStats();
    window.setTimeout(() => {
      if (state.form !== formAtAnswer) return;
      input.value = "";
      nextSingleQuestion();
      setFeedback("继续保持这个节奏。", "success");
      input.focus();
    }, 330);
  }
}

function handleWrongAnswer(answer) {
  state.streak = 0;
  if (state.form === "game") {
    const move = moveCloudPath(state.gamePosition, state.gameStreak, false, CLOUD_PATH_LENGTH);
    state.gamePosition = move.position;
    state.gameStreak = move.streak;
    updateGameStatus();
    updateWingSlots();
    setFeedback(`后退 1 格，纸鹤在第 ${state.gamePosition} 格，请重试。`, "error");
  } else {
    setFeedback(`再试一次：${answer} 不是正确编码。`, "error");
  }
  input.value = "";
  updateWingSlots();
  updateStats();
}

function handleInput() {
  if (state.form === "game" && state.gameMode !== "classic") {
    handleGameCenterInput();
    return;
  }
  if ((state.form === "game" && !state.gameRunning) || (state.form === "course" && !state.courseRunning) || (state.form === "phrase" && !state.phraseRunning)) return;
  input.value = input.value.toLowerCase().replace(/[^a-z;]/g, "").slice(0, 2);
  if (input.value.length < 2) return;
  const answer = input.value;
  state.startedAt ||= Date.now();
  state.attempts += 1;
  state.gameLastInput = answer;
  const correct = judgeAnswer(answer, state.question.code).correct;
  recordAttempt(state.question, correct);
  if (correct) handleCorrectAnswer();
  else handleWrongAnswer(answer);
}

function setMode(mode) {
  state.practiceSource = "normal";
  state.mode = mode;
  state.index = 0;
  modeButtons.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  pickQuestion({ resetIndex: true });
  input.value = "";
  setFeedback("模式已切换，输入当前汉字的双拼编码。", "");
  input.focus();
}

function setForm(form) {
  clearGameTimer();
  state.form = form;
  state.practiceSource = "normal";
  state.gameRunning = false;
  state.courseRunning = false;
  state.phraseRunning = false;
  state.phraseFinished = false;
  state.gameLastInput = "";
  formButtons.forEach((button) => {
    const active = button.dataset.form === form;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  practiceTitle.textContent = { single: "单字练习", course: "编码课程", phrase: "词组练习", article: "文章练习", game: "游戏中心" }[form];
  singleModes.hidden = form !== "single";
  courseProgress.hidden = form !== "course";
  phraseProgress.hidden = form !== "phrase";
  articleProgress.hidden = form !== "article";
  gameStatus.hidden = form !== "game" || state.gameMode !== "classic";
  cloudPath.hidden = form !== "game" || state.gameMode !== "classic";
  wingInput.hidden = form !== "game" || state.gameMode !== "classic";
  gameCenter.hidden = form !== "game";
  articleActions.hidden = true;
  courseAction.hidden = form !== "course";
  phraseAction.hidden = form !== "phrase";
  gameAction.hidden = form !== "game" || state.gameMode !== "classic";
  gameAction.disabled = false;
  gameAction.textContent = "开始鹤行云路";
  input.disabled = form === "course" || form === "phrase" || (form === "game" && (state.gameMode === "classic" ? !state.gameRunning : !state.gameCenterRunning));
  input.value = "";
  updateWingSlots();
  if (form === "single") {
    pickQuestion({ resetIndex: true });
    setFeedback("准备好了吗？输入上面的汉字编码。", "");
    input.focus();
  } else if (form === "course") {
    state.courseLessonId = COURSE_LESSONS.find((lesson) => !state.courseCompleted.includes(lesson.id))?.id || COURSE_LESSONS[0].id;
    state.courseIndex = 0;
    state.question = courseItems()[0] || ITEMS[0];
    renderCourse();
    renderQuestion();
    setFeedback("选择一个可开始的课程组，建立编码记忆。", "");
  } else if (form === "phrase") {
    state.phraseIndex = 0;
    state.phraseCharacterIndex = 0;
    state.question = currentPhraseItems()[0];
    renderPhrase();
    renderQuestion();
    setFeedback("选择开始，按顺序完成每个双字词。", "");
  } else if (form === "article") {
    startArticle(state.articleCatalogIndex, "文章已准备好，输入当前汉字的双拼编码。");
  } else if (form === "game") {
    state.gameRemaining = CLOUD_PATH_DURATION;
    state.gamePosition = 0;
    state.gameStreak = 0;
    state.gameCenterState ||= newCenterState(state.gameMode);
    state.question = state.gameMode === "classic" ? ITEMS[0] : state.gameMode === "ghost" ? GHOST_ITEMS[state.gameCenterState?.index || 0] : state.gameMode === "detective" ? DETECTIVE_CASE.target : ITEMS[0];
    renderQuestion();
    setFeedback(state.gameMode === "classic" ? "点击开始鹤行云路，纸鹤从第 0 格出发。" : `${GAME_MODES[state.gameMode]}已准备，点击开始本模式。`, "");
  }
}

formButtons.forEach((button) => button.addEventListener("click", () => setForm(button.dataset.form)));
modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
$("#hint-toggle").addEventListener("change", renderQuestion);
articleAction.addEventListener("click", restartArticle);
articleNext.addEventListener("click", startNextArticle);
articleSelect.addEventListener("change", () => startArticle(Number(articleSelect.value), "文章已切换并从头开始。"));
courseAction.addEventListener("click", startCourseLesson);
phraseAction.addEventListener("click", startPhrase);
gameAction.addEventListener("click", startGame);
gameCenterAction.addEventListener("click", startGameCenter);
gameCenterPause.addEventListener("click", () => {
  state.gameCenterPaused = !state.gameCenterPaused;
  input.disabled = state.gameCenterPaused;
  renderGameCenter();
  setFeedback(state.gameCenterPaused ? "本模式已暂停，状态保持不变。" : "继续当前局面。", "");
  if (!state.gameCenterPaused) input.focus();
});
gameModeButtons.forEach((button) => button.addEventListener("click", () => selectGameMode(button.dataset.gameMode)));
retryMistakes.addEventListener("click", startMistakePractice);
clearMistakes.addEventListener("click", clearMistakeBook);
input.addEventListener("input", () => {
  updateWingSlots();
  handleInput();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Backspace" && state.form === "game" && state.gameMode === "city" && state.gameCenterFirstKey) {
    state.gameCenterFirstKey = "";
    state.gameCenterState = { ...state.gameCenterState, preview: "" };
    renderGameCenter();
  }
  const key = event.key.toLowerCase();
  const element = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (element) {
    element.classList.add("active");
    window.setTimeout(() => element.classList.remove("active"), 150);
  }
});
window.setInterval(updateStats, 1000);
setForm("single");
renderMistakeBook();
updateStats();
