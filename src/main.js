import "./styles/fonts.css";
import "./styles/reset.css";
import "./styles/variables.css";
import "./styles/main.css";
import "./styles/zones.css";
import { App } from "./components/App.js";
import { store } from "./state/store.js";
import { WORLDS } from "./services/worlds.js";
const media = window.matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const s = store.state.settings;
  document.documentElement.dataset.theme =
    s.themePreference === "system"
      ? media.matches
        ? "dark"
        : "light"
      : s.themePreference;
  document.documentElement.dataset.reducedMotion = String(s.reducedMotion);
  document.documentElement.dataset.world =
    WORLDS[store.state.game.zoneIndex].theme;
  document
    .querySelector("#themeColor")
    ?.setAttribute(
      "content",
      getComputedStyle(document.documentElement)
        .getPropertyValue("--bg-primary")
        .trim(),
    );
}
applyTheme();
store.subscribe(applyTheme);
media.addEventListener("change", applyTheme);
const boot = () => {
  const root = document.getElementById("app");
  if (root) {
    const app = new App(root);
    app.init();
  }
};
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", boot);
else boot();
function offlineState(state) {
  document.documentElement.dataset.offlineState = state;
  window.dispatchEvent(new Event("gale-offline-state"));
}
offlineState(
  !import.meta.env.PROD
    ? "development"
    : "serviceWorker" in navigator
      ? "installing"
      : "unsupported",
);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      navigator.serviceWorker.ready.then(() => offlineState("ready"));
      const offerUpdate = () => {
        if (
          !registration.waiting ||
          !navigator.serviceWorker.controller ||
          document.querySelector(".update-notice")
        )
          return;
        const notice = document.createElement("div");
        notice.className = "update-notice";
        notice.setAttribute("role", "status");
        notice.innerHTML =
          'A fresh edition is ready. <button class="btn btn--primary">Update</button>';
        notice
          .querySelector("button")
          .addEventListener("click", () =>
            registration.waiting?.postMessage({ type: "SKIP_WAITING" }),
          );
        document.body.append(notice);
      };
      offerUpdate();
      registration.addEventListener("updatefound", () =>
        registration.installing?.addEventListener("statechange", offerUpdate),
      );
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!reloading && document.querySelector(".update-notice")) {
          reloading = true;
          location.reload();
        }
      });
    } catch (error) {
      offlineState("failed");
      console.warn("Offline installation unavailable:", error.message);
    }
  });
}
