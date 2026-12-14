import { LessonVisualizer } from "./LessonVisualizer.js";
import { markdown as md, escapeHTML as esc, icon } from "./ui.js";
export class LessonCard {
  constructor({ challenge, onNext }) {
    this.challenge = challenge;
    this.onNext = onNext;
  }
  render() {
    const q = this.challenge,
      p = q.lessonPayload || {};
    this.el = document.createElement("article");
    this.el.className = "field-card lesson-card";
    const continueButton = this.onNext
      ? `<button class="btn btn--primary lesson-continue">Start practice ${icon("arrow", 17)}</button>`
      : "";
    this.el.innerHTML = `
      <div class="challenge-eyebrow"><span class="eyebrow">${icon("book", 16)} Field guide</span></div>
      <h2 class="challenge-title">${esc(q.title.replace("Masterclass: ", ""))}</h2>
      <p class="lesson-intro">${md(q.narrative || q.description)}</p>
      ${continueButton}
      <div class="lesson-visualizer-mount"></div>
      <div class="lesson-intuition">${md(p.coreIntuition)}</div>
      ${p.whenToUse?.length ? `<h3>When to reach for it</h3><ul>${p.whenToUse.map((x) => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
      <details class="lesson-blueprint">
        <summary>A recipe to remember</summary>
        <ol class="lesson-recipe">${(p.recipeSteps || []).map((x) => `<li>${md(x.replace(/^\d+\.\s*/, ""))}</li>`).join("")}</ol>
      </details>
      ${p.codeTemplate ? `<details class="lesson-blueprint"><summary>Open the code notebook</summary><pre><code>${esc(p.codeTemplate)}</code></pre></details>` : ""}
      <details class="lesson-blueprint">
        <summary>Common things to watch for</summary>
        <ul>${(p.pitfalls || []).map((x) => `<li>${md(x)}</li>`).join("")}</ul>
      </details>
      <p class="complexity-note">${esc(p.complexityNote || "")}</p>
      ${continueButton}
    `;
    this.visualizer = new LessonVisualizer({ payload: p });
    this.el
      .querySelector(".lesson-visualizer-mount")
      .append(this.visualizer.render());
    this.el.querySelectorAll(".lesson-continue").forEach((button) =>
      button.addEventListener("click", () => this.onNext()),
    );
    return this.el;
  }
  deactivate() {
    this.visualizer?.stop();
  }
  destroy() {
    this.visualizer?.destroy();
    this.el?.remove();
  }
}
