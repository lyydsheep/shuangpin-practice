export function judgeAnswer(answer, expected) {
  return { correct: answer === expected };
}

export function nextOrderedIndex(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}

export function moveCloudPath(position, streak, correct, total = 12) {
  if (!correct) return { position: Math.max(0, position - 1), streak: 0, tailwind: false };
  const nextStreak = streak + 1;
  const tailwind = nextStreak % 3 === 0;
  return { position: Math.min(total, position + 1 + (tailwind ? 1 : 0)), streak: nextStreak, tailwind };
}

export function cloudPathStatus(position, secondsLeft, total = 12) {
  if (position >= total) return "won";
  if (secondsLeft <= 0) return "lost";
  return "playing";
}
