export function judgeAnswer(answer, expected) {
  return { correct: answer === expected };
}

export function nextOrderedIndex(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}

export function prepareArticle({ title, author, text, encodings }) {
  let practiceIndex = 0;
  const tokens = [...text].map((character) => {
    if (!/\p{Script=Han}/u.test(character)) return { character, practiceIndex: null };
    const encoding = encodings[character];
    if (!encoding || !/^[a-z;]{2}$/.test(encoding.code)) {
      throw new Error(`《${title}》缺少“${character}”的有效编码`);
    }
    return { character, ...encoding, practiceIndex: practiceIndex++ };
  });
  return { title, author, text, tokens, items: tokens.filter((token) => token.practiceIndex !== null) };
}

export function startArticleSession(articleIndex, articleCount) {
  return {
    articleIndex: Math.min(Math.max(articleIndex, 0), Math.max(articleCount - 1, 0)),
    practiceIndex: 0,
    finished: false
  };
}

export function nextArticleSession(articleIndex, articleCount) {
  return startArticleSession(nextOrderedIndex(articleIndex, articleCount), articleCount);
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

export function courseLessonUnlocked(completedIds, lessonIds, lessonId) {
  const index = lessonIds.indexOf(lessonId);
  return index === 0 || completedIds.includes(lessonIds[index - 1]);
}

export function completeCourseLesson(completedIds, lessonId, lessonIds) {
  const completed = lessonIds.filter((id) => completedIds.includes(id) || id === lessonId);
  return { completed, nextLesson: lessonIds.find((id) => !completed.includes(id)) || null };
}

export function nextPhrasePosition(phraseIndex, characterIndex, phraseLength, phraseCount) {
  if (characterIndex + 1 < phraseLength) {
    return { phraseIndex, characterIndex: characterIndex + 1, phraseComplete: false, allComplete: false };
  }
  const nextIndex = phraseIndex + 1;
  return {
    phraseIndex: Math.min(nextIndex, Math.max(phraseCount - 1, 0)),
    characterIndex: 0,
    phraseComplete: true,
    allComplete: nextIndex >= phraseCount
  };
}

export function summarizeResults({ completed, attempts, correct }) {
  const safeAttempts = Math.max(0, attempts);
  const safeCorrect = Math.max(0, Math.min(correct, safeAttempts));
  return {
    completed,
    attempts: safeAttempts,
    accuracy: safeAttempts ? Math.round((safeCorrect / safeAttempts) * 100) : null,
    errors: safeAttempts - safeCorrect
  };
}

export function mistakeWeight({ errors, attempts }) {
  const errorRate = attempts > 0 ? errors / attempts : 0;
  return 1 + (errors * 2) + errorRate;
}

export function chooseWeightedMistake(items, random = 0) {
  if (!items.length) return null;
  const total = items.reduce((sum, item) => sum + mistakeWeight(item), 0);
  let cursor = Math.min(Math.max(random, 0), 0.999999) * total;
  return items.find((item) => {
    cursor -= mistakeWeight(item);
    return cursor < 0;
  }) || items[items.length - 1];
}
