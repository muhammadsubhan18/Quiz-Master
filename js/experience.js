/* Experience layer: theme, sound, popups, confetti, tilt, share and helpers. */

import { getPrefs, savePrefs } from './storage.js';

export const reduceMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Theme ---------------- */

export function applyTheme(mode) {
  const safeMode = ['light', 'dark', 'system'].includes(mode) ? mode : 'dark';
  const resolved =
    mode === 'system'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : safeMode === 'light'
        ? 'light'
        : 'dark';
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-theme-mode', safeMode);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'light' ? '#f4efe6' : '#0a0a0a');
  document.querySelectorAll('[data-set-theme]').forEach((button) => {
    const active = button.getAttribute('data-set-theme') === safeMode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  return resolved;
}

export function setTheme(mode) {
  savePrefs({ theme: mode });
  applyTheme(mode);
}

export function initTheme() {
  const prefs = getPrefs();
  applyTheme(prefs.theme || 'dark');
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (getPrefs().theme === 'system') applyTheme('system');
  });
}

/* ---------------- Sound (synthesised, no audio files) ---------------- */

let audioCtx = null;

function context() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(ctx, { freq, start, duration, gain = 0.06, type = 'sine' }) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.02);
}

const SOUNDS = {
  select: [{ freq: 720, start: 0, duration: 0.1, gain: 0.035 }],
  correct: [
    { freq: 640, start: 0, duration: 0.14, gain: 0.05 },
    { freq: 860, start: 0.1, duration: 0.18, gain: 0.05 },
  ],
  wrong: [
    { freq: 240, start: 0, duration: 0.16, gain: 0.05, type: 'triangle' },
    { freq: 170, start: 0.12, duration: 0.22, gain: 0.045, type: 'triangle' },
  ],
  complete: [
    { freq: 523, start: 0, duration: 0.16, gain: 0.05 },
    { freq: 659, start: 0.13, duration: 0.16, gain: 0.05 },
    { freq: 784, start: 0.26, duration: 0.2, gain: 0.05 },
    { freq: 1046, start: 0.4, duration: 0.32, gain: 0.045 },
  ],
  unlock: [
    { freq: 880, start: 0, duration: 0.12, gain: 0.04, type: 'triangle' },
    { freq: 1174, start: 0.1, duration: 0.18, gain: 0.04, type: 'triangle' },
  ],
};

export function playSound(name) {
  if (!getPrefs().sound) return;
  const ctx = context();
  if (!ctx) return;
  const pattern = SOUNDS[name];
  if (!pattern) return;
  try {
    pattern.forEach((note) => tone(ctx, note));
  } catch {
    /* audio is a bonus; never block the quiz */
  }
}

export function setSound(on) {
  savePrefs({ sound: Boolean(on) });
  if (on) playSound('select');
  syncSoundButtons();
  return Boolean(on);
}

export function syncSoundButtons() {
  const prefs = getPrefs();
  document.querySelectorAll('[data-sound-toggle]').forEach((button) => {
    button.classList.toggle('is-off', !prefs.sound);
    button.setAttribute('aria-pressed', String(prefs.sound));
    button.setAttribute('aria-label', prefs.sound ? 'Mute sound effects' : 'Enable sound effects');
    button.title = prefs.sound ? 'Sound on' : 'Sound off';
    const label = button.querySelector('[data-sound-label]');
    if (label) label.textContent = prefs.sound ? 'Sound on' : 'Sound off';
  });
}

/* ---------------- Popup + toast ---------------- */

let popupTimer = null;

export function showPopup(message, { tone = 'notice', duration = 4500, title } = {}) {
  const popup = document.getElementById('popup');
  if (!popup) return;
  const text = popup.querySelector('[data-popup-text]');
  const heading = popup.querySelector('[data-popup-title]');
  if (heading) heading.textContent = title || (tone === 'notice' ? 'Hold on' : 'Notice');
  if (text) text.textContent = message;
  popup.dataset.tone = tone;
  popup.classList.remove('is-open');
  // Restart the entrance animation even when a popup is already visible.
  void popup.offsetWidth;
  popup.classList.add('is-open');
  popup.setAttribute('aria-hidden', 'false');
  const ok = popup.querySelector('[data-popup-ok]');
  if (ok) ok.focus({ preventScroll: true });
  window.clearTimeout(popupTimer);
  popupTimer = window.setTimeout(() => hidePopup(), duration);
}

export function hidePopup() {
  const popup = document.getElementById('popup');
  if (!popup) return;
  if (popup.contains(document.activeElement)) document.activeElement.blur();
  popup.classList.remove('is-open');
  popup.setAttribute('aria-hidden', 'true');
}

export function toast(message, tone = 'info') {
  const host = document.getElementById('toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast toast--${tone}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  window.setTimeout(() => {
    el.classList.remove('is-in');
    window.setTimeout(() => el.remove(), 300);
  }, 2800);
}

/* ---------------- Confetti ---------------- */

let confettiFrame = null;

export function confetti({ count = 140, duration = 3600, gold = false } = {}) {
  if (reduceMotion()) return;
  const canvas = document.getElementById('confetti');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  ctx.scale(dpr, dpr);
  const colors = gold
    ? ['#d8b25e', '#f3d48b', '#fff6dd', '#b8913f', '#ffffff']
    : ['#d8b25e', '#f3d48b', '#f4efe6', '#8f8a80', '#ffffff'];
  const pieces = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.5,
    w: 6 + Math.random() * 8,
    h: 8 + Math.random() * 12,
    vx: -1.4 + Math.random() * 2.8,
    vy: 2 + Math.random() * 3.4,
    rot: Math.random() * Math.PI,
    spin: -0.12 + Math.random() * 0.24,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const start = performance.now();
  cancelAnimationFrame(confettiFrame);

  const draw = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.rot += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (elapsed < duration) {
      confettiFrame = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  };
  confettiFrame = requestAnimationFrame(draw);
}

/* ---------------- 3D tilt ---------------- */

export function attachTilt(elements, { max = 9 } = {}) {
  if (reduceMotion()) return;
  elements.forEach((el) => {
    if (!el || el.dataset.tilt === 'on') return;
    el.dataset.tilt = 'on';
    const onMove = (event) => {
      if (reduceMotion()) return;
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty('--tilt-x', `${(-py * max).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(px * max).toFixed(2)}deg`);
      el.style.setProperty('--tilt-glow-x', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--tilt-glow-y', `${((py + 0.5) * 100).toFixed(1)}%`);
    };
    const reset = () => {
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
  });
}

/* ---------------- Count up ---------------- */

const numberFrames = new WeakMap();

export function animateNumber(el, target, { duration = 1200, suffix = '' } = {}) {
  if (!el) return;
  cancelAnimationFrame(numberFrames.get(el));
  const end = Number(target) || 0;
  if (reduceMotion()) {
    el.textContent = `${end}${suffix}`;
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(end * eased)}${suffix}`;
    if (t < 1) numberFrames.set(el, requestAnimationFrame(tick));
  };
  numberFrames.set(el, requestAnimationFrame(tick));
}

/* ---------------- Misc ---------------- */

export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[ch];
  });
}

export function formatDate(iso, withTime = false) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const opts = { day: 'numeric', month: 'short', year: 'numeric' };
  if (withTime) {
    opts.hour = '2-digit';
    opts.minute = '2-digit';
  }
  return date.toLocaleDateString(undefined, opts);
}

export function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const behavior = reduceMotion() ? 'auto' : 'smooth';
  target.scrollIntoView({ behavior, block: 'start' });
}
