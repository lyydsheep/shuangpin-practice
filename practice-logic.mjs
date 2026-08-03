export function judgeAnswer(answer, expected) {
  return { correct: answer === expected };
}

export function nextOrderedIndex(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}
