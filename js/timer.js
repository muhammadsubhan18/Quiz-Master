/* Countdown timer. One instance per quiz session; it is always stopped on finish. */

export class CountdownTimer {
  constructor({ onTick, onExpire }) {
    this.onTick = onTick;
    this.onExpire = onExpire;
    this.interval = null;
    this.endAt = 0;
    this.remaining = 0;
    this.running = false;
    this._tick = this._tick.bind(this);
  }

  start(seconds) {
    this.stop();
    const safe = Number.isFinite(Number(seconds)) ? Math.floor(Number(seconds)) : 900;
    this.remaining = Math.max(1, safe);
    this.endAt = Date.now() + this.remaining * 1000;
    this.running = true;
    this.onTick?.(this.remaining);
    this.interval = window.setInterval(this._tick, 250);
  }

  _tick() {
    if (!this.running) return;
    const remaining = Math.max(0, Math.ceil((this.endAt - Date.now()) / 1000));
    if (remaining !== this.remaining) {
      this.remaining = remaining;
      this.onTick?.(remaining);
    }
    if (remaining <= 0) {
      this.stop();
      this.onExpire?.();
    }
  }

  stop() {
    this.running = false;
    if (this.interval !== null) {
      window.clearInterval(this.interval);
      this.interval = null;
    }
  }
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds || 0));
  if (safe < 60) return `${safe}s`;
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}
