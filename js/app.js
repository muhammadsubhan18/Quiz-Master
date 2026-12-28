/* QuizMaster app shell: screens, home page, setup, daily challenge, profile. */

import {
  CATEGORIES,
  buildFromIds,
  buildQuiz,
  byId,
  categoryName,
  countsByCategory,
  dateKey,
  difficultyLabel,
  questionOfDay,
} from './questions.js';
import {
  addAttempt,
  getBest,
  getBookmarks,
  getDaily,
  getHistory,
  getPrefs,
  getQotd,
  savePrefs,
  setDaily,
  setQotd,
  toggleBookmark,
  touchStreak,
  updateBest,
} from './storage.js';
import {
  applyTheme,
  attachTilt,
  confetti,
  escapeHTML,
  formatDate,
  hidePopup,
  initTheme,
  playSound,
  reduceMotion,
  scrollToId,
  setSound,
  setTheme,
  showPopup,
  syncSoundButtons,
  toast,
} from './experience.js';
import { QuizScreen } from './quiz.js';
import {
  ACHIEVEMENTS,
  buildShareCard,
  computeStats,
  downloadPDF,
  downloadShareCard,
  evaluateAchievements,
  renderAnswerReview,
  renderHistoryView,
  renderHomeAchievements,
  renderResult,
  renderResultBadges,
  reviewResultFromHistory,
} from './results.js';
import { formatDuration } from './timer.js';

const state = {
  session: null,
  result: null,
  filter: 'all',
  shareCanvas: null,
  qotdChoice: null,
  newBadges: [],
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ---------------- Screens ---------------- */

const SCREENS = {
  home: 'screen-home',
  quiz: 'screen-quiz',
  result: 'screen-result',
  review: 'screen-review',
  history: 'screen-history',
};

function showScreen(name) {
  Object.entries(SCREENS).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = key !== name;
  });
  document.body.dataset.view = name;
  $$('#main-nav a, #main-nav button').forEach((el) => {
    const target = el.dataset.nav;
    el.classList.toggle('is-active', Boolean(target) && target === name);
  });
  jumpToTop();
}

function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.style.scrollBehavior = previous;
}

function closeDialogs() {
  ['setup', 'profile', 'share'].forEach((id) => {
    const dialog = document.getElementById(`${id}-modal`);
    if (dialog) {
      if (dialog.contains(document.activeElement)) document.activeElement.blur();
      dialog.classList.remove('is-open');
      dialog.setAttribute('aria-hidden', 'true');
    }
  });
  document.body.classList.remove('has-modal');
}

function openDialog(id) {
  const dialog = document.getElementById(`${id}-modal`);
  if (!dialog) return;
  dialog.classList.add('is-open');
  dialog.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-modal');
  const focusable = dialog.querySelector('input, select, button');
  window.setTimeout(() => focusable?.focus({ preventScroll: true }), 60);
}

/* ---------------- Home ---------------- */

function greeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name}` : part;
}

function renderHome() {
  const prefs = getPrefs();
  const history = getHistory();
  const best = getBest();
  const stats = computeStats(history);
  const daily = getDaily()[dateKey()] || null;

  $$('[data-home-greeting]').forEach((el) => (el.textContent = greeting(prefs.name?.trim())));

  const bestScore = best ? `${best.percentage}%` : '—';
  const bestSub = best ? `${best.score}/${best.total} · ${categoryName(best.category)}` : 'No attempt yet';
  const accuracy = history.length ? Math.round(history.reduce((sum, a) => sum + a.percentage, 0) / history.length) : 0;

  const setText = (selector, value) => {
    $$(selector).forEach((el) => (el.textContent = value));
  };
  setText('[data-stat-best]', bestScore);
  setText('[data-stat-best-sub]', bestSub);
  setText('[data-stat-accuracy]', history.length ? `${accuracy}%` : '—');
  setText('[data-stat-streak]', `${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}`);
  setText('[data-stat-streak-sub]', stats.streak ? 'Come back tomorrow to keep it alive' : 'Play today to start a streak');
  setText('[data-stat-attempts]', String(stats.attempts));
  setText('[data-stat-attempts-sub]', stats.attempts ? `${stats.perfects} perfect ${stats.perfects === 1 ? 'run' : 'runs'}` : 'Your history starts here');

  setText('[data-daily-date]', new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' }));
  const dailyStatus = $('[data-daily-status]');
  const dailyButton = $('[data-action="start-daily"]');
  if (dailyStatus) {
    dailyStatus.textContent = daily?.completed
      ? `Completed today · ${daily.percentage}% (${daily.score}/${daily.total})`
      : 'Open challenge · 10 questions · 10 minutes';
    dailyStatus.classList.toggle('is-done', Boolean(daily?.completed));
  }
  if (dailyButton) dailyButton.innerHTML = daily?.completed ? 'Play again <span aria-hidden="true">→</span>' : 'Start daily quiz <span aria-hidden="true">→</span>';

  // Recommendation
  const reco = $('[data-recommendation]');
  const recoSub = $('[data-recommendation-sub]');
  if (reco && recoSub) {
    if (!history.length) {
      reco.textContent = 'Medium';
      recoSub.textContent = 'New players: start with medium. Your recommendation adapts after each quiz.';
    } else if (accuracy < 50) {
      reco.textContent = 'Easy';
      recoSub.textContent = `Your average is ${accuracy}%. Rebuild confidence with easy questions.`;
    } else if (accuracy < 78) {
      reco.textContent = 'Medium';
      recoSub.textContent = `Your average is ${accuracy}%. Medium difficulty will push you further.`;
    } else {
      reco.textContent = 'Hard';
      recoSub.textContent = `Your average is ${accuracy}%. You are ready for hard questions.`;
    }
  }

  renderCategoryGrid('');
  renderBookmarks();
  renderHomeAchievements();
  renderHeaderState();
}

function difficultyForRecommendation() {
  const history = getHistory();
  if (!history.length) return 'medium';
  const accuracy = history.reduce((sum, a) => sum + a.percentage, 0) / history.length;
  if (accuracy < 50) return 'easy';
  if (accuracy < 78) return 'medium';
  return 'hard';
}

function renderHeaderState() {
  const prefs = getPrefs();
  $$('[data-theme-value]').forEach((button) => {
    const active = button.dataset.themeValue === prefs.theme;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  syncSoundButtons();
}

function renderCategoryGrid(query = '') {
  const host = $('#category-grid');
  if (!host) return;
  const counts = countsByCategory();
  const needle = query.trim().toLowerCase();
  const list = CATEGORIES.filter(
    (category) => !needle || category.name.toLowerCase().includes(needle) || category.blurb.toLowerCase().includes(needle),
  );
  if (!list.length) {
    host.innerHTML = `<div class="empty-state empty-state--compact"><p>No category matches “${escapeHTML(query)}”.</p><button class="btn btn--ghost btn--sm" type="button" data-action="clear-category-search">Show all categories</button></div>`;
    return;
  }
  host.innerHTML = list
    .map((category) => {
      const count = counts[category.id];
      return `
        <button type="button" class="category-card" data-category="${category.id}" aria-label="Start a ${escapeHTML(category.name)} quiz">
          <span class="category-card__mark" aria-hidden="true">${category.monogram}</span>
          <span class="category-card__count">${count.total} questions</span>
          <h3>${escapeHTML(category.name)}</h3>
          <p>${escapeHTML(category.blurb)}</p>
          <span class="category-card__levels">
            <span><i class="level-dot level-dot--easy"></i>${count.easy} easy</span>
            <span><i class="level-dot level-dot--medium"></i>${count.medium} medium</span>
            <span><i class="level-dot level-dot--hard"></i>${count.hard} hard</span>
          </span>
        </button>`;
    })
    .join('');
}

function renderBookmarks() {
  const host = $('#bookmark-list');
  const count = $('#bookmark-count');
  if (!host) return;
  const ids = getBookmarks();
  if (count) count.textContent = String(ids.length);
  if (!ids.length) {
    host.innerHTML = '<p class="muted">No saved questions yet. Use the bookmark button or press B during a quiz.</p>';
    return;
  }
  host.innerHTML = ids
    .map((id) => {
      const q = byId(id);
      if (!q) return '';
      return `
        <div class="saved-row">
          <span class="chip chip--ghost">${difficultyLabel(q.difficulty)}</span>
          <p>${escapeHTML(q.q)}</p>
          <button class="icon-button" type="button" data-remove-bookmark="${q.id}" aria-label="Remove bookmark">×</button>
        </div>`;
    })
    .join('');
}

function renderQotd() {
  const question = questionOfDay();
  const saved = getQotd()[dateKey()] || null;
  const prompt = $('[data-qotd-question]');
  const optionsHost = $('[data-qotd-options]');
  const feedback = $('[data-qotd-feedback]');
  if (!prompt || !optionsHost) return;
  prompt.textContent = question.q;
  const chosen = saved ? saved.selected : state.qotdChoice;
  optionsHost.innerHTML = question.options
    .map(
      (option, index) => `
      <button type="button" class="qotd-option ${chosen === index ? 'is-selected' : ''} ${
        chosen !== null && index === question.answer ? 'is-correct' : ''
      } ${
        chosen !== null && chosen !== question.answer && chosen === index ? 'is-wrong' : ''
      }" data-qotd-option="${index}" ${chosen !== null ? 'disabled' : ''}>
        <span>${String.fromCharCode(65 + index)}</span>${escapeHTML(option)}
      </button>`,
    )
    .join('');
  if (feedback) {
    if (chosen === null) {
      feedback.hidden = true;
      feedback.innerHTML = '';
    } else {
      feedback.hidden = false;
      feedback.innerHTML = `
        <strong>${chosen === question.answer ? 'Correct.' : `Not quite. The answer is ${String.fromCharCode(65 + question.answer)}.`}</strong>
        <p>${escapeHTML(question.explanation)}</p>`;
    }
  }
  const label = $('[data-qotd-status]');
  if (label) label.textContent = chosen !== null ? 'Answered today' : 'One featured question every day';
  const qotdCard = $('#qotd-card');
  if (qotdCard) qotdCard.dataset.level = question.difficulty;
}

function answerQotd(index) {
  const saved = getQotd()[dateKey()];
  if (saved) {
    toast('You already answered today’s question. Come back tomorrow.');
    return;
  }
  const question = questionOfDay();
  state.qotdChoice = index;
  setQotd(dateKey(), index);
  playSound(index === question.answer ? 'correct' : 'wrong');
  renderQotd();
}

/* ---------------- Setup ---------------- */

function syncSetupFields() {
  const length = Number($('#setup-length')?.querySelector('input:checked')?.value || 15);
  const durationSelect = $('#setup-duration');
  if (!durationSelect) return;
  const recommended = length;
  [...durationSelect.options].forEach((option) => {
    option.textContent = `${option.value} minutes${Number(option.value) === recommended ? ' · recommended' : ''}`;
  });
  if (!durationSelect.dataset.touched) durationSelect.value = String(recommended);
}

function openSetup(overrides = {}) {
  const prefs = getPrefs();
  const nameInput = $('#setup-name');
  if (nameInput) nameInput.value = prefs.name || '';
  const category = $('#setup-category');
  if (category) category.value = overrides.category || prefs.category || 'all';
  const difficulty = overrides.difficulty || prefs.difficulty || 'mixed';
  $$('#setup-difficulty input').forEach((input) => {
    input.checked = input.value === difficulty;
  });
  const length = String(overrides.length || 15);
  $$('#setup-length input').forEach((input) => {
    input.checked = input.value === length;
  });
  const duration = $('#setup-duration');
  if (duration) {
    duration.dataset.touched = '';
    duration.value = String(overrides.duration || Number(length));
  }
  const error = $('#setup-error');
  if (error) {
    error.hidden = true;
    error.textContent = '';
  }
  const mode = $('#setup-mode');
  if (mode) mode.value = overrides.mode || 'standard';
  syncSetupFields();
  openDialog('setup');
  renderSetupSummary();
}

function renderSetupSummary() {
  const summary = $('#setup-summary');
  if (!summary) return;
  const length = Number($('#setup-length input:checked')?.value || 15);
  const duration = Number($('#setup-duration')?.value || 15);
  const category = $('#setup-category')?.value || 'all';
  const difficulty = $('#setup-difficulty input:checked')?.value || 'mixed';
  summary.textContent = `${length} questions · ${duration} minutes · ${categoryName(category)} · ${difficultyLabel(difficulty)} · random order`;
}

function selectedSetup() {
  const length = Number($('#setup-length input:checked')?.value || 15);
  const duration = Number($('#setup-duration')?.value || 15);
  const category = $('#setup-category')?.value || 'all';
  const difficulty = $('#setup-difficulty input:checked')?.value || 'mixed';
  const name = ($('#setup-name')?.value || '').trim().replace(/[<>]/g, '').slice(0, 24);
  const mode = $('#setup-mode')?.value || 'standard';
  return { length, duration, category, difficulty, name, mode };
}

function startQuiz(config) {
  const quiz = new QuizScreen({ onFinish: finishQuiz });
  const questions = buildQuiz({
    length: config.length,
    category: config.category,
    difficulty: config.difficulty,
    mode: config.mode,
  });
  // The quiz engine works in seconds. The setup form collects minutes.
  const duration = Math.max(60, Math.round(Number(config.duration) || 900));
  const started = quiz.start({ ...config, duration }, questions);
  if (!started) return;
  state.session = quiz;
  state.result = null;
  closeDialogs();
  showScreen('quiz');
}

function startFromSetup() {
  const setup = selectedSetup();
  const error = $('#setup-error');
  if (!setup.length || ![5, 10, 15].includes(setup.length)) {
    if (error) {
      error.hidden = false;
      error.textContent = 'Choose a quiz length of 5, 10 or 15 questions.';
    }
    return;
  }
  if (!Number.isInteger(setup.duration) || setup.duration < 1 || setup.duration > 60) {
    if (error) {
      error.hidden = false;
      error.textContent = 'Choose a timer between 1 and 60 minutes.';
    }
    return;
  }
  savePrefs({
    name: setup.name,
    category: setup.category,
    difficulty: setup.difficulty,
    theme: getPrefs().theme,
    sound: getPrefs().sound,
  });
  startQuiz({ ...setup, duration: setup.duration * 60 });
}

function startDaily() {
  const prefs = getPrefs();
  startQuiz({
    length: 10,
    duration: 10 * 60,
    category: 'all',
    difficulty: 'mixed',
    name: prefs.name,
    mode: 'daily',
  });
}

function startSavedQuiz() {
  const ids = getBookmarks();
  const questions = buildFromIds(ids).slice(0, 15);
  if (!questions.length) {
    toast('Save questions during a quiz, then review them here.', 'error');
    return;
  }
  const config = {
    length: questions.length,
    duration: Math.max(180, questions.length * 60),
    category: 'all',
    difficulty: 'mixed',
    name: getPrefs().name,
    mode: 'standard',
  };
  const quiz = new QuizScreen({ onFinish: finishQuiz });
  if (!quiz.start(config, questions)) return;
  state.session = quiz;
  showScreen('quiz');
}

/* ---------------- Finish ---------------- */

function finishQuiz(result) {
  if (!result) return;
  const prefs = getPrefs();
  result.bestBefore = getBest()?.percentage ?? null;
  state.session = null;
  state.result = result;
  state.filter = 'all';

  addAttempt(result);
  const { isNewBest } = updateBest(result);
  touchStreak(dateKey());
  if (result.mode === 'daily') {
    setDaily(dateKey(), {
      completed: true,
      score: result.score,
      total: result.total,
      percentage: result.percentage,
      date: result.date,
    });
  }
  const newlyUnlocked = evaluateAchievements();
  state.newBadges = newlyUnlocked;
  result.isNewBest = isNewBest;

  showScreen('result');
  renderResult(result, prefs.name?.trim() || 'Player');
  renderResultBadges(result, newlyUnlocked);
  if (result.bestBefore !== null) {
    const bestNote = $('#result-best-note');
    if (bestNote) {
      bestNote.textContent = isNewBest ? 'New personal best.' : `Personal best is ${Math.max(result.bestBefore, result.percentage)}%.`;
    }
  } else {
    const bestNote = $('#result-best-note');
    if (bestNote) bestNote.textContent = 'Your first result is now your personal best.';
  }
  playSound('complete');
  if (result.percentage >= 60) {
    confetti({ count: result.percentage === 100 ? 220 : 140, gold: result.percentage === 100 });
  }
  if (newlyUnlocked.length) {
    window.setTimeout(() => playSound('unlock'), 600);
    const names = newlyUnlocked
      .map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.name || id)
      .join(', ');
    toast(`Achievement unlocked: ${names}`);
  }
  renderHome();
}

function startRetry() {
  const result = state.result;
  if (!result) return;
  const wrongIds = result.answers.filter((a) => a.selected !== null && !a.correct).map((a) => a.qid);
  if (!wrongIds.length) {
    toast('No incorrect answers to retry. Try the full quiz again instead.');
    return;
  }
  const questions = buildFromIds(wrongIds);
  const config = {
    length: questions.length,
    duration: Math.max(120, Math.round(questions.length * 72)),
    category: result.category,
    difficulty: result.difficulty,
    name: getPrefs().name,
    mode: 'retry',
  };
  const quiz = new QuizScreen({ onFinish: finishQuiz });
  if (!quiz.start(config, questions)) return;
  state.session = quiz;
  showScreen('quiz');
}

function restartQuiz() {
  const result = state.result;
  if (!result) return;
  startQuiz({
    length: result.total,
    duration: result.duration,
    category: result.category,
    difficulty: result.difficulty,
    name: getPrefs().name,
    mode: 'standard',
  });
}

/* ---------------- Review + history ---------------- */

function openReview(result) {
  if (!result) return;
  state.result = result;
  state.filter = 'all';
  const title = $('#review-title');
  if (title) title.textContent = `${result.categoryName} · ${result.percentage}%`;
  const sub = $('#review-subtitle');
  if (sub) sub.textContent = `${formatDate(result.date, true)} · ${result.score}/${result.total} correct · ${formatDuration(result.timeTaken)}`;
  renderAnswerReview(result, 'all');
  showScreen('review');
}

function openHistory() {
  renderHistoryView();
  showScreen('history');
}

/* ---------------- Profile ---------------- */

function openProfile() {
  const prefs = getPrefs();
  const name = $('#profile-name');
  if (name) name.value = prefs.name || '';
  const category = $('#profile-category');
  if (category) category.value = prefs.category || 'all';
  const sound = $('#profile-sound');
  if (sound) sound.checked = Boolean(prefs.sound);
  $$('[data-set-theme]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.setTheme === prefs.theme);
  });
  renderHeaderState();
  openDialog('profile');
  const error = $('#profile-error');
  if (error) error.hidden = true;
}

function saveProfile() {
  const error = $('#profile-error');
  const name = ($('#profile-name')?.value || '').trim().replace(/[<>]/g, '');
  if (name.length > 24) {
    if (error) {
      error.hidden = false;
      error.textContent = 'Keep your name to 24 characters or fewer.';
    }
    return;
  }
  savePrefs({
    name,
    category: $('#profile-category')?.value || 'all',
    sound: Boolean($('#profile-sound')?.checked),
  });
  closeDialogs();
  renderHome();
  renderHeaderState();
  toast('Profile saved.');
  playSound('select');
}

/* ---------------- Share ---------------- */

async function openShare() {
  const result = state.result;
  if (!result) return;
  const canvas = buildShareCard(result, getPrefs().name?.trim() || 'Player');
  state.shareCanvas = canvas;
  const image = $('#share-preview');
  if (image) {
    image.src = canvas.toDataURL('image/png');
    image.alt = `Result card: ${result.score} of ${result.total}, ${result.percentage} percent`;
  }
  const nativeButton = $('#share-native');
  if (nativeButton) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = blob ? new File([blob], 'quizmaster-result.png', { type: 'image/png' }) : null;
    const canShareFile = Boolean(file && navigator.canShare?.({ files: [file] }));
    nativeButton.hidden = !canShareFile;
    nativeButton.dataset.hasFile = String(canShareFile);
    state.shareFile = canShareFile ? file : null;
  }
  openDialog('share');
}

async function nativeShare() {
  const result = state.result;
  if (!result) return;
  const text = `I scored ${result.score}/${result.total} (${result.percentage}%) on QuizMaster. Can you beat that?`;
  if (state.shareFile && navigator.share) {
    try {
      await navigator.share({ files: [state.shareFile], title: 'My QuizMaster result', text });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  await copyShareText(text);
}

async function copyShareText(text) {
  const result = state.result;
  const full = `${text} ${window.location.href.split('#')[0]}`;
  try {
    await navigator.clipboard.writeText(full);
    toast('Result summary copied to the clipboard.');
  } catch {
    toast('Copy failed. You can download the result card instead.', 'error');
  }
}

/* ---------------- Events ---------------- */

function bindEvents() {
  $('#popup')?.querySelector('[data-popup-ok]')?.addEventListener('click', hidePopup);

  document.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    const categoryEl = event.target.closest('[data-category]');
    const qotdEl = event.target.closest('[data-qotd-option]');
    const removeBookmarkEl = event.target.closest('[data-remove-bookmark]');
    const reviewBookmarkEl = event.target.closest('[data-review-bookmark]');
    const historyViewEl = event.target.closest('[data-history-view]');
    const filterEl = event.target.closest('[data-filter]');
    const themeEl = event.target.closest('[data-set-theme]');

    if (themeEl) {
      setTheme(themeEl.dataset.setTheme);
      renderHeaderState();
      return;
    }

    if (categoryEl) {
      openSetup({ category: categoryEl.dataset.category });
      return;
    }
    if (qotdEl) {
      answerQotd(Number(qotdEl.dataset.qotdOption));
      return;
    }
    if (removeBookmarkEl) {
      toggleBookmark(removeBookmarkEl.dataset.removeBookmark);
      renderBookmarks();
      toast('Bookmark removed.');
      return;
    }
    if (reviewBookmarkEl) {
      const id = reviewBookmarkEl.dataset.reviewBookmark;
      const { bookmarked } = toggleBookmark(id);
      reviewBookmarkEl.classList.toggle('is-active', bookmarked);
      reviewBookmarkEl.textContent = bookmarked ? '★' : '☆';
      reviewBookmarkEl.setAttribute('aria-pressed', String(bookmarked));
      toast(bookmarked ? 'Question bookmarked.' : 'Bookmark removed.');
      renderHome();
      return;
    }
    if (historyViewEl) {
      const attempt = reviewResultFromHistory(historyViewEl.dataset.historyView);
      if (attempt) openReview(attempt);
      return;
    }
    if (filterEl) {
      state.filter = filterEl.dataset.filter;
      if (state.result) renderAnswerReview(state.result, state.filter);
      return;
    }
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    switch (action) {
      case 'play':
        openSetup();
        break;
      case 'close-setup':
        closeDialogs();
        break;
      case 'start-quiz':
        startFromSetup();
        break;
      case 'home-play':
        closeDialogs();
        showScreen('home');
        openSetup();
        break;
      case 'home':
        closeDialogs();
        showScreen('home');
        renderHome();
        break;
      case 'history':
        closeDialogs();
        openHistory();
        break;
      case 'start-daily':
        startDaily();
        break;
      case 'start-saved':
        startSavedQuiz();
        break;
      case 'start-recommended':
        openSetup({ difficulty: difficultyForRecommendation() });
        break;
      case 'open-profile':
        closeDialogs();
        openProfile();
        break;
      case 'close-profile':
        closeDialogs();
        break;
      case 'save-profile':
        saveProfile();
        break;
      case 'result':
        if (!state.result) {
          toast('Complete a quiz to see your result.', 'error');
          break;
        }
        closeDialogs();
        showScreen('result');
        break;
      case 'review':
        if (!state.result) {
          toast('Complete a quiz to review your answers.', 'error');
          break;
        }
        openReview(state.result);
        break;
      case 'pdf': {
        if (!state.result) {
          toast('Complete a quiz to download a report.', 'error');
          break;
        }
        const name = getPrefs().name?.trim() || 'Player';
        const mode = downloadPDF(state.result, name);
        toast(mode === 'pdf' ? 'PDF report downloaded.' : 'Use the print dialog to save your report as a PDF.');
        break;
      }
      case 'share':
        if (!state.result) {
          toast('Complete a quiz to share a result card.', 'error');
          break;
        }
        openShare();
        break;
      case 'close-share':
        closeDialogs();
        break;
      case 'download-card':
        if (state.shareCanvas) {
          downloadShareCard(state.shareCanvas, state.result);
          toast('Result card image downloaded.');
        }
        break;
      case 'share-native':
        nativeShare();
        break;
      case 'copy-share': {
        const result = state.result;
        if (result) copyShareText(`I scored ${result.score}/${result.total} (${result.percentage}%) on QuizMaster.`);
        break;
      }
      case 'retry':
        startRetry();
        break;
      case 'restart':
        restartQuiz();
        break;
      case 'clear-category-search': {
        const input = $('#category-search');
        if (input) input.value = '';
        renderCategoryGrid('');
        break;
      }
      default:
        break;
    }
  });

  document.addEventListener('click', (event) => {
    if (event.target.classList?.contains('modal__backdrop')) closeDialogs();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hidePopup();
      closeDialogs();
    }
  });

  $('#category-search')?.addEventListener('input', (event) => renderCategoryGrid(event.target.value));
  $('#year') && ($('#year').textContent = String(new Date().getFullYear()));

  $$('[data-sound-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const prefs = getPrefs();
      const on = setSound(!prefs.sound);
      toast(on ? 'Sound effects on.' : 'Sound effects muted.');
    });
  });

  $$('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const order = ['dark', 'light', 'system'];
      const current = getPrefs().theme || 'dark';
      const next = order[(order.indexOf(current) + 1) % order.length];
      setTheme(next);
      renderHeaderState();
      toast(`Theme: ${next}.`);
    });
  });

  const navToggle = $('#nav-toggle');
  navToggle?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  $$('#main-nav a').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        document.body.classList.remove('nav-open');
        if (document.body.dataset.view === 'quiz') {
          showPopup('Finish the quiz to see your results. The timer is still running.');
          return;
        }
        if (href === '#top' || href === '#play') {
          showScreen('home');
          if (href === '#play') openSetup();
          return;
        }
        showScreen('home');
        renderHome();
        window.setTimeout(() => scrollToId(href.slice(1)), 40);
      }
    });
  });

  $$('[data-footer-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (document.body.dataset.view === 'quiz') {
        showPopup('Finish the quiz to see your results. The timer is still running.');
        return;
      }
      showScreen('home');
      renderHome();
      window.setTimeout(() => scrollToId(link.dataset.footerLink), 40);
    });
  });

  $('#brand-link')?.addEventListener('click', (event) => {
    event.preventDefault();
    if (document.body.dataset.view === 'quiz') {
      showPopup('Finish the quiz to see your results. The timer is still running.');
      return;
    }
    showScreen('home');
    renderHome();
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  });

  $$('[data-difficulty]').forEach((button) => {
    button.addEventListener('click', () => openSetup({ difficulty: button.dataset.difficulty }));
  });

  ['#setup-length', '#setup-duration', '#setup-category', '#setup-difficulty'].forEach((selector) => {
    $(selector)?.addEventListener('change', () => {
      const duration = $('#setup-duration');
      if (duration && selector !== '#setup-duration') duration.dataset.touched = '';
      if (selector === '#setup-duration') {
        if (duration) duration.dataset.touched = '1';
      }
      syncSetupFields();
      renderSetupSummary();
    });
  });
  $('#setup-length')?.addEventListener('change', syncSetupFields);

  $('#setup-name')?.addEventListener('input', (event) => {
    const value = event.target.value.replace(/[<>]/g, '');
    if (value !== event.target.value) event.target.value = value;
  });
}

/* ---------------- Boot ---------------- */

function populateCategorySelects() {
  const options = CATEGORIES.map((category) => `<option value="${category.id}">${escapeHTML(category.name)}</option>`).join('');
  ['#setup-category', '#profile-category'].forEach((selector) => {
    const select = $(selector);
    if (select && select.options.length <= 1) select.insertAdjacentHTML('beforeend', options);
  });
}

function init() {
  initTheme();
  populateCategorySelects();
  renderHeaderState();
  renderQotd();

  const today = new Date();
  const dateLabel = $('#daily-date-label');
  if (dateLabel) dateLabel.textContent = today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const qotdDate = $('#qotd-date');
  if (qotdDate) qotdDate.textContent = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  applyTheme(getPrefs().theme);
  bindEvents();
  renderHome();
  attachTilt($$('[data-tilt]'));
  showScreen('home');

  // Keep the quiz timer out of stale tabs: leaving via visibility change does not stop it,
  // but finishing always stops it. Nothing else touches the timer.
  window.addEventListener('pagehide', () => state.session?.timer.stop());
  if (typeof window.matchMedia === 'function') {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
      attachTilt($$('[data-tilt]'));
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
