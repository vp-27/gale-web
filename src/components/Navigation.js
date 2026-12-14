import { store } from "../state/store.js";
import { countDueReviews } from "../services/progression.js";
import { WORLDS, sceneSVG } from "../services/worlds.js";
import { icon } from "./ui.js";

const routes = [
  ["freeplay", "play", "Practice"],
  ["journey", "map", "Journey"],
  ["skills", "book", "Notebook"],
];

export class Navigation {
  constructor({ onNavigate, onHelp, onMenu }) {
    this.activeTab = "freeplay";
    this.onNavigate = onNavigate;
    this.onHelp = onHelp;
    this.onMenu = onMenu;
  }

  render() {
    this.sidebar = document.createElement("aside");
    this.sidebar.className = "app-sidebar";
    this.sidebar.innerHTML = `
      <a href="#practice" class="brand" aria-label="G.A.L.E — Gamified Algorithmic Learning Engine, home" title="Gamified Algorithmic Learning Engine">
        <img class="brand-mark" src="/gale-code-mark.svg" width="44" height="44" alt="">
        <span class="brand-wordmark" aria-hidden="true">G.A.L.E</span>
      </a>
      <div class="mobile-top-tools">
        <span class="connection-state" role="status"></span>
        <button class="mobile-menu-button" aria-label="Open navigation and settings">•••</button>
      </div>
      <nav class="sidebar-nav" aria-label="Main navigation">${this._links(false)}</nav>
      <div class="sidebar-bottom">
        <button class="sidebar-link" data-route="settings">${icon("settings")}<span>Settings</span></button>
        <button class="sidebar-link" id="help-button">${icon("help")}<span>Field guide</span></button>
        <span class="connection-state" role="status"></span>
      </div>
    `;
    this.bottom = document.createElement("nav");
    this.bottom.className = "mobile-bottom-nav";
    this.bottom.setAttribute("aria-label", "Mobile navigation");
    this.bottom.innerHTML = this._links(true);

    this.sidebar.querySelector(".brand").addEventListener("click", (event) => {
      event.preventDefault();
      this.onNavigate("freeplay");
    });
    this.sidebar
      .querySelector(".mobile-menu-button")
      .addEventListener("click", this.onMenu);
    this.sidebar
      .querySelector("#help-button")
      .addEventListener("click", this.onHelp);
    this.buttons = [
      ...this.sidebar.querySelectorAll("[data-route]"),
      ...this.bottom.querySelectorAll("[data-route]"),
    ];
    for (const button of this.buttons) {
      button.addEventListener("click", () => {
        const route = button.dataset.route;
        this.onNavigate(route, {
          focusReviews: route === "skills" && countDueReviews(store.state) > 0,
        });
      });
    }
    this.unsubscribe = store.subscribe(() => this.update());
    this.updateConnection = () => this.update();
    window.addEventListener("online", this.updateConnection);
    window.addEventListener("offline", this.updateConnection);
    window.addEventListener("focus", this.updateConnection);
    this.update();
    return { sidebar: this.sidebar, bottom: this.bottom };
  }

  _links(mobile) {
    return routes
      .map(([route, glyph, label]) => {
        const illustrated = route === "journey" && !mobile;
        const decoration = illustrated
          ? '<span class="journey-nav-art" aria-hidden="true"></span>'
          : icon(glyph, mobile ? 21 : 19);
        const badge = route === "skills"
          ? '<span class="nav-review-count" hidden aria-hidden="true"></span>'
          : "";
        return `<button data-route="${route}" class="${mobile ? "mobile-tab" : "sidebar-link"}${illustrated ? " journey-link" : ""}">${illustrated ? `<span>${label}</span>${decoration}` : `${decoration}<span>${label}</span>`}${badge}</button>`;
      })
      .join("");
  }

  setActiveTab(tab) {
    this.activeTab = tab;
    this.update();
  }

  update() {
    const state = store.state;
    const due = countDueReviews(state);
    for (const button of this.buttons) {
      const active = button.dataset.route === this.activeTab;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");

      const badge = button.querySelector(".nav-review-count");
      if (badge) {
        badge.hidden = due === 0;
        badge.textContent = due;
        button.setAttribute("aria-label", due
          ? `Notebook, ${due} ${due === 1 ? "review" : "reviews"} due`
          : "Notebook");
      }
    }
    const zone = state.game.zoneIndex;
    if (zone !== this.illustratedZone) {
      const art = this.sidebar.querySelector(".journey-nav-art");
      art.dataset.zoneTheme = WORLDS[zone].theme;
      art.innerHTML = sceneSVG(zone);
      this.illustratedZone = zone;
    }
    const status = store.persistenceError ? "Save issue" : navigator.onLine ? "" : "Offline";
    this.sidebar.querySelectorAll(".connection-state").forEach((label) => {
      if (label.textContent !== status) label.textContent = status;
      label.title = store.persistenceError || "";
    });
  }

  destroy() {
    this.unsubscribe?.();
    window.removeEventListener("online", this.updateConnection);
    window.removeEventListener("offline", this.updateConnection);
    window.removeEventListener("focus", this.updateConnection);
    this.sidebar.remove();
    this.bottom.remove();
  }
}
