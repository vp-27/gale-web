import { store, localDay } from "../state/store.js";
import { GameEngine } from "../services/engine.js";
import {
  RULES,
  masteryCount,
  levelForZone,
  levelTitle,
  formatComp,
} from "../services/progression.js";
import { WORLDS } from "../services/worlds.js";
import { COMPANIES } from "../services/companies.js";
import { ChallengeCard } from "./ChallengeCard.js";
import { LessonCard } from "./LessonCard.js";
import { escapeHTML as esc, icon } from "./ui.js";

/** A continuous feed: retain recent answered posts while the active card is saved atomically. */
export class FreeplayScreen {
  constructor() {
    this.engine = new GameEngine();
    this.posts = [];
    this.advancing = false;
  }
  render() {
    this.el = document.createElement("div");
    this.el.className = "expedition-screen";
    this.engine.start();
    this._render();
    this.unsubscribe = store.subscribe(() => this._updateProgress());
    this.storageListener = (event) => {
      if (event.key === "gale_state") {
        store.refreshFromStorage();
        this._render();
      }
    };
    window.addEventListener("storage", this.storageListener);
    this.scrollListener = () => {
      if (this.scrollFrame) return;
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = null;
        this._updatePinnedStatus();
        this._continueOnScroll();
      });
    };
    window.addEventListener("scroll", this.scrollListener, { passive: true });
    this.resizeListener = () => this._updatePinnedStatus();
    window.addEventListener("resize", this.resizeListener);
    return this.el;
  }
  _render() {
    this.continuation = null;
    for (const post of this.posts) post.card?.destroy();
    this.posts = [];
    this.el.innerHTML = `
      <header class="practice-header">
        <div class="practice-heading">
          <div>
            <p class="practice-location"></p>
            <h1 class="practice-title"></h1>
          </div>
          <div class="daily-progress">
            <span class="daily-goal">Daily goal <strong class="session-count"></strong></span>
            <span class="daily-streak">${icon("flame", 16)}<span class="streak-value"></span></span>
          </div>
        </div>
        <div class="practice-progress">
          <details class="progress-panel">
            <summary>
              <span class="mastery-label">Zone mastery</span>
              <strong class="mastery-value"></strong>
              ${icon("chevronDown", 14)}
              <progress class="practice-meter mastery-meter" aria-hidden="true"></progress>
            </summary>
            <p class="mastery-help"></p>
          </details>
          <details class="progress-panel">
            <summary>
              <span>Recruiter interest</span>
              <strong class="recruiter-value"></strong>
              ${icon("chevronDown", 14)}
              <progress class="practice-meter recruiter-meter" max="100" aria-hidden="true"></progress>
            </summary>
            <p class="recruiter-caption"></p>
          </details>
        </div>
        <div class="game-notice" role="status"></div>
      </header>
      <div class="practice-status-trigger" aria-hidden="true"></div>
      <div class="practice-status" aria-hidden="true">
        <div class="practice-status-content">
          <div class="pinned-zone">
            <strong class="pinned-zone-name"></strong>
            <span class="pinned-mastery"></span>
          </div>
          <div class="pinned-recruiter">
            <span>Recruiter interest</span>
            <strong class="pinned-recruiter-value"></strong>
            <progress class="practice-meter pinned-recruiter-meter" max="100"></progress>
          </div>
        </div>
      </div>
      <section class="card-feed" aria-label="Practice feed"></section>
    `;
    this.statusTrigger = this.el.querySelector(".practice-status-trigger");
    this.pinnedStatus = this.el.querySelector(".practice-status");
    this._mountCurrent(false);
    this._updateProgress();
    this._updatePinnedStatus();
  }
  _updatePinnedStatus() {
    const triggerTop = this.statusTrigger.getBoundingClientRect().top;
    const statusTop = this.pinnedStatus.getBoundingClientRect().top;
    this.pinnedStatus.classList.toggle("is-pinned", triggerTop < statusTop);
  }
  _continueOnScroll() {
    const y = Math.max(0, window.scrollY);
    const down = y > this.lastScrollY;
    this.lastScrollY = y;
    if (!down || !this.continuation || this.advancing || this.card?.busy)
      return;
    const focused = document.activeElement;
    if (
      document.querySelector("dialog[open]") ||
      (this.el.contains(focused) && focused.matches("input, textarea, select"))
    )
      return;
    const viewport = window.visualViewport;
    const viewportBottom = viewport
      ? viewport.offsetTop + viewport.height
      : window.innerHeight;
    const navTop = document
      .querySelector(".mobile-bottom-nav")
      ?.getBoundingClientRect().top;
    const bottom =
      navTop > 0 ? Math.min(navTop, viewportBottom) : viewportBottom;
    const rect = this.continuation.getBoundingClientRect();
    if (rect.top <= bottom - 64) this._advance(true);
  }
  _mountCurrent(scroll) {
    const s = store.state,
      g = s.game,
      current = g.current;
    const entry = document.createElement("section");
    entry.className = "feed-entry";
    // Preserve a post's original materials when the player enters another zone.
    entry.dataset.zoneTheme = WORLDS[g.zoneIndex].theme;
    entry.setAttribute(
      "aria-label",
      `Practice card ${s.freeplay.totalAnswered + 1}`,
    );
    entry.innerHTML = '<div class="active-card" tabindex="-1"></div>';
    const mount = entry.querySelector(".active-card");
    const token = current?.token;
    let card;
    const next = () => {
      if (store.state.game.current?.token !== token) return;
      this._advance(false);
    };
    if (current?.kind === "question") {
      card = new ChallengeCard({
        challenge: current.challenge,
        result: current.result,
        draft: current.draft,
        audit: current.audit,
        onDraft: (draft) => this.engine.draft(draft, token),
        onAnswer: (result) => {
          this.engine.answer(result, token);
          this._showContinuation();
        },
        onNext: next,
        onFocusScroll: (target) => {
          target.scrollIntoView({ block: "nearest", behavior: "instant" });
          this.lastScrollY = Math.max(0, window.scrollY);
        },
        onAnswerOverride: (audit) => {
          this.engine.audit(audit);
          this.engine.appeal();
          this._replaceActive();
        },
      });
      mount.append(card.render());
      if (g.interview) {
        const company = COMPANIES[g.interview.company],
          banner = document.createElement("div");
        banner.className = "interview-banner";
        banner.innerHTML = `<img src="${company.logoUrl}" alt="" width="22" height="22"><strong>${esc(company.companyName)} interview</strong><span>Round ${Math.min(g.interview.results.length + (current.result ? 0 : 1), g.interview.rounds)} / ${g.interview.rounds}</span>`;
        mount.prepend(banner);
      }
    } else if (current?.kind === "lesson") {
      card = new LessonCard({ challenge: current.challenge, onNext: next });
      mount.append(card.render());
    } else mount.innerHTML = this._eventHTML(current, s);
    mount.querySelectorAll("[data-action]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (this.advancing || store.state.game.current?.token !== token) return;
        const action = btn.dataset.action;
        if (action === "accept") this.engine.acceptOffer();
        else if (action === "decline") this.engine.declineOffer();
        else this.engine.advance();
        this._appendAfterTransition();
      }),
    );
    this.el.querySelector(".card-feed").append(entry);
    this.posts.push({ entry, card, token });
    this.card = card;
    this._showContinuation();
    if (scroll) {
      cancelAnimationFrame(this.focusFrame);
      this.focusFrame = requestAnimationFrame(() => {
        if (!entry.isConnected || !this.el.isConnected) return;
        entry.querySelector(".active-card").focus({ preventScroll: true });
        entry.scrollIntoView({
          behavior:
            store.state.settings.reducedMotion ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          block: "start",
        });
      });
    }
    this.engine.warm?.();
  }
  _replaceActive() {
    const old = this.posts.pop();
    old?.card?.destroy();
    old?.entry.remove();
    this.continuation = null;
    this._mountCurrent(false);
  }
  _showContinuation() {
    const current = store.state.game.current;
    const post = this.posts.at(-1);
    if (
      this.continuation ||
      current?.token !== post?.token ||
      current?.kind !== "question" ||
      !current.result
    )
      return;
    this.lastScrollY = Math.max(0, window.scrollY);
    this.continuation = document.createElement("div");
    this.continuation.className = "feed-continuation";
    this.continuation.innerHTML =
      '<span>Scroll to continue</span><span aria-hidden="true">↓</span>';
    post.entry.append(this.continuation);
  }
  _advance(fromScroll) {
    const current = store.state.game.current;
    if (
      this.advancing ||
      !current ||
      current.token !== this.posts.at(-1)?.token ||
      current.kind === "offer" ||
      (current.kind === "question" && !current.result)
    )
      return;
    this.advancing = true;
    this.engine.advance(current.token);
    if (store.state.game.current?.token !== current.token)
      this._appendAfterTransition(fromScroll);
    else this.advancing = false;
  }
  _appendAfterTransition(fromScroll = false) {
    const previous = this.posts.at(-1);
    previous?.card?.deactivate?.();
    previous?.entry.classList.add("past-entry");
    previous?.entry
      .querySelectorAll("button,textarea,input")
      .forEach((control) => {
        control.disabled = true;
      });
    if (this.continuation) {
      this.continuation.replaceChildren();
      this.continuation.setAttribute("aria-hidden", "true");
      this.continuation = null;
    }
    this._mountCurrent(!fromScroll);
    this._updateProgress();
    // Keep at most five live posts. One spacer retains the scroll position of older posts.
    if (this.posts.length > 5) {
      const old = this.posts.shift(),
        height = old.entry.getBoundingClientRect().height,
        gap = parseFloat(getComputedStyle(old.entry.parentElement).rowGap);
      let spacer = this.el.querySelector(".feed-history-space");
      if (spacer) {
        spacer.style.height = `${parseFloat(spacer.style.height) + height + gap}px`;
        old.card?.destroy();
        old.entry.remove();
      } else {
        spacer = document.createElement("div");
        spacer.style.height = `${height}px`;
        spacer.className = "feed-history-space";
        old.card?.destroy();
        old.entry.replaceWith(spacer);
      }
    }
    this.advancing = false;
  }
  _eventHTML(c, state) {
    if (!c) return "";
    if (c.kind === "offer") {
      const company = COMPANIES[c.company];
      return `<article class="field-card event-card offer-card"><img class="offer-company-logo" src="${company.logoUrl}" alt="${esc(company.companyName)}"><p class="eyebrow">A NOTE FROM ${esc(company.companyName.toUpperCase())}</p><h2>Interview invitation.</h2><p>Pass this interview to earn a career offer.</p><div class="offer-spec"><span>${c.rounds} round${c.rounds > 1 ? "s" : ""}</span><span>L${levelForZone(state.game.zoneIndex)} · ${levelTitle(levelForZone(state.game.zoneIndex))}</span><span>${c.rounds === 3 ? "2 of 3 to pass" : "Every round counts"}</span></div><button class="btn btn--primary btn--block" data-action="accept">Take the interview ${icon("arrow", 17)}</button><button class="text-button" data-action="decline">Keep cooking · aim for a higher tier</button><small>Your interest stays. Another invitation can arrive after 3 practice questions.</small></article>`;
    }
    if (c.kind === "interview_result") {
      const r = c.result,
        company = COMPANIES[r.company];
      return `<article class="field-card event-card"><div class="event-symbol">${r.passed ? "✷" : "↻"}</div><h2>${r.passed ? "You got the offer." : "Interview complete."}</h2><p>${esc(company.companyName)} · ${r.results.filter(Boolean).length} / ${r.results.length} rounds correct</p>${r.offer ? `<div class="landed-offer"><span>${levelTitle(r.offer.level)} L${r.offer.level}</span><strong>${formatComp(r.offer.totalCompK)}</strong><small>Illustrative annual total compensation · game offer</small></div>` : "<p>Take what you learned back to practice. There will be more doors.</p>"}<button class="btn btn--primary btn--block" data-action="continue">Back to practice ${icon("arrow", 17)}</button></article>`;
    }
    const summary = c.summary;
    return `<article class="field-card event-card summary-card"><div class="event-symbol">✺</div><h2>Session complete.</h2><p>Your daily streak is saved.</p><div class="summary-stats"><div><strong>${summary.correct}<small>/${summary.total}</small></strong><span>correct</span></div><div><strong>${summary.streak}<small> day${summary.streak === 1 ? "" : "s"}</small></strong><span>${summary.extended ? "streak extended" : "streak kept"}</span></div></div><div class="summary-patterns">${Object.entries(
      summary.patterns,
    )
      .map(
        ([pattern, tally]) =>
          `<div><span>${esc(pattern)}</span><strong>${tally.correct} / ${tally.total}</strong></div>`,
      )
      .join(
        "",
      )}</div>${summary.weakest ? `<div class="insight-box">A little extra practice with <strong>${esc(summary.weakest)}</strong> could go a long way. We’ll bring it back for you.</div>` : ""}<button class="btn btn--primary btn--block" data-action="continue">Continue practicing ${icon("arrow", 17)}</button><p class="session-finish-note">You can stop here and pick up later.</p></article>`;
  }
  _updateProgress() {
    if (!this.el) return;
    const { game, streak } = store.state;
    const zone = game.zoneIndex;
    const isFinalZone = zone === WORLDS.length - 1;
    const goal = RULES.sessionLength;
    const completedToday = streak.lastPlayedDate === localDay();
    const total = completedToday ? goal : Math.min(goal, game.session.total);
    this.el.querySelector(".practice-location").textContent = `Zone ${zone + 1} of ${WORLDS.length}`;
    this.el.querySelector(".practice-title").textContent = WORLDS[zone].name;
    const sessionCount = this.el.querySelector(".session-count");
    sessionCount.textContent = `${total}/${goal}`;
    sessionCount.parentElement.classList.toggle("is-complete", completedToday);
    this.el.querySelector(".streak-value").textContent = streak.current
      ? `${streak.current}-day streak`
      : "No streak yet";

    const recentAnswers = Math.min(game.zoneResults.length, RULES.masteryWindow);
    const target = isFinalZone ? recentAnswers : RULES.masteryRequired;
    const correct = Math.min(masteryCount(game.zoneResults), target);
    const masteryLabel = isFinalZone ? "Recent accuracy" : "Zone mastery";
    const masteryValue = target ? `${correct}/${target}` : "—";
    this.el.querySelector(".mastery-label").textContent = masteryLabel;
    this.el.querySelector(".mastery-value").textContent = masteryValue;
    const masteryMeter = this.el.querySelector(".mastery-meter");
    masteryMeter.max = target || 1;
    masteryMeter.value = correct;
    this.el.querySelector(".mastery-help").textContent = isFinalZone
      ? "Terminal is the final zone. This tracks how many of your last eight answers in Terminal were correct."
      : "Get six of your last eight questions right to unlock the next zone.";

    const interest = `${game.interest}%`;
    this.el.querySelector(".recruiter-value").textContent = interest;
    this.el.querySelector(".recruiter-meter").value = game.interest;
    this.pinnedStatus.querySelector(".pinned-zone-name").textContent = WORLDS[zone].name;
    this.pinnedStatus.querySelector(".pinned-mastery").textContent =
      `${isFinalZone ? "Accuracy" : "Mastery"} ${masteryValue}`;
    this.pinnedStatus.querySelector(".pinned-recruiter-value").textContent = interest;
    this.pinnedStatus.querySelector(".pinned-recruiter-meter").value = game.interest;
    this.el.querySelector(".recruiter-caption").textContent = game.interview
      ? game.interview.decision ? "Interview result ready." : "Interview in progress."
      : game.current?.kind === "offer"
        ? "Interview invitation ready."
        : game.cooldown > 0
          ? `${game.cooldown} more practice answer${game.cooldown === 1 ? "" : "s"} before the next invite.`
          : "Invites are possible above 50% and guaranteed at 100%.";
    this.el.querySelector(".game-notice").textContent =
      game.notice ||
      (game.rusty ? "Warming up again. Two correct answers will shake off the rust." : "");
  }
  destroy() {
    this.engine.stop?.();
    for (const post of this.posts) post.card?.destroy();
    this.unsubscribe?.();
    window.removeEventListener("storage", this.storageListener);
    window.removeEventListener("scroll", this.scrollListener);
    window.removeEventListener("resize", this.resizeListener);
    cancelAnimationFrame(this.scrollFrame);
    cancelAnimationFrame(this.focusFrame);
    this.el?.remove();
  }
}
