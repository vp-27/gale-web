/**
 * Timer Component
 * Animated countdown bar for daily challenges.
 */
export class Timer {
  constructor({ duration = 30000, onTick, onExpire }) {
    this.duration = duration;
    this.onTick = onTick;
    this.onExpire = onExpire;
    this.startTime = null;
    this.elapsed = 0;
    this.running = false;
    this.rafId = null;
    this.el = null;
  }

  render() {
    this.el = document.createElement('div');
    this.el.className = 'timer-container';
    this.el.innerHTML = `
      <div class="timer-bar">
        <div class="timer-bar__fill" id="timerFill"></div>
      </div>
      <div class="timer-info">
        <span class="timer-time text-mono" id="timerTime">${(this.duration / 1000).toFixed(0)}s</span>
      </div>
    `;

    // Inline styles for the container
    this.el.querySelector('.timer-info').style.cssText = `
      display: flex; justify-content: flex-end; margin-top: 4px;
    `;
    this.el.querySelector('.timer-time').style.cssText = `
      font-size: var(--text-xs); color: var(--text-tertiary);
    `;

    return this.el;
  }

  start() {
    this.startTime = performance.now();
    this.running = true;
    this._tick();
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getElapsedMs() {
    return this.elapsed;
  }

  _tick() {
    if (!this.running) return;

    const now = performance.now();
    this.elapsed = now - this.startTime;
    const remaining = Math.max(0, this.duration - this.elapsed);
    const pct = (remaining / this.duration) * 100;

    const fill = this.el?.querySelector('#timerFill');
    const time = this.el?.querySelector('#timerTime');

    if (fill) {
      fill.style.width = `${pct}%`;
      // Color transitions
      fill.className = 'timer-bar__fill';
      if (pct < 20) {
        fill.classList.add('timer-bar__fill--danger');
      } else if (pct < 50) {
        fill.classList.add('timer-bar__fill--warning');
      }
    }

    if (time) {
      time.textContent = `${Math.ceil(remaining / 1000)}s`;
    }

    if (this.onTick) this.onTick(remaining, pct);

    if (remaining <= 0) {
      this.running = false;
      if (this.onExpire) this.onExpire();
      return;
    }

    this.rafId = requestAnimationFrame(() => this._tick());
  }

  destroy() {
    this.stop();
    this.el = null;
  }
}
