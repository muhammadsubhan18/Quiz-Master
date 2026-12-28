/* Results, review, achievements, charts, PDF report and share card. */

import { byId, categoryName, difficultyLabel } from './questions.js';
import { getAchievements, getBookmarks, getHistory, getStreak, unlockAchievements } from './storage.js';
import { animateNumber, formatDate, escapeHTML } from './experience.js';
import { formatDuration } from './timer.js';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Step', desc: 'Complete your first quiz', icon: '★', target: 1, progress: (s) => s.attempts },
  { id: 'perfect', name: 'Perfect Score', desc: 'Answer every question correctly', icon: '✦', target: 1, progress: (s) => s.perfects },
  { id: 'sharpshooter', name: 'Sharpshooter', desc: 'Score 80% or more', icon: '◎', target: 1, progress: (s) => s.highScores },
  { id: 'speed', name: 'Speed Runner', desc: 'Finish with half your time left', icon: '⟡', target: 1, progress: (s) => s.fastFinishes },
  { id: 'streak3', name: 'On a Roll', desc: 'Play on 3 days in a row', icon: '❋', target: 3, progress: (s) => Math.min(s.streak, 3) },
  { id: 'veteran', name: 'Veteran', desc: 'Complete 10 quizzes', icon: '❖', target: 10, progress: (s) => s.attempts },
  { id: 'explorer', name: 'Explorer', desc: 'Play 4 different categories', icon: '✧', target: 4, progress: (s) => s.categories },
  { id: 'purist', name: 'Purist', desc: 'Score 90% without the 50:50 lifeline', icon: '◇', target: 1, progress: (s) => s.puristWins },
  { id: 'daily', name: 'Daily Devotee', desc: 'Complete a daily challenge', icon: '☀', target: 1, progress: (s) => s.dailyWins },
  { id: 'collector', name: 'Collector', desc: 'Bookmark 5 questions', icon: '❥', target: 5, progress: (s) => Math.min(s.bookmarks, 5) },
];

export function computeStats(history = getHistory()) {
  const streak = getStreak();
  const categories = new Set(history.map((item) => item.category).filter((c) => c && c !== 'all'));
  return {
    attempts: history.length,
    perfects: history.filter((item) => item.percentage === 100).length,
    highScores: history.filter((item) => item.percentage >= 80).length,
    fastFinishes: history.filter((item) => item.timeTaken <= item.duration / 2).length,
    puristWins: history.filter((item) => item.percentage >= 90 && !item.fiftyUsed).length,
    dailyWins: history.filter((item) => item.mode === 'daily').length,
    categories: categories.size,
    bookmarks: getBookmarks().length,
    streak: streak.count,
    bestStreak: streak.best || 0,
  };
}

export function earnedIds(history = getHistory()) {
  const stats = computeStats(history);
  const unlocked = getAchievements();
  return new Set(
    ACHIEVEMENTS.filter((a) => unlocked[a.id] || a.progress(stats) >= a.target).map((a) => a.id),
  );
}

export function evaluateAchievements(history = getHistory()) {
  const stats = computeStats(history);
  const already = getAchievements();
  const ready = ACHIEVEMENTS.filter(
    (a) => !already[a.id] && a.progress(stats) >= a.target,
  ).map((a) => a.id);
  return unlockAchievements(ready);
}

export function renderHomeAchievements() {
  const host = document.getElementById('achievement-grid');
  if (!host) return;
  const stats = computeStats();
  const unlocked = getAchievements();
  host.innerHTML = ACHIEVEMENTS.map((a) => {
    const value = Math.min(a.target, a.progress(stats));
    const isEarned = Boolean(unlocked[a.id]) || value >= a.target;
    const percent = Math.round((value / a.target) * 100);
    return `
      <article class="achievement ${isEarned ? 'is-earned' : ''}">
        <div class="achievement__icon" aria-hidden="true">${a.icon}</div>
        <div class="achievement__body">
          <h4>${escapeHTML(a.name)}</h4>
          <p>${escapeHTML(a.desc)}</p>
          <div class="achievement__bar"><i style="width:${percent}%"></i></div>
          <span class="achievement__meta">${value} / ${a.target}${isEarned ? ' · Earned' : ''}</span>
        </div>
      </article>`;
  }).join('');
}

export function renderResultBadges(newIds = []) {
  const earned = earnedIds();
  const relevant = ACHIEVEMENTS.filter((a) => earned.has(a.id)).slice(0, 8);
  const host = document.getElementById('result-badges');
  if (!host) return;
  if (!relevant.length) {
    host.innerHTML = '<p class="muted">No badges yet. Complete more quizzes to unlock your first badge.</p>';
    return;
  }
  host.innerHTML = relevant
    .map(
      (a) => `
      <article class="badge-card ${newIds.includes(a.id) ? 'is-new' : ''}">
        <span class="badge-card__icon">${a.icon}</span>
        <span><strong>${escapeHTML(a.name)}</strong><small>${escapeHTML(a.desc)}</small></span>
      </article>`,
    )
    .join('');
}

function modeLabel(mode) {
  if (mode === 'daily') return 'Daily challenge';
  if (mode === 'retry') return 'Smart retry';
  return 'Standard quiz';
}

function messageFor(result) {
  if (result.percentage === 100) return 'A perfect run. Every answer correct.';
  if (result.percentage >= 80) return 'Outstanding recall. You are in top form.';
  if (result.percentage >= 60) return 'A strong effort. Review the misses and go again.';
  if (result.percentage >= 40) return 'A fair start. Explanations will sharpen your next run.';
  return 'Every expert starts here. Review the explanations and retry.';
}

export function renderResult(result, newIds = []) {
  const screen = document.getElementById('screen-result');
  if (!screen) return;
  document.querySelector('[data-result-mode]').textContent = modeLabel(result.mode);
  document.querySelector('[data-result-title]').textContent =
    result.percentage === 100
      ? 'Flawless.'
      : result.percentage >= 80
        ? 'Brilliant work.'
        : result.percentage >= 60
          ? 'Well played.'
          : 'Good effort.';
  document.querySelector('[data-result-message]').textContent = messageFor(result);
  document.querySelector('[data-result-total]').textContent = String(result.total);
  animateNumber(document.querySelector('[data-result-score]'), result.score, { duration: 900 });
  document.querySelector('[data-result-correct]').textContent = String(result.correct);
  document.querySelector('[data-result-incorrect]').textContent = String(result.incorrect);
  document.querySelector('[data-result-unanswered]').textContent = String(result.unanswered);
  document.querySelector('[data-result-time]').textContent = formatDuration(result.timeTaken);
  document.querySelector('[data-result-date]').textContent = formatDate(result.date, true);
  document.querySelector('[data-result-category]').textContent = result.categoryName;
  document.querySelector('[data-result-difficulty]').textContent = `${difficultyLabel(result.difficulty)} difficulty`;

  const percentEl = document.querySelector('[data-result-percentage]');
  const ring = document.querySelector('[data-score-ring]');
  if (percentEl) animateNumber(percentEl, result.percentage, { duration: 1200 });
  if (ring) {
    const circumference = 2 * Math.PI * 86;
    ring.style.setProperty('--dash', `${circumference}`);
    ring.style.setProperty('--offset', `${circumference}`);
    requestAnimationFrame(() => {
      ring.style.setProperty('--offset', `${circumference * (1 - result.percentage / 100)}`);
    });
  }

  screen.classList.toggle('is-perfect', result.percentage === 100);
  renderResultBadges(newIds);
  renderResultChart(result);
}

/* ---------------- Charts ---------------- */

function barChart(values, labels, { max, suffix = 's', highlight = () => false } = {}) {
  const width = 520;
  const height = 170;
  const top = max || Math.max(1, ...values);
  const slot = width / values.length;
  const barWidth = Math.min(34, slot * 0.58);
  const bars = values
    .map((value, index) => {
      const h = Math.max(4, (value / top) * 118);
      const x = index * slot + slot / 2 - barWidth / 2;
      const y = 138 - h;
      return `
        <g class="chart-bar ${highlight(index) ? 'is-hot' : ''}">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="5"></rect>
          <text x="${(x + barWidth / 2).toFixed(1)}" y="158" text-anchor="middle" class="chart-label">${escapeHTML(labels[index] ?? '')}</text>
          <title>${escapeHTML(labels[index] ?? '')}: ${value}${suffix}</title>
        </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart" class="chart-svg">${bars}</svg>`;
}

export function renderResultChart(result) {
  const host = document.getElementById('result-chart');
  if (!host) return;
  const answers = Array.isArray(result.answers) ? result.answers : [];
  if (!answers.length) {
    host.innerHTML = '<p class="muted">No answer timings are available for this attempt.</p>';
    return;
  }
  const times = answers.map((a) => Number(a.time) || 0);
  const labels = answers.map((_, index) => `Q${index + 1}`);
  const max = Math.max(...times, 1);
  host.innerHTML = `
    <div class="chart-head">
      <div><h3>Time per question</h3><p>Seconds spent on each question. Gold bars are correct answers.</p></div>
      <span class="chip">${formatDuration(result.timeTaken)} total</span>
    </div>
    ${barChart(times, labels, {
      max,
      highlight: (index) => Boolean(answers[index].correct),
    })}`;
}

export function renderHistoryChart() {
  const host = document.getElementById('history-chart');
  if (!host) return;
  const history = getHistory().slice(0, 10).reverse();
  if (history.length < 2) {
    host.innerHTML = '<p class="muted">Complete at least two quizzes to see your performance trend.</p>';
    return;
  }
  const width = 560;
  const height = 200;
  const pad = 26;
  const points = history.map((item, index) => {
    const x = pad + (index / (history.length - 1)) * (width - pad * 2);
    const y = height - pad - (item.percentage / 100) * (height - pad * 2);
    return { x, y, item };
  });
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${path} L${points[points.length - 1].x.toFixed(1)},${height - pad} L${points[0].x.toFixed(1)},${height - pad} Z`;
  host.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Performance trend chart" class="chart-svg chart-svg--line">
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(216,178,94,0.38)"></stop>
          <stop offset="100%" stop-color="rgba(216,178,94,0)"></stop>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#trendFill)"></path>
      <path d="${path}" fill="none" stroke="#d8b25e" stroke-width="2.5" stroke-linecap="round"></path>
      ${points
        .map(
          (p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#0a0a0a" stroke="#d8b25e" stroke-width="2">
            <title>${escapeHTML(formatDate(p.item.date))}: ${p.item.percentage}%</title>
          </circle>`,
        )
        .join('')}
      ${points
        .map(
          (p) => `<text x="${p.x.toFixed(1)}" y="${(p.y - 12).toFixed(1)}" text-anchor="middle" class="chart-label">${p.item.percentage}%</text>`,
        )
        .join('')}
    </svg>`;
}

/* ---------------- Review ---------------- */

export function renderAnswerReview(result, filter = 'all') {
  const host = document.getElementById('review-list');
  if (!host) return;
  const activeFilter = ['correct', 'incorrect', 'skipped'].includes(filter) ? filter : 'all';
  const entries = Array.isArray(result.answers) ? result.answers : [];
  const all = entries
    .map((entry, index) => {
      const question = byId(entry?.qid);
      if (!question) return null;
      const selected =
        Number.isInteger(entry.selected) && entry.selected >= 0 && entry.selected < question.options.length
          ? entry.selected
          : null;
      const status = selected === null ? 'skipped' : entry.correct ? 'correct' : 'incorrect';
      return { entry, question, index, status, selected };
    })
    .filter(Boolean);
  const counts = {
    all: all.length,
    correct: all.filter((i) => i.status === 'correct').length,
    incorrect: all.filter((i) => i.status === 'incorrect').length,
    skipped: all.filter((i) => i.status === 'skipped').length,
  };
  document.querySelectorAll('[data-filter]').forEach((button) => {
    const key = button.dataset.filter;
    const active = key === activeFilter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    const count = button.querySelector('[data-filter-count]');
    if (count) count.textContent = String(counts[key] ?? 0);
  });

  const filtered = activeFilter === 'all' ? all : all.filter((item) => item.status === activeFilter);
  if (!filtered.length) {
    host.innerHTML = '<div class="empty-state"><p>No questions in this filter.</p></div>';
    return;
  }

  host.innerHTML = filtered
    .map(({ entry, question, index, status, selected }) => {
      const bookmarked = getBookmarks().includes(question.id);
      const userAnswer =
        selected === null ? 'Not answered' : `${OPTION_KEYS[selected]}. ${escapeHTML(question.options[selected])}`;
      const correctAnswer = `${OPTION_KEYS[question.answer]}. ${escapeHTML(question.options[question.answer])}`;
      return `
        <article class="review-card review-card--${status}">
          <header class="review-card__head">
            <span class="review-card__index">Q${index + 1}</span>
            <span class="status-pill status-pill--${status}">${status === 'skipped' ? 'Skipped' : status === 'correct' ? 'Correct' : 'Incorrect'}</span>
            <span class="chip chip--ghost">${difficultyLabel(question.difficulty)}</span>
            <span class="chip chip--ghost">${formatDuration(entry.time)}</span>
            <button class="icon-button bookmark-mini ${bookmarked ? 'is-active' : ''}" type="button" data-review-bookmark="${question.id}" aria-pressed="${bookmarked}" aria-label="${bookmarked ? 'Remove bookmark' : 'Bookmark question'}">${bookmarked ? '★' : '☆'}</button>
          </header>
          <h3>${escapeHTML(question.q)}</h3>
          <div class="review-answer-row">
            <span class="review-label">Your answer</span>
            <span class="review-answer ${status === 'incorrect' ? 'is-wrong' : status === 'skipped' ? 'is-muted' : 'is-right'}">${userAnswer}</span>
          </div>
          <div class="review-answer-row">
            <span class="review-label">Correct answer</span>
            <span class="review-answer is-right">${correctAnswer}</span>
          </div>
          <div class="explanation">
            <span class="explanation__label">Why</span>
            <p>${escapeHTML(question.explanation)}</p>
          </div>
        </article>`;
    })
    .join('');
}

/* ---------------- History view ---------------- */

export function renderHistoryView() {
  const history = getHistory();
  const stats = computeStats(history);
  const best = history.reduce((acc, item) => (item.percentage > (acc?.percentage ?? -1) ? item : acc), null);
  const avg = history.length
    ? Math.round(history.reduce((sum, item) => sum + item.percentage, 0) / history.length)
    : 0;

  const tiles = [
    { label: 'Quizzes played', value: stats.attempts },
    { label: 'Best accuracy', value: `${best ? best.percentage : 0}%` },
    { label: 'Average accuracy', value: `${avg}%` },
    { label: 'Current streak', value: `${stats.streak} d` },
  ];
  const tilesHost = document.getElementById('history-tiles');
  if (tilesHost) {
    tilesHost.innerHTML = tiles
      .map(
        (tile) => `
        <article class="stat-tile">
          <span class="stat-tile__value">${escapeHTML(String(tile.value))}</span>
          <span class="stat-tile__label">${escapeHTML(tile.label)}</span>
        </article>`,
      )
      .join('');
  }

  renderHistoryChart();

  const list = document.getElementById('history-list');
  if (!list) return;
  if (!history.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h3>No attempts yet</h3>
        <p>Your quiz history, scores and trends will appear here.</p>
        <button class="btn btn--gold" type="button" data-action="home-play">Start your first quiz</button>
      </div>`;
    return;
  }
  list.innerHTML = history
    .map(
      (item) => `
      <article class="history-row">
        <div class="history-row__main">
          <span class="history-row__badge">${item.mode === 'daily' ? 'D' : item.mode === 'retry' ? 'R' : 'Q'}</span>
          <div>
            <h4>${escapeHTML(categoryName(item.category))} <span class="muted">· ${escapeHTML(difficultyLabel(item.difficulty))}</span></h4>
            <p>${escapeHTML(formatDate(item.date, true))} · ${item.total} questions · ${formatDuration(item.timeTaken)}</p>
          </div>
        </div>
        <div class="history-row__score">
          <strong>${item.percentage}%</strong>
          <span>${item.score}/${item.total}</span>
        </div>
        <div class="history-row__bar"><i style="width:${item.percentage}%"></i></div>
        <button class="btn btn--ghost btn--sm" type="button" data-history-view="${item.id}">Review</button>
      </article>`,
    )
    .join('');
}

/* ---------------- PDF report ---------------- */

export function buildPrintReport(result, name) {
  const rows = result.answers
    .map((entry, index) => {
      const question = byId(entry.qid);
      if (!question) return '';
      const user = entry.selected === null ? 'Not answered' : `${OPTION_KEYS[entry.selected]}. ${question.options[entry.selected]}`;
      const right = `${OPTION_KEYS[question.answer]}. ${question.options[question.answer]}`;
      return `
        <tr>
          <td>${index + 1}</td>
          <td>
            <strong>${escapeHTML(question.q)}</strong>
            <div class="print-answer">Your answer: ${escapeHTML(user)}</div>
            <div class="print-answer print-answer--right">Correct: ${escapeHTML(right)}</div>
            <div class="print-explanation">${escapeHTML(question.explanation)}</div>
          </td>
          <td>${entry.correct ? 'Correct' : entry.selected === null ? 'Skipped' : 'Incorrect'}</td>
        </tr>`;
    })
    .join('');

  return `
    <div class="print-sheet">
      <header class="print-head">
        <div>
          <span class="print-brand">QUIZMASTER</span>
          <h1>Quiz Result Report</h1>
        </div>
        <div class="print-date">
          <span>Completed</span>
          <strong>${escapeHTML(formatDate(result.date, true))}</strong>
        </div>
      </header>
      <section class="print-summary">
        <div><span>Player</span><strong>${escapeHTML(name)}</strong></div>
        <div><span>Score</span><strong>${result.score} / ${result.total}</strong></div>
        <div><span>Percentage</span><strong>${result.percentage}%</strong></div>
        <div><span>Time taken</span><strong>${formatDuration(result.timeTaken)}</strong></div>
        <div><span>Correct</span><strong>${result.correct}</strong></div>
        <div><span>Incorrect</span><strong>${result.incorrect}</strong></div>
        <div><span>Unanswered</span><strong>${result.unanswered}</strong></div>
        <div><span>Category</span><strong>${escapeHTML(categoryName(result.category))}</strong></div>
      </section>
      <h2>Detailed answer review</h2>
      <table>
        <thead><tr><th>#</th><th>Question</th><th>Result</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="print-foot">Generated by QuizMaster · CraftClash Tech Web Development Internship</footer>
    </div>`;
}

export function printReport(result, name) {
  const host = document.getElementById('print-report');
  if (!host) return;
  host.innerHTML = buildPrintReport(result, name);
  window.print();
}

export function downloadPDF(result, name = 'Player') {
  const JsPDF = window.jspdf?.jsPDF;
  if (!JsPDF) {
    // No PDF library available: use the browser's print-to-PDF dialog.
    printReport(result, name);
    return 'print';
  }

  const doc = new JsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentW = pageW - margin * 2;
  let y = 0;

  const header = () => {
    doc.setFillColor(10, 10, 10);
    doc.rect(0, 0, pageW, 128, 'F');
    doc.setTextColor(216, 178, 94);
    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.text('QUIZMASTER', margin, 48);
    doc.setTextColor(244, 239, 230);
    doc.setFontSize(15);
    doc.text('Quiz Result Report', margin, 74);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(180, 173, 160);
    doc.text(`Completed ${formatDate(result.date, true)}`, margin, 98);
    doc.text(`${result.categoryName}  ·  ${difficultyLabel(result.difficulty)} difficulty`, margin, 114);
    y = 156;
  };

  const footer = () => {
    doc.setDrawColor(216, 178, 94);
    doc.setLineWidth(0.8);
    doc.line(margin, pageH - 46, pageW - margin, pageH - 46);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 115, 105);
    doc.text('QuizMaster  ·  CraftClash Tech Web Development Internship', margin, pageH - 30);
    doc.text(String(doc.internal.getCurrentPageInfo().pageNumber), pageW - margin, pageH - 30, { align: 'right' });
  };

  const ensure = (height) => {
    if (y + height > pageH - 70) {
      footer();
      doc.addPage();
      header();
    }
  };

  header();

  // Score summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(10, 10, 10);
  doc.text('Score summary', margin, y);
  y += 14;
  doc.setDrawColor(216, 178, 94);
  doc.setLineWidth(1.4);
  doc.line(margin, y, margin + 54, y);
  y += 18;

  const stats = [
    ['Player', name],
    ['Final score', `${result.score} / ${result.total}`],
    ['Percentage', `${result.percentage}%`],
    ['Correct answers', String(result.correct)],
    ['Incorrect answers', String(result.incorrect)],
    ['Unanswered', String(result.unanswered)],
    ['Time taken', formatDuration(result.timeTaken)],
    ['Quiz mode', result.mode === 'daily' ? 'Daily challenge' : result.mode === 'retry' ? 'Smart retry' : 'Standard quiz'],
  ];
  doc.setFontSize(10);
  stats.forEach((pair, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + col * (contentW / 2);
    const rowY = y + row * 26;
    doc.setFillColor(col === 0 ? 246 : 250, col === 0 ? 242 : 247, col === 0 ? 234 : 242);
    doc.roundedRect(x, rowY - 2, contentW / 2 - 8, 22, 4, 4, 'F');
    doc.setTextColor(110, 104, 94);
    doc.setFont('helvetica', 'normal');
    doc.text(pair[0], x + 8, rowY + 12);
    doc.setTextColor(10, 10, 10);
    doc.setFont('helvetica', 'bold');
    doc.text(String(pair[1]), x + contentW / 2 - 16, rowY + 12, { align: 'right' });
  });
  y += Math.ceil(stats.length / 2) * 26 + 20;

  // Question review
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(10, 10, 10);
  doc.text('Detailed answer review', margin, y);
  y += 20;

  result.answers.forEach((entry, index) => {
    const question = byId(entry.qid);
    if (!question) return;
    const questionLines = doc.splitTextToSize(`${index + 1}. ${question.q}`, contentW);
    const user =
      entry.selected === null
        ? 'Not answered'
        : `${OPTION_KEYS[entry.selected]}. ${question.options[entry.selected]}`;
    const right = `${OPTION_KEYS[question.answer]}. ${question.options[question.answer]}`;
    const explanationLines = doc.splitTextToSize(`Why: ${question.explanation}`, contentW - 12);
    const status = entry.correct ? 'Correct' : entry.selected === null ? 'Skipped' : 'Incorrect';
    const blockHeight = questionLines.length * 13 + 42 + explanationLines.length * 12 + 18;
    ensure(blockHeight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 10, 10);
    doc.text(questionLines, margin, y);
    y += questionLines.length * 13 + 4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(90, 84, 74);
    doc.text(`Your answer: ${user}`, margin + 6, y);
    y += 13;
    doc.setTextColor(146, 110, 32);
    doc.text(`Correct answer: ${right}`, margin + 6, y);
    y += 13;
    doc.setTextColor(110, 104, 94);
    doc.text(explanationLines, margin + 6, y);
    y += explanationLines.length * 12 + 6;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(status === 'Correct' ? 40 : status === 'Skipped' ? 110 : 150, status === 'Correct' ? 120 : 80, status === 'Correct' ? 70 : 65);
    doc.text(status, pageW - margin, y - 6, { align: 'right' });
    y += 12;

    doc.setDrawColor(226, 220, 208);
    doc.setLineWidth(0.6);
    doc.line(margin, y, pageW - margin, y);
    y += 18;
  });

  footer();
  const safeName = name.replace(/[^\w-]+/g, '-').toLowerCase() || 'player';
  doc.save(`quizmaster-${safeName}-${result.percentage}pct.pdf`);
  return 'pdf';
}

/* ---------------- Share card ---------------- */

export function buildShareCard(result, name) {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, size, size);
  const glow = ctx.createRadialGradient(size * 0.8, size * 0.12, 20, size * 0.8, size * 0.12, size * 0.85);
  glow.addColorStop(0, 'rgba(216,178,94,0.28)');
  glow.addColorStop(1, 'rgba(216,178,94,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(244,239,230,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, size - 112, size - 112);

  ctx.fillStyle = '#d8b25e';
  ctx.font = '600 30px Georgia, serif';
  ctx.fillText('QUIZMASTER', 96, 132);

  ctx.fillStyle = 'rgba(244,239,230,0.65)';
  ctx.font = '400 24px Helvetica, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(formatDate(result.date), size - 96, 132);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f4efe6';
  ctx.font = '700 72px Georgia, serif';
  ctx.fillText(name.slice(0, 18), 96, 300);

  ctx.fillStyle = 'rgba(244,239,230,0.6)';
  ctx.font = '400 28px Helvetica, Arial, sans-serif';
  ctx.fillText(`${result.categoryName} · ${difficultyLabel(result.difficulty)}`, 96, 348);

  ctx.fillStyle = '#d8b25e';
  ctx.font = '700 260px Georgia, serif';
  ctx.fillText(`${result.percentage}%`, 88, 640);

  // Ring
  ctx.strokeStyle = 'rgba(244,239,230,0.16)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(830, 560, 140, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d8b25e';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(830, 560, 140, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * result.percentage) / 100);
  ctx.stroke();
  ctx.fillStyle = '#f4efe6';
  ctx.font = '700 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${result.score}/${result.total}`, 830, 580);
  ctx.font = '400 22px Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(244,239,230,0.6)';
  ctx.fillText('correct', 830, 616);
  ctx.textAlign = 'left';

  const stats = [
    ['Correct', String(result.correct)],
    ['Incorrect', String(result.incorrect)],
    ['Skipped', String(result.unanswered)],
    ['Time', formatDuration(result.timeTaken)],
  ];
  stats.forEach((pair, index) => {
    const x = 96 + index * 230;
    ctx.fillStyle = 'rgba(244,239,230,0.14)';
    ctx.fillRect(x, 780, 200, 2);
    ctx.fillStyle = 'rgba(244,239,230,0.55)';
    ctx.font = '400 22px Helvetica, Arial, sans-serif';
    ctx.fillText(pair[0], x, 820);
    ctx.fillStyle = '#f4efe6';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText(pair[1], x, 862);
  });

  ctx.fillStyle = 'rgba(244,239,230,0.45)';
  ctx.font = '400 22px Helvetica, Arial, sans-serif';
  ctx.fillText('Can you beat my score?', 96, size - 92);

  return canvas;
}

export function downloadShareCard(canvas, result) {
  const link = document.createElement('a');
  link.download = `quizmaster-result-${result.percentage}pct.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function renderResultsSubtitle(result) {
  const el = document.getElementById('result-subtitle');
  if (el) el.textContent = `${result.correct} correct · ${result.incorrect} incorrect · ${result.unanswered} unanswered`;
}

export function reviewResultFromHistory(id) {
  const history = getHistory();
  return history.find((item) => item.id === id) || null;
}

export function prefersReduced() {
  return reduceMotion();
}
