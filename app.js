import { chooseWeightedMistake, cloudPathStatus, completeCourseLesson, courseLessonUnlocked, judgeAnswer, mistakeWeight, moveCloudPath, nextOrderedIndex, nextPhrasePosition, summarizeResults } from "./practice-logic.mjs";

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

const ARTICLE_TEXT = "我在练习双拼输入让手指记住新的节奏";
const ARTICLE_ITEMS = [...ARTICLE_TEXT].map((character) => ITEMS.find((item) => item.character === character));
const PHRASES = ["双拼", "输入", "手指", "练习", "新的", "节奏", "我在", "让手", "记住"];
const PHRASE_ITEMS = PHRASES.map((phrase) => [...phrase].map((character) => ITEMS.find((item) => item.character === character)));
const CLOUD_PATH_LENGTH = 12;
const CLOUD_PATH_DURATION = 45;
const COURSE_PROGRESS_KEY = "shuangpin-course-progress";
const MISTAKE_BOOK_KEY = "shuangpin-mistake-book";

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
  articleIndex: 0,
  articleFinished: false,
  gameRunning: false,
  gameRemaining: CLOUD_PATH_DURATION,
  gamePosition: 0,
  gameStreak: 0,
  gameLastInput: "",
  gameTimer: null,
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
const articleAction = $("#article-action");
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
const mistakeList = $("#mistake-list");
const mistakeEmpty = $("#mistake-empty");
const retryMistakes = $("#retry-mistakes");
const clearMistakes = $("#clear-mistakes");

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
  const completed = Math.min(state.articleIndex, ARTICLE_ITEMS.length);
  articleProgressText.textContent = `${completed} / ${ARTICLE_ITEMS.length}`;
  articleProgressBar.style.width = `${(completed / ARTICLE_ITEMS.length) * 100}%`;
  articleText.innerHTML = ARTICLE_ITEMS.map((item, index) => {
    const status = index < completed ? "done" : index === state.articleIndex && !state.articleFinished ? "current" : "";
    return `<span class="${status}">${item.character}</span>`;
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
    questionCount.textContent = `第 ${Math.min(state.articleIndex + 1, ARTICLE_ITEMS.length)} / ${ARTICLE_ITEMS.length} 字`;
    renderArticle();
  } else if (state.form === "game") {
    modeLabel.textContent = "鹤行云路";
    questionCount.textContent = state.gameRunning ? "随机题目" : "准备开始";
    updateGameStatus();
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
  state.articleIndex = ARTICLE_ITEMS.length;
  state.articleFinished = true;
  input.disabled = true;
  articleAction.hidden = false;
  renderQuestion();
  setFeedback("文章完成！可以重新开始一遍。", "success");
  updateStats();
}

function restartArticle() {
  state.articleIndex = 0;
  state.articleFinished = false;
  state.question = ARTICLE_ITEMS[0];
  input.disabled = false;
  input.value = "";
  articleAction.hidden = true;
  renderQuestion();
  setFeedback("文章已重新开始，输入当前汉字的双拼编码。", "");
  input.focus();
}

function startGame() {
  clearGameTimer();
  state.form = "game";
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
    if (state.articleIndex >= ARTICLE_ITEMS.length) finishArticle();
    else {
      state.question = ARTICLE_ITEMS[state.articleIndex];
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
  practiceTitle.textContent = { single: "单字练习", course: "编码课程", phrase: "词组练习", article: "文章练习", game: "鹤行云路" }[form];
  singleModes.hidden = form !== "single";
  courseProgress.hidden = form !== "course";
  phraseProgress.hidden = form !== "phrase";
  articleProgress.hidden = form !== "article";
  gameStatus.hidden = form !== "game";
  cloudPath.hidden = form !== "game";
  wingInput.hidden = form !== "game";
  articleAction.hidden = true;
  courseAction.hidden = form !== "course";
  phraseAction.hidden = form !== "phrase";
  gameAction.hidden = form !== "game";
  gameAction.disabled = false;
  gameAction.textContent = "开始鹤行云路";
  input.disabled = form === "game" || form === "course" || form === "phrase";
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
    state.articleIndex = 0;
    state.articleFinished = false;
    state.question = ARTICLE_ITEMS[0];
    input.disabled = false;
    renderQuestion();
    setFeedback("文章已准备好，输入当前汉字的双拼编码。", "");
    input.focus();
  } else {
    state.gameRemaining = CLOUD_PATH_DURATION;
    state.gamePosition = 0;
    state.gameStreak = 0;
    state.question = ITEMS[0];
    renderQuestion();
    setFeedback("点击开始鹤行云路，纸鹤从第 0 格出发。", "");
  }
}

formButtons.forEach((button) => button.addEventListener("click", () => setForm(button.dataset.form)));
modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
$("#hint-toggle").addEventListener("change", renderQuestion);
articleAction.addEventListener("click", restartArticle);
courseAction.addEventListener("click", startCourseLesson);
phraseAction.addEventListener("click", startPhrase);
gameAction.addEventListener("click", startGame);
retryMistakes.addEventListener("click", startMistakePractice);
clearMistakes.addEventListener("click", clearMistakeBook);
input.addEventListener("input", () => {
  updateWingSlots();
  handleInput();
});
input.addEventListener("keydown", (event) => {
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
