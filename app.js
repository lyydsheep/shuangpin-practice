import { cloudPathStatus, judgeAnswer, moveCloudPath, nextOrderedIndex } from "./practice-logic.mjs";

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
const CLOUD_PATH_LENGTH = 12;
const CLOUD_PATH_DURATION = 45;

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
  if (state.form === "article") {
    modeLabel.textContent = "文章练习";
    questionCount.textContent = `第 ${Math.min(state.articleIndex + 1, ARTICLE_ITEMS.length)} / ${ARTICLE_ITEMS.length} 字`;
    renderArticle();
  } else if (state.form === "game") {
    modeLabel.textContent = "鹤行云路";
    questionCount.textContent = state.gameRunning ? "随机题目" : "准备开始";
    updateGameStatus();
  } else {
    modeLabel.textContent = { ordered: "顺序模式", random: "随机模式", initial: "声母模式", final: "韵母模式" }[state.mode];
    questionCount.textContent = `第 ${state.mode === "random" ? "?" : (state.index % currentItems().length) + 1} 题`;
  }
  renderKeyboard();
}

function renderKeyboard() {
  const keyboard = $("#keyboard");
  const targetKeys = new Set(state.question.code.split(""));
  keyboard.innerHTML = KEY_ROWS.map((row) => `<div class="keyboard-row">${row.map(([key, hint]) => `<div class="key${targetKeys.has(key) ? " target" : ""}" data-key="${key}"><span class="key-label">${key}</span><span class="key-hint">${hint}</span></div>`).join("")}</div>`).join("");
}

function updateStats() {
  $("#completed").textContent = state.completed;
  $("#accuracy").textContent = state.attempts ? `${Math.round((state.correct / state.attempts) * 100)}%` : "—";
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
  if (state.form === "article") {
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
  if (state.form === "game" && !state.gameRunning) return;
  input.value = input.value.toLowerCase().replace(/[^a-z;]/g, "").slice(0, 2);
  if (input.value.length < 2) return;
  const answer = input.value;
  state.startedAt ||= Date.now();
  state.attempts += 1;
  state.gameLastInput = answer;
  if (judgeAnswer(answer, state.question.code).correct) handleCorrectAnswer();
  else handleWrongAnswer(answer);
}

function setMode(mode) {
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
  state.gameRunning = false;
  state.gameLastInput = "";
  formButtons.forEach((button) => {
    const active = button.dataset.form === form;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  practiceTitle.textContent = { single: "单字练习", article: "文章练习", game: "鹤行云路" }[form];
  singleModes.hidden = form !== "single";
  articleProgress.hidden = form !== "article";
  gameStatus.hidden = form !== "game";
  cloudPath.hidden = form !== "game";
  wingInput.hidden = form !== "game";
  articleAction.hidden = true;
  gameAction.hidden = form !== "game";
  gameAction.disabled = false;
  gameAction.textContent = "开始鹤行云路";
  input.disabled = form === "game";
  input.value = "";
  updateWingSlots();
  if (form === "single") {
    pickQuestion({ resetIndex: true });
    setFeedback("准备好了吗？输入上面的汉字编码。", "");
    input.focus();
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
gameAction.addEventListener("click", startGame);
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
updateStats();
