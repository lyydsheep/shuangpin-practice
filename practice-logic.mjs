export function judgeAnswer(answer, expected) {
  return { correct: answer === expected };
}

export function nextOrderedIndex(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}

export function scoreGameAnswer(correct, score, streak) {
  if (!correct) return { score, streak: 0 };
  return { score: score + 10 + streak, streak: streak + 1 };
}
