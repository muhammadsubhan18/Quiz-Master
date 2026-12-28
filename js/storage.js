/* QuizMaster LocalStorage layer. Every read is guarded so bad data never breaks the app. */

const NS = 'qm.';
const KEYS = {
  prefs: `${NS}prefs`,
  history: `${NS}history`,
  best: `${NS}best`,
  achievements: `${NS}achievements`,
  streak: `${NS}streak`,
  bookmarks: `${NS}bookmarks`,
  daily: `${NS}daily`,
  qotd: `${NS}qotd`,
};

export const DEFAULT_PREFS = {
  name: '',
  category: 'all',
  difficulty: 'mixed',
  sound: true,
  theme: 'dark',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value = JSON.parse(raw);
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getPrefs() {
  const stored = read(KEYS.prefs, {});
  return { ...DEFAULT_PREFS, ...(stored && typeof stored === 'object' ? stored : {}) };
}

export function savePrefs(patch) {
  const next = { ...getPrefs(), ...patch };
  write(KEYS.prefs, next);
  return next;
}

export function getHistory() {
  const list = read(KEYS.history, []);
  return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
}

export function addAttempt(attempt) {
  const history = getHistory();
  if (history.some((item) => item.id === attempt.id)) return history; // no duplicate submissions
  const next = [attempt, ...history].slice(0, 40);
  write(KEYS.history, next);
  return next;
}

export function clearHistory() {
  write(KEYS.history, []);
}

export function getBest() {
  const best = read(KEYS.best, null);
  return best && typeof best === 'object' ? best : null;
}

export function updateBest(attempt) {
  const best = getBest();
  const better =
    !best ||
    attempt.percentage > best.percentage ||
    (attempt.percentage === best.percentage && attempt.score > best.score);
  if (better) {
    const next = {
      score: attempt.score,
      percentage: attempt.percentage,
      total: attempt.total,
      date: attempt.date,
      mode: attempt.mode,
      difficulty: attempt.difficulty,
      category: attempt.category,
    };
    write(KEYS.best, next);
    return { best: next, isNewBest: true };
  }
  return { best, isNewBest: false };
}

export function getAchievements() {
  const stored = read(KEYS.achievements, {});
  return stored && typeof stored === 'object' ? stored : {};
}

export function unlockAchievements(ids) {
  const stored = getAchievements();
  const unlocked = [];
  for (const id of ids) {
    if (!stored[id]) {
      stored[id] = new Date().toISOString();
      unlocked.push(id);
    }
  }
  if (unlocked.length) write(KEYS.achievements, stored);
  return unlocked;
}

export function getStreak() {
  const streak = read(KEYS.streak, { count: 0, last: null, best: 0 });
  if (!streak || typeof streak !== 'object') return { count: 0, last: null, best: 0 };
  return { count: Number(streak.count) || 0, last: streak.last || null, best: Number(streak.best) || 0 };
}

function dayDiff(aKey, bKey) {
  const a = new Date(`${aKey}T00:00:00`);
  const b = new Date(`${bKey}T00:00:00`);
  return Math.round((a - b) / 86400000);
}

export function touchStreak(dayKey) {
  const streak = getStreak();
  if (streak.last === dayKey) return streak;
  const gap = streak.last ? dayDiff(dayKey, streak.last) : null;
  const count = gap === 1 ? streak.count + 1 : 1;
  const next = { count, last: dayKey, best: Math.max(streak.best || 0, count) };
  write(KEYS.streak, next);
  return next;
}

export function getBookmarks() {
  const list = read(KEYS.bookmarks, []);
  return Array.isArray(list) ? list.filter((id) => typeof id === 'string') : [];
}

export function toggleBookmark(id) {
  const list = getBookmarks();
  const exists = list.includes(id);
  const next = exists ? list.filter((item) => item !== id) : [...list, id];
  write(KEYS.bookmarks, next);
  return { bookmarked: !exists, list: next };
}

export function isBookmarked(id) {
  return getBookmarks().includes(id);
}

export function getDaily() {
  const daily = read(KEYS.daily, {});
  return daily && typeof daily === 'object' ? daily : {};
}

export function setDaily(dayKey, patch) {
  const daily = getDaily();
  daily[dayKey] = { ...(daily[dayKey] || {}), ...patch };
  write(KEYS.daily, daily);
  return daily[dayKey];
}

export function getQotd() {
  const data = read(KEYS.qotd, {});
  return data && typeof data === 'object' ? data : {};
}

export function setQotd(dayKey, selected) {
  const data = getQotd();
  data[dayKey] = { selected, at: new Date().toISOString() };
  // Prune old entries.
  const days = Object.keys(data).sort().slice(-14);
  const trimmed = {};
  for (const key of days) trimmed[key] = data[key];
  write(KEYS.qotd, trimmed);
  return data[dayKey];
}
