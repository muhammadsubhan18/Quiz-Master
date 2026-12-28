/* Quiz engine + quiz screen rendering. Forward-only by design. */

import { categoryName, difficultyLabel } from './questions.js';
import { CountdownTimer, formatClock } from './timer.js';
import { isBookmarked, toggleBookmark } from './storage.js';
import { playSound, showPopup, toast, reduceMotion, escapeHTML } from './experience.js';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export class QuizScreen {
  constructor({ onFinish }) {
    this.onFinish = onFinish;
    this.active = false;
    this.finished = true;
    this.sessionId = null;
    this.config = null;
    this.questions = [];
    this.answers = [];
    this.times = [];
    this.current = 0;
    this.fiftyUsed = false;
    this.hiddenOptions = new Set();
    this.startedAt = 0;
    this.questionStartedAt = 0;
    this.timer = new CountdownTimer({
      onTick: (remaining) => this.renderTimer(remaining),
      onExpire: () => this.finish('time'),
    });
    this.el = {};
    this.onKeyDown = this.handleKey.bind(this);
  }

  cache() {
    const $ = (selector) => document.querySelector(selector);
    this.el = {
      screen: document.getElementById('screen-quiz'),
      category: $('[data-quiz-category]'),
      difficulty: $('[data-quiz-difficulty]'),
      mode: $('[data-quiz-mode]'),
      number: $('[data-quiz-number]'),
      total: $('[data-quiz-total]'),
      answered: $('[data-quiz-answered]'),
      bar: $('[data-progress-bar]'),
      timer: $('[data-timer]'),
      timerText: $('[data-timer-text]'),
      card: $('[data-question-card]'),
      questionDifficulty: $('[data-question-difficulty]'),
      questionText: $('[data-question-text]'),
      options: $('[data-options]'),
      bookmark: $('[data-bookmark]'),
      fifty: $('[data-fifty]'),
      fiftyCount: $('[data-fifty-count]'),
      next: $('[data-next]'),
    };
  }

  start(config, questions) {
    if (!this.el.screen) this.cache();
    if (!questions.length) {
      toast('No questions match that filter. Try another category.', 'error');
      return false;
    }
    this.active = true;
    this.finished = false;
    this.bindControls();
    this.sessionId = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.config = config;
    this.questions = questions;
    this.answers = new Array(questions.length).fill(null);
    this.times = new Array(questions.length).fill(0);
    this.current = 0;
    this.fiftyUsed = false;
    this.hiddenOptions = new Set();
    this.startedAt = Date.now();
    this.questionStartedAt = Date.now();

    this.el.screen.hidden = false;
    this.el.screen.classList.add('is-active');
    this.el.category.textContent = categoryName(config.category);
    this.el.difficulty.textContent = `${difficultyLabel(config.difficulty)} difficulty`;
    this.el.mode.textContent = config.mode === 'daily' ? 'Daily challenge' : config.mode === 'retry' ? 'Smart retry' : 'Standard quiz';
    this.el.total.textContent = String(questions.length);

    document.addEventListener('keydown', this.onKeyDown);
    this.render();
    this.timer.start(config.duration);
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
    return true;
  }

  bindControls() {
    if (this._bound) return;
    this.el.next.addEventListener('click', () => this.next());
    this.el.bookmark.addEventListener('click', () => this.bookmark());
    this.el.fifty.addEventListener('click', () => this.fifty());
    this._bound = true;
  }

  render() {
    if (!this.active) return;
    const question = this.questions[this.current];
    const selected = this.answers[this.current];
    this.el.number.textContent = String(this.current + 1);
    this.el.answered.textContent = `${this.answers.filter((a) => a !== null).length} answered`;
    const progress = ((this.current + (selected !== null ? 1 : 0)) / this.questions.length) * 100;
    this.el.bar.style.width = `${Math.max(3, Math.min(100, progress))}%`;

    this.el.questionDifficulty.textContent = difficultyLabel(question.difficulty);
    this.el.questionDifficulty.dataset.level = question.difficulty;
    this.el.questionText.textContent = question.q;

    const bookmarked = isBookmarked(question.id);
    this.el.bookmark.classList.toggle('is-active', bookmarked);
    this.el.bookmark.setAttribute('aria-pressed', String(bookmarked));
    this.el.bookmark.querySelector('[data-bookmark-label]').textContent = bookmarked ? 'Saved' : 'Bookmark';
    this.el.bookmark.title = bookmarked ? 'Remove bookmark (B)' : 'Bookmark this question (B)';

    this.el.options.innerHTML = '';
    question.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option';
      button.dataset.index = String(index);
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', String(selected === index));
      button.disabled = this.hiddenOptions.has(index);
      button.innerHTML = `
        <span class="option__key">${OPTION_KEYS[index]}</span>
        <span class="option__text">${escapeHTML(option)}</span>
        <span class="option__mark" aria-hidden="true"></span>`;
      if (selected === index) button.classList.add('is-selected');
      if (this.hiddenOptions.has(index)) button.classList.add('is-hidden');
      button.addEventListener('click', () => this.select(index));
      this.el.options.appendChild(button);
    });

    this.el.fifty.disabled = this.fiftyUsed;
    this.el.fifty.classList.toggle('is-used', this.fiftyUsed);
    this.el.fiftyCount.textContent = this.fiftyUsed ? 'Used' : '1 left';
    this.el.next.textContent = this.current === this.questions.length - 1 ? 'Finish quiz' : 'Next question';

    this.el.card.classList.remove('is-entering');
    void this.el.card.offsetWidth;
    if (!reduceMotion()) this.el.card.classList.add('is-entering');
  }

  select(index) {
    if (!this.active || this.finished) return;
    if (this.hiddenOptions.has(index)) return;
    if (this.answers[this.current] === index) return;
    this.answers[this.current] = index;
    playSound('select');
    this.el.options.querySelectorAll('.option').forEach((button) => {
      const active = Number(button.dataset.index) === index;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-checked', String(active));
    });
    this.el.answered.textContent = `${this.answers.filter((a) => a !== null).length} answered`;
    this.el.bar.style.width = `${((this.current + 1) / this.questions.length) * 100}%`;
  }

  bookmark() {
    if (!this.active || this.finished) return;
    const question = this.questions[this.current];
    const { bookmarked } = toggleBookmark(question.id);
    this.el.bookmark.classList.toggle('is-active', bookmarked);
    this.el.bookmark.setAttribute('aria-pressed', String(bookmarked));
    this.el.bookmark.querySelector('[data-bookmark-label]').textContent = bookmarked ? 'Saved' : 'Bookmark';
    toast(bookmarked ? 'Question bookmarked for later review.' : 'Bookmark removed.');
  }

  fifty() {
    if (!this.active || this.finished) return;
    if (this.fiftyUsed) {
      toast('The 50:50 lifeline is already used.', 'error');
      return;
    }
    const question = this.questions[this.current];
    const wrong = question.options
      .map((_, index) => index)
      .filter((index) => index !== question.answer && index !== this.answers[this.current]);
    const remove = wrong.slice(0, 2);
    if (remove.length < 2) {
      toast('50:50 is not available on this question.', 'error');
      return;
    }
    remove.forEach((index) => this.hiddenOptions.add(index));
    this.fiftyUsed = true;
    question.options.forEach((_, index) => {
      if (!remove.includes(index)) return;
      const button = this.el.options.querySelector(`.option[data-index="${index}"]`);
      if (button) {
        button.disabled = true;
        button.classList.add('is-hidden');
      }
    });
    this.el.fifty.disabled = true;
    this.el.fifty.classList.add('is-used');
    this.el.fiftyCount.textContent = 'Used';
    playSound('select');
  }

  next() {
    if (!this.active || this.finished) return;
    if (this.answers[this.current] === null) {
      this.el.card.classList.remove('is-shaking');
      void this.el.card.offsetWidth;
      this.el.card.classList.add('is-shaking');
      showPopup('Please select an answer before moving to the next question.');
      const options = this.el.options.querySelector('.option');
      options?.focus({ preventScroll: true });
      return;
    }
    const question = this.questions[this.current];
    playSound(this.answers[this.current] === question.answer ? 'correct' : 'wrong');
    if (this.current === this.questions.length - 1) {
      // finish() records the time spent on this last question.
      this.finish('manual');
      return;
    }
    this.recordTime();
    this.current += 1;
    this.hiddenOptions = new Set();
    this.questionStartedAt = Date.now();
    this.render();
  }

  recordTime() {
    if (!this.questionStartedAt) return;
    const seconds = Math.max(0, Math.round((Date.now() - this.questionStartedAt) / 1000));
    this.times[this.current] = (this.times[this.current] || 0) + seconds;
    this.questionStartedAt = Date.now();
  }

  renderTimer(remaining) {
    if (!this.el.timer) return;
    const total = this.config?.duration || 1;
    this.el.timerText.textContent = formatClock(remaining);
    this.el.timer.classList.toggle('is-urgent', remaining <= 60);
    this.el.timer.style.setProperty('--timer-progress', `${Math.max(0, remaining / total)}`);
    this.el.timer.setAttribute('aria-label', `${formatClock(remaining)} remaining`);
  }

  finish(reason = 'manual') {
    if (this.finished || !this.active) return;
    this.finished = true;
    this.recordTime();
    this.timer.stop();
    this.active = false;
    document.removeEventListener('keydown', this.onKeyDown);

    const total = this.questions.length;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const answers = this.questions.map((question, index) => {
      const selected = this.answers[index];
      const isCorrect = selected !== null && selected === question.answer;
      if (selected === null) unanswered += 1;
      else if (isCorrect) correct += 1;
      else incorrect += 1;
      return { qid: question.id, selected, correct: isCorrect, time: this.times[index] || 0 };
    });

    const timeTaken = Math.max(0, Math.round((Date.now() - this.startedAt) / 1000));
    const result = {
      id: this.sessionId,
      date: new Date().toISOString(),
      mode: this.config.mode,
      category: this.config.category,
      difficulty: this.config.difficulty,
      categoryName: categoryName(this.config.category),
      total,
      score: correct,
      correct,
      incorrect,
      unanswered,
      percentage: Math.round((correct / total) * 100),
      duration: this.config.duration,
      timeTaken: Math.min(timeTaken, this.config.duration),
      answers,
      fiftyUsed: this.fiftyUsed,
      reason,
      bookmarked: this.questions.filter((q) => isBookmarked(q.id)).map((q) => q.id),
    };

    if (reason === 'time') {
      showPopup('Time is up. Your quiz has been submitted automatically.', { tone: 'info', title: 'Time is up' });
    }
    this.el.screen.classList.remove('is-active');
    this.el.screen.hidden = true;
    this.onFinish?.(result);
  }

  handleKey(event) {
    if (!this.active) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const key = event.key.toLowerCase();
    if (['1', '2', '3', '4'].includes(key)) {
      event.preventDefault();
      const index = Number(key) - 1;
      if (!this.hiddenOptions.has(index)) this.select(index);
      return;
    }
    if (key === 'b') {
      event.preventDefault();
      this.bookmark();
      return;
    }
    if (key === 'f') {
      event.preventDefault();
      this.fifty();
      return;
    }
    if (key === 'enter' || key === 'arrowright') {
      event.preventDefault();
      this.next();
      return;
    }
    if (key === 'arrowleft') {
      // Forward-only quiz: the previous question is intentionally unreachable.
      event.preventDefault();
      toast('This quiz only moves forward.');
    }
  }
}
