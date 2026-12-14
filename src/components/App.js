import { store } from "../state/store.js";
import { Navigation } from "./Navigation.js";
import { FreeplayScreen } from "./FreeplayScreen.js";
import { WORLDS, sceneSVG } from "../services/worlds.js";
import { lessonFor, QUESTIONS, LESSONS } from "../services/content.js";
import { LessonCard } from "./LessonCard.js";
import {
  countDueReviews,
  levelForZone,
  levelTitle,
  formatComp,
} from "../services/progression.js";
import { COMPANIES } from "../services/companies.js";
import { escapeHTML as esc, icon } from "./ui.js";
import { patternIcon } from "./patternIcons.js";

export class App {
  constructor(root) {
    this.root = root;
  }
  init() {
    this.root.innerHTML =
      '<a href="#main-content" class="skip-link">Skip to content</a><div class="app-layout"><div id="nav-mount"></div><div class="app-workspace"><main id="main-content" tabindex="-1"></main></div></div>';
    this.nav = new Navigation({
      onNavigate: (route, options) => this.navigate(route, options),
      onHelp: () => this.help(),
      onMenu: () => this.menu(),
    });
    const { sidebar, bottom } = this.nav.render();
    this.root.querySelector("#nav-mount").append(sidebar);
    this.root.append(bottom);
    this.content = this.root.querySelector("main");
    this.keydown = (e) => {
      if (
        e.key === "?" &&
        !/INPUT|TEXTAREA/.test(e.target.tagName) &&
        !document.querySelector("dialog[open]")
      )
        this.help();
    };
    window.addEventListener("keydown", this.keydown);
    this.navigate("freeplay");
  }
  navigate(route, { focusReviews = false } = {}) {
    this.screen?.destroy();
    this.screen = null;
    this.content.replaceChildren();
    document.documentElement.dataset.page = route;
    this.nav.setActiveTab(route);
    if (route === "freeplay") {
      this.screen = new FreeplayScreen();
      this.content.append(this.screen.render());
    } else if (route === "settings") this._settings();
    else if (route === "journey") this._journey();
    else this._skills();
    const reviewHeading = focusReviews && this.content.querySelector("#reviews");
    if (!reviewHeading) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    requestAnimationFrame(() => {
      if (!reviewHeading.isConnected) return;
      reviewHeading.focus({ preventScroll: true });
      const nav = this.root.querySelector("#nav-mount");
      const headerHeight =
        getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
      const top =
        window.scrollY + reviewHeading.getBoundingClientRect().top - headerHeight - 16;
      window.scrollTo({ top, behavior: "instant" });
    });
  }
  async _settings() {
    const pending = document.createElement("p");
    pending.className = "page-intro";
    pending.setAttribute("role", "status");
    pending.textContent = "Loading settings…";
    this.content.append(pending);
    try {
      const { SettingsScreen } = await import("./SettingsScreen.js");
      if (!pending.isConnected) return;
      this.screen = new SettingsScreen();
      pending.replaceWith(this.screen.render());
    } catch {
      if (pending.isConnected) pending.textContent = "Settings couldn’t load. Try reopening the app.";
    }
  }
  _journey() {
    const { freeplay, game } = store.state;
    const { bestOffer, offerHistory, zoneIndex } = game;
    const career = bestOffer ? `${levelTitle(bestOffer.level)} L${bestOffer.level}` : "Intern";
    const offers = [...offerHistory].reverse().map((offer) => {
      const company = COMPANIES[offer.company];
      return `<div><img src="${company?.logoUrl || "/icon.png"}" alt="" width="30" height="30"><span><strong>${esc(company?.companyName || offer.company)}</strong><small>${levelTitle(offer.level)} L${offer.level}</small></span><strong>${formatComp(offer.totalCompK)}</strong></div>`;
    }).join("");
    const worlds = WORLDS.map((world, index) => {
      const current = index === zoneIndex;
      const explored = index <= Math.max(zoneIndex, freeplay.bestZone);
      return `<article data-zone-theme="${world.theme}" class="journey-world ${current ? "is-current" : ""} ${explored ? "" : "is-unexplored"}">
        <div class="postcard-top"><span>Zone ${index + 1}</span><span>${current ? "Current zone" : explored ? "Explored" : "Locked"}</span></div>
        ${sceneSVG(index)}
        <div class="journey-world-content">
          <h2>${esc(world.place)}</h2>
          <p>${esc(world.description)}</p>
        </div>
        <div class="journey-world-foot"><span>${esc(world.topics)}</span><span>Interviews at L${levelForZone(index)}</span></div>
      </article>`;
    }).join("");
    this.content.innerHTML = `
      <section class="notebook-page">
        <h1>Journey</h1>
        <p class="page-intro">Get six of your last eight questions right to unlock the next zone.</p>
        <section class="career-notebook" aria-labelledby="offers-heading">
          <div class="career-summary">
            <div><span class="career-label">Career level</span><strong>${career}</strong></div>
            <div><h2 id="offers-heading">Your offers</h2><span>${bestOffer ? `${formatComp(bestOffer.totalCompK)} best offer` : "No offers yet"}</span></div>
          </div>
          ${offers ? `<details class="offer-history"><summary>Offer history (${offerHistory.length})</summary><div class="offer-collection">${offers}</div><small>Compensation figures are illustrative game rewards.</small></details>` : ""}
        </section>
        <div class="world-grid">${worlds}</div>
      </section>`;
  }
  _skills() {
    const s = store.state,
      stats = Object.create(null);
    for (const entry of s.freeplay.history) {
      const p = entry.pattern || "General";
      stats[p] ||= { total: 0, correct: 0 };
      stats[p].total++;
      stats[p].correct += Number(entry.correct);
    }
    const patterns = [
      ...new Set([
        ...Object.values(QUESTIONS)
          .flat()
          .map((q) => q.pattern),
        ...LESSONS.map((lesson) => lesson.pattern),
        ...Object.keys(stats),
      ]),
    ].sort();
    const due = countDueReviews(s);
    const reviewLabel = due ? `${due} ${due === 1 ? "review" : "reviews"} due` : "No reviews due";
    this.content.innerHTML = `<section class="notebook-page"><h1>Skill notebook</h1><div class="notebook-stats"><div><strong>${s.freeplay.totalAnswered}</strong><span>questions answered</span></div><div><strong>${s.freeplay.totalAnswered ? Math.round((s.freeplay.correctCount / s.freeplay.totalAnswered) * 100) : 0}%</strong><span>all-time accuracy</span></div></div><div class="review-explainer field-card"><div class="review-heading"><h2 id="reviews" tabindex="-1">Spaced review</h2><span class="paper-tag">${reviewLabel}</span></div><p>Missed questions return after 5 more answers, then after 1 day and 3 days when you get them right. Your practice brings due reviews back automatically.</p><button class="btn btn--secondary" id="back-to-review">Continue practice ${icon("arrow", 16)}</button></div><h2 class="section-heading">Practice by pattern</h2><div class="skill-grid">${patterns
      .map((pattern) => {
        const tally = stats[pattern] || { total: 0, correct: 0 },
          accuracy = tally.total
            ? Math.round((tally.correct / tally.total) * 100)
            : 0;
        return `<article class="skill-card"><div><span class="skill-symbol">${patternIcon(pattern)}</span><span class="paper-tag">${tally.total ? accuracy + "% accuracy" : "Unpracticed"}</span></div><h3>${esc(pattern)}</h3><div class="skill-track"><span style="width:${accuracy}%"></span></div><div class="skill-card-foot"><span>${tally.correct} / ${tally.total} correct</span>${lessonFor(pattern) ? `<button class="text-button" data-lesson="${esc(pattern)}">Field guide ↗</button>` : ""}</div></article>`;
      })
      .join("")}</div></section>`;
    this.content
      .querySelector("#back-to-review")
      .addEventListener("click", () => this.navigate("freeplay"));
    this.content
      .querySelectorAll("[data-lesson]")
      .forEach((btn) =>
        btn.addEventListener("click", () => this._lesson(btn.dataset.lesson)),
      );
  }
  _dialog(label) {
    this.dialog?.close();
    this.dialog?.remove();
    this.modalCard?.destroy();
    const dialog = document.createElement("dialog");
    dialog.className = "field-dialog";
    dialog.setAttribute("aria-label", label);
    dialog.innerHTML = `<button class="dialog-close" aria-label="Close">${icon("close")}</button><div class="dialog-content"></div>`;
    document.body.append(dialog);
    this.dialog = dialog;
    dialog
      .querySelector(".dialog-close")
      .addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      this.modalCard?.destroy();
      this.modalCard = null;
      dialog.remove();
      if (this.dialog === dialog) this.dialog = null;
    });
    return dialog;
  }
  _lesson(pattern) {
    const lesson = lessonFor(pattern);
    if (!lesson) return;
    const dialog = this._dialog(`${pattern} field guide`);
    this.modalCard = new LessonCard({
      challenge: lesson,
    });
    dialog.querySelector(".dialog-content").append(this.modalCard.render());
    dialog.showModal();
  }
  menu() {
    const dialog = this._dialog("More options");
    dialog.classList.add("mobile-menu-sheet");
    dialog.querySelector(".dialog-content").innerHTML =
      `<section class="field-card"><h2 class="menu-title">More</h2><nav class="sheet-nav" aria-label="More options"><button data-menu-route="settings">${icon("settings")}<span>Settings</span>${icon("arrow", 16)}</button><button id="sheet-help">${icon("help")}<span>Field guide</span>${icon("arrow", 16)}</button></nav></section>`;
    dialog.querySelector("[data-menu-route]").addEventListener("click", () => {
      dialog.close();
      this.navigate("settings");
    });
    dialog.querySelector("#sheet-help").addEventListener("click", () => {
      dialog.close();
      this.help();
    });
    dialog.showModal();
  }
  help() {
    const dialog = this._dialog("How G.A.L.E works");
    dialog.querySelector(".dialog-content").innerHTML =
      `<article class="field-card help-guide"><h2>How GALE works</h2><ol><li><strong>Finish ten questions for your daily streak.</strong><span>Lessons and invitations don’t count toward the ten.</span></li><li><strong>Unlock new zones.</strong><span>Get six of your last eight right to explore a new zone. Struggling brings you back a step to rebuild.</span></li><li><strong>Review missed questions.</strong><span>Missed questions return after five cards, then tomorrow and three days later. Field guides help when a pattern isn’t clicking.</span></li><li><strong>Earn interview offers.</strong><span>Correct answers attract recruiters. Accept an invitation for up to three interview rounds. Passing earns a career offer.</span></li></ol><p class="insight-box">Practice works without an API key. Written answers use self-grading offline. Add a Gemini key in Settings for a thinking companion.</p><p class="keyboard-guide"><kbd>1</kbd>–<kbd>4</kbd> choose · <kbd>Space</kbd> continue when the page has focus · <kbd>?</kbd> this guide</p><button class="btn btn--primary btn--block" id="close-guide">Got it</button></article>`;
    dialog
      .querySelector("#close-guide")
      .addEventListener("click", () => dialog.close());
    dialog.showModal();
  }
}
