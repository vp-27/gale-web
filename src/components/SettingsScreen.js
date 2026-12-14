import { store } from "../state/store.js";
import { escapeHTML as esc, icon, toast } from "./ui.js";
export class SettingsScreen {
  render() {
    this.el = document.createElement("section");
    this.el.className = "notebook-page";
    this._render();
    this.offlineListener = () => this._offlineStatus();
    window.addEventListener("gale-offline-state", this.offlineListener);
    return this.el;
  }
  _render() {
    const s = store.state.settings;
    this.el.innerHTML = `<h1>Settings</h1>${store.persistenceError ? `<p class="storage-alert" role="alert">${esc(store.persistenceError)}</p>` : ""}<div class="settings-grid"><section class="field-card"><h2>Offline practice</h2><p id="offline-status" role="status"></p><small>Install G.A.L.E from your browser’s menu for a full-screen practice space. On iPhone, use Share → Add to Home Screen.</small></section><section class="field-card"><h2>Appearance</h2><p>Quant and Terminal use their own dark palettes.</p><div class="theme-options">${["system", "light", "dark"].map((theme) => `<button class="btn ${s.themePreference === theme ? "btn--primary" : "btn--secondary"}" data-theme="${theme}" aria-pressed="${s.themePreference === theme}">${theme === "system" ? "System" : theme === "light" ? "Light" : "Dark"}</button>`).join("")}</div><label class="check-setting"><input type="checkbox" id="reduced-motion" ${s.reducedMotion ? "checked" : ""}> Reduce motion</label></section><section class="field-card"><h2>Gemini <span class="paper-tag">Optional</span></h2><p>The entire game works offline. Add your own Gemini key for written-answer feedback, fresh questions, and second opinions.</p><label class="input-label" for="api-key">Gemini API key</label><input class="input-field" id="api-key" type="password" autocomplete="off" spellcheck="false" placeholder="Your key stays on this device"><div class="button-row"><button class="btn btn--primary" id="save-key">Save key</button><button class="btn btn--secondary" id="test-key">Test connection</button>${s.apiKey ? '<button class="text-button" id="clear-key">Remove</button>' : ""}</div><p class="key-status" role="status">${s.apiKey ? "A key is saved on this device." : "No key needed to get started."}</p><small>Requests go directly to Google. Your key is kept in browser storage and excluded from exported saves. <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Get a key ↗</a></small></section><section class="field-card"><h2>Save data</h2><p>Back up your progress or bring it to another browser. Imports replace progress and keep the key already on this device.</p><div class="button-row"><button class="btn btn--primary" id="export-save">${icon("book", 17)} Export save</button><button class="btn btn--secondary" id="import-save">Import save</button></div><input id="save-file" type="file" accept=".gale,.json,.txt" hidden><details class="transfer-code"><summary>Use a save code instead</summary><label class="input-label" for="save-code">GALE save code</label><textarea class="answer-textarea" id="save-code" rows="3" spellcheck="false"></textarea><div class="button-row"><button class="btn btn--secondary" id="copy-code">Copy my code</button><button class="btn btn--secondary" id="load-code">Load this code</button></div></details><p class="import-status" role="status"></p></section><section class="field-card reset-card"><h2>Reset progress</h2><p>Start your progress over. Your preferences and API key will stay.</p><button class="text-button" id="reset-progress">Reset my progress…</button></section></div>`;
    this._offlineStatus();
    this.el.querySelector("#api-key").value = s.apiKey;
    this.el.querySelectorAll("[data-theme]").forEach((btn) =>
      btn.addEventListener("click", () => {
        store.update({ settings: { themePreference: btn.dataset.theme } });
        this.el.querySelectorAll("[data-theme]").forEach((option) => {
          const selected = option === btn;
          option.setAttribute("aria-pressed", String(selected));
          option.classList.toggle("btn--primary", selected);
          option.classList.toggle("btn--secondary", !selected);
        });
      }),
    );
    this.el
      .querySelector("#reduced-motion")
      .addEventListener("change", (e) =>
        store.update({ settings: { reducedMotion: e.target.checked } }),
      );
    this.el.querySelector("#save-key").addEventListener("click", () => {
      store.update({
        settings: { apiKey: this.el.querySelector("#api-key").value.trim() },
      });
      toast("Thinking companion updated.");
      this._render();
    });
    this.el.querySelector("#clear-key")?.addEventListener("click", () => {
      store.update({ settings: { apiKey: "" } });
      this._render();
    });
    this.el.querySelector("#test-key").addEventListener("click", async (e) => {
      const key = this.el.querySelector("#api-key").value.trim(),
        status = this.el.querySelector(".key-status"),
        btn = e.currentTarget;
      btn.disabled = true;
      status.textContent = "Checking the connection…";
      try {
        const { testAPIKey } = await import("../services/ai.js");
        await testAPIKey(key);
        status.textContent = "Connected. Save the key when you’re ready.";
      } catch (err) {
        status.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });
    this.el.querySelector("#export-save").addEventListener("click", () => {
      const blob = new Blob([store.exportSave()], {
          type: "text/plain;charset=utf-8",
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = "gale-notebook.gale";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Your notebook is ready to keep.");
    });
    const load = (text) => {
      try {
        if (
          !confirm(
            "Replace this device’s progress with this save? Export your current notebook first if you want to keep it.",
          )
        )
          return;
        store.importSave(text);
        toast("Notebook restored.");
        this._render();
      } catch (err) {
        this.el.querySelector(".import-status").textContent =
          `Couldn’t load that notebook: ${err.message}`;
      }
    };
    this.el
      .querySelector("#import-save")
      .addEventListener("click", () =>
        this.el.querySelector("#save-file").click(),
      );
    this.el
      .querySelector("#save-file")
      .addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5e6) {
          this.el.querySelector(".import-status").textContent =
            "That save is too large.";
          return;
        }
        load(await file.text());
      });
    this.el
      .querySelector("#load-code")
      .addEventListener("click", () =>
        load(this.el.querySelector("#save-code").value),
      );
    this.el.querySelector("#copy-code").addEventListener("click", async () => {
      const text = store.exportSave();
      try {
        await navigator.clipboard.writeText(text);
        toast("Save code copied.");
      } catch {
        const input = this.el.querySelector("#save-code");
        input.value = text;
        input.select();
        toast("Select and copy the code from the box.");
      }
    });
    this.el.querySelector("#reset-progress").addEventListener("click", () => {
      if (
        confirm(
          "Reset all progress, reviews, streaks, and offers? This cannot be undone.",
        )
      ) {
        store.reset();
        toast("A fresh start. Your settings are kept.");
        this._render();
      }
    });
  }
  _offlineStatus() {
    const status = this.el?.querySelector("#offline-status");
    if (!status) return;
    const state = document.documentElement.dataset.offlineState;
    status.textContent =
      {
        ready:
          "Ready for offline practice. Your game can open without a connection.",
        installing: "Preparing your offline practice space…",
        unsupported:
          "Offline installation isn’t available in this browser. Open G.A.L.E in Safari or Chrome to install it.",
        development:
          "Offline installation is available in the installed edition.",
        failed:
          "Offline installation couldn’t finish. Keep a connection and try opening G.A.L.E again.",
      }[state] || "Practice anywhere, at your own pace.";
  }
  destroy() {
    window.removeEventListener("gale-offline-state", this.offlineListener);
    this.el?.remove();
  }
}
