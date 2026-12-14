/**
 * HomeScreen Component
 * Clean daily game dashboard — monochrome with minimal flair.
 */
import { store } from '../state/store.js';
import { getTodayString, getDayNumber, getTimeUntilMidnight } from '../data/daily.js';
import { getRankFromElo, getAdaptiveSummary, PATTERNS } from '../services/adaptive.js';

export class HomeScreen {
  constructor({ onStartDaily, onNavigate }) {
    this.onStartDaily = onStartDaily;
    this.onNavigate = onNavigate;
    this.el = null;
    this.countdownInterval = null;
    this.unsubscribe = null;
  }

  render() {
    this.el = document.createElement('div');
    this.el.className = 'screen';
    this.el.id = 'home-screen';
    this._updateContent();

    // Subscribe to state changes
    this.unsubscribe = store.subscribe(() => this._updateContent());

    return this.el;
  }

  _updateContent() {
    if (!this.el) return;

    const today = getTodayString();
    const dayNum = getDayNumber(today);
    store.checkNewDay(today);

    const state = store.state;
    const hasPlayed = store.hasPlayedToday(today);
    const { current: streak, max: maxStreak } = state.streak;

    // Calculate freeplay accuracy and Elo
    const fpTotal = state.freeplay.totalAnswered;
    const elo = state.freeplay.elo || 1000;
    const rankTitle = getRankFromElo(elo);

    this.el.innerHTML = `
      <div style="padding-top:var(--space-6);"></div>

      ${hasPlayed ? this._renderCompletedState(state, dayNum) : this._renderReadyState()}

      ${this._renderStreakCalendar(state)}

      <div class="stats-grid mt-6" id="stats-grid">
        <div class="stat-card" style="grid-column: span 1;">
          <span class="stat-card__value" style="font-size:var(--text-xl);">${rankTitle}</span>
          <span class="stat-card__label">Rank (${elo} Elo)</span>
        </div>
        <button class="btn btn--secondary" id="goToSettingsBtn" style="grid-column: span 1; display: flex; align-items: center; justify-content: center; gap: var(--space-2); height: 100%; min-height: unset; padding: var(--space-4); font-size: var(--text-lg); letter-spacing: 0.05em;">
          <span>⚙️ SETTINGS</span>
        </button>
      </div>

      ${this._renderAnalyticsSection(state)}
    `;


    this._attachListeners();

    // Start countdown if daily completed
    if (hasPlayed) {
      this._startCountdown();
    }
  }

  _renderReadyState() {
    return `
      <div class="mt-8" style="display:flex;flex-direction:column;gap:var(--space-3);width:100%;max-width:100%;margin-left:auto;margin-right:auto;">
        <button class="pulse-btn" id="freeplayBtn">
          <svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;margin-right:var(--space-2);"><path d="M18.6,6.62C17.16,6.62 15.8,7.18 14.83,8.15L7.8,14.39C7.16,15.03 6.31,15.38 5.4,15.38C3.53,15.38 2,13.87 2,12C2,10.13 3.53,8.62 5.4,8.62C6.31,8.62 7.16,8.97 7.84,9.65L8.97,10.65L10.5,9.31L9.22,8.2C8.2,7.18 6.84,6.62 5.4,6.62C2.42,6.62 0,9.04 0,12C0,14.96 2.42,17.38 5.4,17.38C6.84,17.38 8.2,16.82 9.17,15.85L16.2,9.61C16.84,8.97 17.69,8.62 18.6,8.62C20.47,8.62 22,10.13 22,12C22,13.87 20.47,15.38 18.6,15.38C17.7,15.38 16.84,15.03 16.16,14.35L15,13.34L13.5,14.68L14.78,15.8C15.8,16.82 17.16,17.38 18.6,17.38C21.58,17.38 24,14.96 24,12C24,9.04 21.58,6.62 18.6,6.62Z"/></svg>
          <span>Enter Freeplay</span>
        </button>

        <button class="btn btn--secondary btn--block" id="startDailyBtn" style="min-height:64px; font-size:var(--text-lg);">
          Start Daily Challenge
        </button>
        
        <p class="text-center text-muted" style="font-size:var(--text-xs); margin-top: 4px;">
          5 challenges · 30s each
        </p>
      </div>
    `;
  }

  _renderCompletedState(state, dayNum) {
    const answers = state.daily.answers || [];
    const correct = answers.filter(a => a.correct).length;
    const total = answers.length > 0 ? answers.length : 5;
    const emojis = store.getDailyEmojis();

    // Performance message
    const pct = total > 0 ? correct / total : 0;
    let perfMsg = '';
    if (pct === 1) perfMsg = 'Perfect run.';
    else if (pct >= 0.8) perfMsg = 'Almost flawless.';
    else if (pct >= 0.6) perfMsg = 'Solid performance.';
    else if (pct >= 0.4) perfMsg = 'Room to grow.';
    else perfMsg = 'Every rep counts.';

    return `
      <div class="glass-card text-center mt-6">
        <p class="text-dim" style="font-size:var(--text-xs);margin-bottom:var(--space-2);text-transform:uppercase;letter-spacing:0.1em;">Today's Score</p>
        <div class="score-display">${correct} / ${total}</div>
        <p class="text-dim mt-1" style="font-size:var(--text-xs);">${perfMsg}</p>
        <div style="font-size:var(--text-xl);margin-top:var(--space-4);letter-spacing:4px;">${emojis}</div>
        
        <div style="display:flex;flex-direction:column;gap:var(--space-2);margin-top:var(--space-6);">
          <button class="btn btn--primary btn--block" id="freeplayBtn" style="gap:var(--space-2);">
            <svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M18.6,6.62C17.16,6.62 15.8,7.18 14.83,8.15L7.8,14.39C7.16,15.03 6.31,15.38 5.4,15.38C3.53,15.38 2,13.87 2,12C2,10.13 3.53,8.62 5.4,8.62C6.31,8.62 7.16,8.97 7.84,9.65L8.97,10.65L10.5,9.31L9.22,8.2C8.2,7.18 6.84,6.62 5.4,6.62C2.42,6.62 0,9.04 0,12C0,14.96 2.42,17.38 5.4,17.38C6.84,17.38 8.2,16.82 9.17,15.85L16.2,9.61C16.84,8.97 17.69,8.62 18.6,8.62C20.47,8.62 22,10.13 22,12C22,13.87 20.47,15.38 18.6,15.38C17.7,15.38 16.84,15.03 16.16,14.35L15,13.34L13.5,14.68L14.78,15.8C15.8,16.82 17.16,17.38 18.6,17.38C21.58,17.38 24,14.96 24,12C24,9.04 21.58,6.62 18.6,6.62Z"/></svg>
            Enter Freeplay
          </button>
          <button class="btn btn--secondary btn--block" id="shareBtn" style="gap:var(--space-2);">
            <svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M18,16.08C17.24,16.08 16.56,16.38 16.04,16.85L8.91,12.7C8.96,12.47 9,12.24 9,12C9,11.76 8.96,11.53 8.91,11.3L15.96,7.19C16.5,7.69 17.21,8 18,8C19.66,8 21,6.66 21,5C21,3.34 19.66,2 18,2C16.34,2 15,3.34 15,5C15,5.24 15.04,5.47 15.09,5.7L8.04,9.81C7.5,9.31 6.79,9 6,9C4.34,9 3,10.34 3,12C3,13.66 4.34,15 6,15C6.79,15 7.5,14.69 8.04,14.19L15.16,18.34C15.11,18.55 15.08,18.77 15.08,19C15.08,20.61 16.39,21.91 18,21.91C19.61,21.91 20.92,20.61 20.92,19C20.92,17.39 19.61,16.08 18,16.08Z"></path></svg>
            Share Results
          </button>
        </div>

        <div class="countdown mt-6" id="countdown">
          <span class="countdown__label">Next round in</span>
          <span class="countdown__time" id="countdownTime">--:--:--</span>
        </div>
      </div>
    `;
  }

  _attachListeners() {
    const startBtn = this.el.querySelector('#startDailyBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (this.onStartDaily) this.onStartDaily();
      });
    }

    const shareBtn = this.el.querySelector('#shareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => this._shareResults());
    }

    const fpBtn = this.el.querySelector('#freeplayBtn');
    if (fpBtn) {
      fpBtn.addEventListener('click', () => {
        if (this.onNavigate) this.onNavigate('freeplay');
      });
    }

    const settingsBtn = this.el.querySelector('#goToSettingsBtn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        if (this.onNavigate) this.onNavigate('settings');
      });
    }
  }

  async _shareResults() {
    const today = getTodayString();
    const dayNum = getDayNumber(today);
    const state = store.state;
    const emojis = store.getDailyEmojis();
    const streak = state.streak.current;

    const correct = state.daily.answers.filter(a => a.correct).length;
    const total = state.daily.answers.length;

    const text = `G.A.L.E Day ${dayNum} | ${correct}/${total} | ${emojis} | 🔥${streak}`;

    try {
      await navigator.clipboard.writeText(text);
      this._showToast('Copied to clipboard!');
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this._showToast('Copied to clipboard!');
    }
  }

  _showToast(message) {
    // Remove existing toast
    document.querySelector('.toast')?.remove();

    const toast = document.createElement('div');
    toast.className = 'toast toast--success';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.classList.add('toast--visible');
      });
    });

    setTimeout(() => {
      toast.classList.remove('toast--visible');
      setTimeout(() => toast.remove(), 400);
    }, 2000);
  }

  _startCountdown() {
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    const update = () => {
      const el = this.el?.querySelector('#countdownTime');
      if (!el) return;
      const t = getTimeUntilMidnight();
      el.textContent = `${String(t.hours).padStart(2, '0')}:${String(t.minutes).padStart(2, '0')}:${String(t.seconds).padStart(2, '0')}`;
    };

    update();
    this.countdownInterval = setInterval(update, 1000);
  }

  _renderStreakCalendar(state) {
    const completedDates = state.streak.completedDates || [];
    const daysToShow = 7;
    const items = [];
    const today = new Date();
    
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayName = d.toLocaleDateString('en-US', { weekday: 'narrow' });
      const isCompleted = completedDates.includes(dateStr);
      const isToday = i === 0;
      
      items.push({
        dayName,
        isCompleted,
        isToday,
      });
    }

    return `
      <div class="glass-card mt-6 text-center" style="padding: var(--space-4);">
        <p class="text-dim mb-3" style="font-size: var(--text-xs); text-transform: uppercase; letter-spacing: 0.08em; display:flex; align-items:center; justify-content:center; gap:6px; font-weight:var(--weight-semibold);">
          <span>🔥 Daily Streak Progress</span>
        </p>
        <div style="display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); max-width: 320px; margin: 0 auto;">
          ${items.map(item => {
            let bg = 'var(--bg-interactive)';
            let color = 'var(--text-tertiary)';
            let border = '1px solid var(--border-subtle)';
            if (item.isCompleted) {
              bg = 'var(--correct-bg)';
              color = 'var(--correct)';
              border = '1px solid var(--correct-border)';
            } else if (item.isToday) {
              border = '2px solid var(--text-primary)';
              color = 'var(--text-primary)';
            }
            
            return `
              <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1;">
                <span style="font-size: 10px; color: var(--text-secondary); font-weight: var(--weight-semibold);">${item.dayName}</span>
                <div style="
                  width: 32px; 
                  height: 32px; 
                  border-radius: 50%; 
                  display: flex; 
                  align-items: center; 
                  justify-content: center; 
                  background: ${bg}; 
                  border: ${border};
                  color: ${color};
                  font-size: 14px;
                  font-weight: bold;
                  transition: all var(--duration-fast);
                ">
                  ${item.isCompleted ? '✓' : '•'}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  _renderAnalyticsSection(state) {
    const summary = getAdaptiveSummary();
    const analytics = summary.analytics;
    const fp = state.freeplay;
    const totalAnswered = fp.totalAnswered || 0;
    const accuracy = totalAnswered > 0 ? Math.round((fp.correctCount / totalAnswered) * 100) : 0;

    if (totalAnswered === 0) {
      return `
        <div class="glass-card text-center mt-6" style="padding:var(--space-6);">
          <p style="font-size:var(--text-xl);margin-bottom:var(--space-2);">📊</p>
          <p class="text-dim" style="font-size:var(--text-sm);">
            Start playing Freeplay to see your pattern analytics here.
          </p>
        </div>
      `;
    }

    // Separate tested from untested
    const tested = analytics.filter(p => p.total > 0);
    const untested = analytics.filter(p => p.total === 0);

    return `
      <!-- Overview Stats -->
      <div class="stats-grid mt-6">
        <div class="stat-card">
          <span class="stat-card__value">${accuracy}%</span>
          <span class="stat-card__label">Overall Acc</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__value">${summary.totalPatternsTested}/${PATTERNS.length}</span>
          <span class="stat-card__label">Patterns</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__value">${summary.strongPatterns.length}</span>
          <span class="stat-card__label">Strong</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__value" ${summary.weakPatterns.length > 0 ? 'style="color:var(--incorrect)"' : ''}>${summary.weakPatterns.length}</span>
          <span class="stat-card__label">Weak</span>
        </div>
      </div>

      <!-- By Difficulty -->
      <div class="glass-card mt-4">
        <h3 class="heading-sm mb-3">By Difficulty</h3>
        ${['easy', 'medium', 'hard'].map(d => {
          const stats = fp.byDifficulty?.[d] || { answered: 0, correct: 0 };
          const acc = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;
          return `
            <div class="flex-between mt-2">
              <span class="badge badge--${d}">${d}</span>
              <span class="text-mono" style="font-size:var(--text-sm);">${stats.correct}/${stats.answered} (${acc}%)</span>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Pattern Breakdown -->
      ${tested.length > 0 ? `
        <div class="glass-card mt-4">
          <h3 class="heading-sm mb-4">Pattern Mastery</h3>
          ${tested.map(p => {
            const barClass = p.recentTrend < 0 ? 'pattern-bar__fill--declining'
                           : p.accuracy >= 70 ? 'pattern-bar__fill--strong' 
                           : p.accuracy < 40 ? 'pattern-bar__fill--weak' 
                           : '';
            const trend = p.recentTrend > 0 ? '↑' : p.recentTrend < 0 ? '↓' : '';
            const trendColor = p.recentTrend > 0 ? 'var(--correct)' 
                             : p.recentTrend < 0 ? 'var(--warning)' 
                             : 'var(--text-tertiary)';
            return `
              <div class="pattern-bar">
                <span class="pattern-bar__label">${p.pattern}</span>
                <div class="pattern-bar__track">
                  <div class="pattern-bar__fill ${barClass}" style="width:${Math.max(3, p.accuracy)}%"></div>
                </div>
                <span class="pattern-bar__value">
                  ${p.accuracy}%
                  ${trend ? `<span style="color:${trendColor};margin-left:2px;">${trend}</span>` : ''}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <!-- Weak Patterns -->
      ${summary.weakPatterns.length > 0 ? `
        <div class="glass-card mt-4" style="border-color:var(--incorrect-border);">
          <h3 class="heading-sm mb-2" style="color:var(--incorrect);">Needs Work</h3>
          <p class="text-dim mb-3" style="font-size:var(--text-xs);">
            Patterns where accuracy is currently low (&lt; 60%).
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2);">
            ${summary.weakPatterns.map(p => `
              <span class="badge" style="border-color:var(--incorrect-border);color:var(--incorrect);">${p}</span>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Strong Patterns -->
      ${summary.strongPatterns.length > 0 ? `
        <div class="glass-card mt-4" style="border-color:var(--correct-border);">
          <h3 class="heading-sm mb-2" style="color:var(--correct);">Strong</h3>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2);">
            ${summary.strongPatterns.map(p => `
              <span class="badge" style="border-color:var(--correct-border);color:var(--correct);">${p}</span>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Unexplored Patterns -->
      ${untested.length > 0 ? `
        <div class="glass-card mt-4">
          <h3 class="heading-sm mb-2">Unexplored</h3>
          <p class="text-dim mb-3" style="font-size:var(--text-xs);">
            These patterns will appear naturally in freeplay.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2);">
            ${untested.map(p => `
              <span class="badge">${p.pattern}</span>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  destroy() {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    if (this.unsubscribe) this.unsubscribe();
    this.el = null;
  }
}
