import { judgeAnswer, nextOrderedIndex } from "./practice-logic.mjs";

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
  ["结", "jie", "j", "ie", "jp"], ["意", "yi", "y", "i", "yi"]
].map(([character, pinyin, initial, final, code]) => ({ character, pinyin, initial, final, code }));

const KEY_ROWS = [
  [["q", "iu"], ["w", "ei"], ["e", "e"], ["r", "uan"], ["t", "ue"], ["y", "un"], ["u", "sh / u"], ["i", "ch / i"], ["o", "uo / o"], ["p", "ie"]],
  [["a", "a"], ["s", "iong / ong"], ["d", "ai"], ["f", "en"], ["g", "eng"], ["h", "ang"], ["j", "an"], ["k", "ing / uai"], ["l", "iang / uang"], [";", ""]],
  [["z", "ou"], ["x", "ia / ua"], ["c", "ao"], ["v", "zh / ui"], ["b", "in"], ["n", "iao"], ["m", "ian"]]
];

const state = {
  mode: "ordered",
  index: 0,
  question: ITEMS[0],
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
const modeLabel = $("#mode-label");
const questionCount = $("#question-count");
const modeButtons = [...document.querySelectorAll(".mode-button")];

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

function renderQuestion() {
  character.textContent = state.question.character;
  pinyin.textContent = state.question.pinyin;
  targetCode.textContent = $("#hint-toggle").checked ? state.question.code : "";
  questionCount.textContent = `第 ${state.mode === "random" ? "?" : (state.index % currentItems().length) + 1} 题`;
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

function nextQuestion() {
  if (state.mode !== "random") state.index = nextOrderedIndex(state.index, currentItems().length);
  pickQuestion();
}

function handleInput() {
  input.value = input.value.toLowerCase().replace(/[^a-z;]/g, "").slice(0, 2);
  if (input.value.length < 2) return;
  const answer = input.value;
  state.startedAt ||= Date.now();
  state.attempts += 1;
  if (judgeAnswer(answer, state.question.code).correct) {
    state.correct += 1;
    state.completed += 1;
    state.streak += 1;
    setFeedback("正确！下一题准备好。", "success");
    updateStats();
    window.setTimeout(() => { input.value = ""; nextQuestion(); setFeedback("继续保持这个节奏。", "success"); input.focus(); }, 330);
  } else {
    state.streak = 0;
    input.value = "";
    setFeedback(`再试一次：${answer} 不是正确编码。`, "error");
    updateStats();
  }
  updateStats();
}

function setMode(mode) {
  state.mode = mode;
  state.index = 0;
  modeButtons.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  modeLabel.textContent = { ordered: "顺序模式", random: "随机模式", initial: "声母模式", final: "韵母模式" }[mode];
  pickQuestion({ resetIndex: true });
  input.value = "";
  setFeedback("模式已切换，输入当前汉字的双拼编码。", "");
  input.focus();
}

modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
$("#hint-toggle").addEventListener("change", renderQuestion);
input.addEventListener("input", handleInput);
input.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const element = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (element) {
    element.classList.add("active");
    window.setTimeout(() => element.classList.remove("active"), 150);
  }
});
window.setInterval(updateStats, 1000);
renderQuestion();
updateStats();
