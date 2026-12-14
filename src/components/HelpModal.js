/**
 * HelpModal Component
 * Interactive guide & walkthrough explaining G.A.L.E, Zones, Interview Surges,
 * Masterclasses, Elo ratings, and keyboard shortcuts.
 */

export class HelpModal {
  constructor({ onClose } = {}) {
    this.onClose = onClose;
    this.el = null;
    this._handleKeyDown = this._onKeyDown.bind(this);
  }

  render() {
    this.el = document.createElement("div");
    this.el.className = "help-modal-backdrop";
    this.el.style.cssText = "position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;box-sizing:border-box;animation:fadeIn 0.2s ease-out;";

    this.el.innerHTML = `
      <div class="help-modal-card" style="max-width:540px;width:100%;max-height:90vh;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,0.5), var(--shadow-md);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
        
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--border-subtle);background:var(--bg-elevated);">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:22px;">💡</span>
            <div>
              <h2 style="font-family:var(--font-mono);font-size:14px;font-weight:800;letter-spacing:0.05em;color:var(--text-primary);margin:0;">
                G.A.L.E QUICK START GUIDE
              </h2>
              <p style="font-size:11px;color:var(--text-secondary);margin:2px 0 0 0;">Gamified Algorithmic Learning Engine</p>
            </div>
          </div>
          <button class="nav-icon-btn" id="helpModalCloseBtn" title="Close (Esc)">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>


        <!-- Scrollable Content -->
        <div style="padding:20px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;font-size:13px;line-height:1.6;color:var(--text-secondary);">
          
          <!-- Mission -->
          <div style="background:var(--bg-elevated);border-left:3px solid var(--zone-accent, #3b82f6);border-radius:8px;padding:12px 14px;">
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:bold;color:var(--zone-accent, #3b82f6);letter-spacing:0.05em;margin-bottom:4px;">
              🎯 THE OBJECTIVE
            </div>
            <p style="margin:0;color:var(--text-primary);font-size:12px;">
              Build rapid algorithmic intuition for <strong>New Grad & NeetCode 150</strong> interview patterns without boring rote memorization. Solve rapid-fire scenarios, trace edge cases, and level up your engineering Elo.
            </p>
          </div>

          <!-- Key Features Grid -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            
            <div style="background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;">
              <div style="font-size:14px;margin-bottom:4px;color:var(--text-primary);">⛰️ <strong>Zone Climbs</strong></div>
              <p style="font-size:11px;margin:0;color:var(--text-secondary);line-height:1.4;">
                Progress through 6 escalating altitudes: <strong>Product → Data → Cloud → AI Chat → Quant → Terminal</strong>.
              </p>
            </div>

            <div style="background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;">
              <div style="font-size:14px;margin-bottom:4px;color:var(--text-primary);">🏢 <strong>Interview Surges</strong></div>
              <p style="font-size:11px;margin:0;color:var(--text-secondary);line-height:1.4;">
                Real technical rounds from 22 top companies (Meta, Google, Citadel, OpenAI) with multi-part follow-ups.
              </p>
            </div>

            <div style="background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;">
              <div style="font-size:14px;margin-bottom:4px;color:var(--text-primary);">🌲 <strong>Masterclasses</strong></div>
              <p style="font-size:11px;margin:0;color:var(--text-secondary);line-height:1.4;">
                Stuck on a concept? Step-by-step visualizers and blueprint recipes trigger dynamically to teach the core pattern.
              </p>
            </div>

            <div style="background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;">
              <div style="font-size:14px;margin-bottom:4px;color:var(--text-primary);">💼 <strong>Career Elo Ladder</strong></div>
              <p style="font-size:11px;margin:0;color:var(--text-secondary);line-height:1.4;">
                Track your rating from <strong>Intern (k)</strong> all the way to <strong>Staff L6 (k+)</strong>.
              </p>
            </div>

          </div>

          <!-- Keyboard Shortcuts -->
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:bold;color:var(--text-primary);letter-spacing:0.05em;margin-bottom:8px;">
              ⌨️ DESKTOP KEYBOARD CONTROLS
            </div>
            <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;font-family:var(--font-mono);font-size:11px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">1 - 4</span>
                <span>or</span>
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">A - D</span>
                <span style="color:var(--text-secondary);font-size:10px;">Select Choice</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">Space</span>
                <span>/</span>
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">Enter</span>
                <span style="color:var(--text-secondary);font-size:10px;">Next / Submit</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">← / →</span>
                <span style="color:var(--text-secondary);font-size:10px;">Complexity Slider</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);padding:2px 8px;border-radius:4px;font-weight:bold;color:var(--text-primary);">?</span>
                <span style="color:var(--text-secondary);font-size:10px;">Toggle This Guide</span>
              </div>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div style="padding:12px 20px;border-top:1px solid var(--border-subtle);background:var(--bg-elevated);display:flex;align-items:center;justify-content:flex-end;">
          <button class="btn btn--primary" id="helpModalGotItBtn" style="font-size:12px;padding:8px 24px;font-family:var(--font-mono);font-weight:bold;">
            GOT IT, LET'S PLAY →
          </button>
        </div>

      </div>
    `;

    this._attachListeners();
    window.addEventListener("keydown", this._handleKeyDown);
    return this.el;
  }

  _attachListeners() {
    this.el.querySelector("#helpModalCloseBtn")?.addEventListener("click", () => this.close());
    this.el.querySelector("#helpModalGotItBtn")?.addEventListener("click", () => this.close());

    // Click outside backdrop to close
    this.el.addEventListener("click", (e) => {
      if (e.target === this.el) {
        this.close();
      }
    });
  }

  _onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      this.close();
    }
  }

  close() {
    window.removeEventListener("keydown", this._handleKeyDown);
    if (this.el && this.el.parentNode) {
      this.el.style.opacity = "0";
      this.el.style.transition = "opacity 0.15s ease-out";
      setTimeout(() => {
        this.el?.remove();
        if (this.onClose) this.onClose();
      }, 150);
    }
  }
}
