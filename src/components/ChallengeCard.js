import { escapeHTML as esc, markdown as md, icon } from "./ui.js";
import { store } from "../state/store.js";

const formatLabels = {
  complexity: "Time or space complexity",
  ordering: "Order the steps",
  short_answer: "Written answer",
  predict_output: "Predict the output",
  bug_hunt: "Find the bug",
  cloze: "Fill in the blank",
  approach_review: "Review an approach",
};

/** All parts are one answer. A draft survives refresh; score commits exactly once. */
export class ChallengeCard {
  constructor({
    challenge,
    result = null,
    draft = {},
    onDraft,
    onAnswer,
    onNext,
    onAnswerOverride,
    onFocusScroll,
    audit = "",
  }) {
    this.challenge = challenge;
    this.result = result;
    this.draft = structuredClone(draft);
    this.onDraft = onDraft;
    this.onAnswer = onAnswer;
    this.onNext = onNext;
    this.onAnswerOverride = onAnswerOverride;
    this.onFocusScroll = onFocusScroll;
    this.parts = [
      { ...challenge, parts: undefined },
      ...(challenge.parts || []),
    ];
    this.partIndex = Math.min(
      this.result ? this.parts.length - 1 : this.draft.partIndex || 0,
      this.parts.length - 1,
    );
    this.partResults = this.result?.parts || this.draft.partResults || [];
    this.order = this.draft.order || [];
    this.audit = audit;
    this.busy = false;
    this.destroyed = false;
    this.startTime = performance.now();
    this.keydown = (e) => this._key(e);
  }
  get q() {
    return this.parts[this.partIndex];
  }
  get partResult() {
    return this.result
      ? this.result.parts?.[this.partIndex] || this.result
      : this.partResults[this.partIndex];
  }
  render() {
    this.el = document.createElement("article");
    this.el.className = "challenge-card field-card";
    this.el.setAttribute("aria-label", "Algorithm challenge");
    this.el.innerHTML =
      '<p class="visually-hidden" role="status"></p><div class="challenge-content"></div>';
    this.announcement = this.el.firstElementChild;
    this.content = this.el.lastElementChild;
    this._render();
    window.addEventListener("keydown", this.keydown);
    return this.el;
  }
  _render() {
    if (this.destroyed) return;
    const q = this.q,
      result = this.partResult;
    const format = formatLabels[q.type] || "Multiple choice";
    const stage = this.challenge.reviewSourceId
      ? "Review"
      : this.challenge.companySurge ? "Interview" : "";
    this.content.innerHTML = `
      <div class="challenge-eyebrow" tabindex="-1"><span class="eyebrow challenge-format">${stage ? `${stage} · ` : ""}${format}</span>${this.parts.length > 1 ? `<span class="paper-tag">Part ${this.partIndex + 1} / ${this.parts.length}</span>` : ""}</div>
      ${q.title ? `<h2 class="challenge-title">${esc(q.title)}</h2>` : ""}
      <div class="question-narrative">${md(q.narrative)}</div>
      ${this.partIndex === 0 && this.challenge.termHint ? `<details class="term-hint"><summary>Define ${esc(this.challenge.termHint.key)}</summary><p>${esc(this.challenge.termHint.meaning)}</p></details>` : ""}
      <div class="diagram-mount"></div>
      ${q.code_snippet ? this._code(q) : ""}
      <div class="answer-area">${this._answerHTML(q, result)}</div>
      <div class="feedback-area">${result ? this._feedbackHTML(result) : ""}</div>
      <div class="audit-area">${this.audit ? `<div class="insight-box">${md(this.audit)}</div>` : ""}</div>
      ${result ? `<div class="answer-footer"><span class="paper-tag">${esc(q.pattern || this.challenge.pattern)} · ${esc(q.difficulty || this.challenge.difficulty)}</span><button class="btn btn--primary next-question">${this.partIndex < this.parts.length - 1 ? "Next part" : "Next challenge"} ${icon("arrow", 17)}</button></div>` : ""}
    `;
    if (q.treeNodes?.length || q.diagramType) {
      const mount = this.content.querySelector(".diagram-mount");
      import("./VisualDiagram.js")
        .then(({ VisualDiagram }) => {
          if (this.destroyed || !mount.isConnected) return;
          const diagram = new VisualDiagram({
            treeNodes: q.treeNodes,
            diagramType: q.diagramType,
            diagramData: q.diagramData || {},
          });
          mount.innerHTML = diagram._buildHTML();
        })
        .catch(() => {
          if (mount.isConnected) mount.textContent = "Diagram couldn’t load.";
        });
    }
    this._bind();
  }
  _code(q) {
    const lineBug =
      q.type === "bug_hunt" && Number.isInteger(q.correct_line_index);
    return `<div class="code-window"><div class="code-caption"><small>${lineBug ? "Select the line with the bug" : "Code"}</small></div><div class="code-lines">${q.code_snippet
      .split("\n")
      .map((line, i) =>
        lineBug
          ? `<button class="code-line bug-line ${this.partResult && i === q.correct_line_index ? "correct-line" : ""}" data-line="${i}" ${this.partResult ? "disabled" : ""}><span>${i + 1}</span><code>${esc(line) || " "}</code></button>`
          : `<div class="code-line"><span>${i + 1}</span><code>${esc(line) || " "}</code></div>`,
      )
      .join("")}</div></div>`;
  }
  _complexity(q, result) {
    const last = q.options.length - 1;
    const saved = result?.selectedIndex ?? this.draft.complexityIndex;
    const index =
      Number.isInteger(saved) && saved >= 0 && saved <= last
        ? saved
        : Math.floor(last / 2);
    const value = esc(q.options[index]);
    return `
      <label class="complexity-control">
        <span class="input-label">Choose the growth rate</span>
        <span class="complexity-value" aria-hidden="true">${value}</span>
        <input class="complexity-range" type="range" min="0" max="${last}" step="1"
          value="${index}" aria-label="Growth rate" aria-valuetext="${value}" ${result ? "disabled" : ""}>
        <span class="complexity-endpoints" aria-hidden="true">
          <span>${esc(q.options[0])}</span><span>${esc(q.options[last])}</span>
        </span>
      </label>
      ${result ? "" : '<button class="btn btn--primary submit-complexity">Check complexity</button>'}
    `;
  }
  _answerHTML(q, result) {
    if (q.type === "complexity") return this._complexity(q, result);
    if (
      q.type === "short_answer" ||
      (q.type === "predict_output" && !q.options?.length)
    ) {
      return `<label class="input-label">${q.type === "predict_output" ? "What is the output?" : "Write your answer"}<textarea class="answer-textarea written-answer" rows="${q.type === "predict_output" ? 2 : 4}" spellcheck="false" ${result ? "disabled" : ""}>${esc(result?.userAnswer || this.draft.text || "")}</textarea></label>${!result ? '<button class="btn btn--primary submit-written">Check answer</button>' : ""}`;
    }
    if (q.type === "bug_hunt" && Number.isInteger(q.correct_line_index))
      return "";
    if (q.type === "ordering") {
      const ordered = this.order.length
        ? this.order
        : q.options.map((_, i) => i).sort((a, b) => b - a);
      this.order = ordered;
      return `<p class="input-label">Put these steps in order. Use the arrows to move them.</p><ol class="ordering-list">${ordered.map((id, i) => `<li><span class="order-number">${i + 1}</span><span>${md(q.options[id])}</span><div><button data-move="${i}" data-direction="-1" aria-label="Move step ${i + 1} up" ${result || i === 0 ? "disabled" : ""}>↑</button><button data-move="${i}" data-direction="1" aria-label="Move step ${i + 1} down" ${result || i === ordered.length - 1 ? "disabled" : ""}>↓</button></div></li>`).join("")}</ol>${!result ? '<button class="btn btn--primary submit-order">Check the order</button>' : ""}`;
    }
    return `<div class="options-list" role="group" aria-label="Choose your answer">${(
      q.options || []
    )
      .map((opt, i) => {
        const isRight = result && i === q.correct_index,
          isWrong = result && result.selectedIndex === i && !result.correct;
        return `<button class="option-btn ${isRight ? "option-btn--correct" : isWrong ? "option-btn--incorrect" : ""}" data-option="${i}" ${!result ? `aria-keyshortcuts="${i + 1}"` : ""} ${result ? "disabled" : ""}><span class="option-btn__label">${isRight ? "✓" : isWrong ? "×" : i + 1}</span><span class="option-btn__text">${md(opt)}</span></button>`;
      })
      .join("")}</div>`;
  }
  _feedbackHTML(result) {
    const q = this.q;
    return `<div class="answer-feedback ${result.correct ? "answer-feedback--correct" : "answer-feedback--incorrect"}" tabindex="-1" role="group" aria-label="${result.correct ? "Correct" : "Incorrect"}. Answer explanation"><div class="feedback-title">${icon(result.correct ? "check" : "book")}<strong>${result.correct ? "Correct" : "Incorrect"}</strong></div><div>${md(result.feedback || q.explanation || this.challenge.explanation)}</div>${q.pro_tip ? `<p class="field-note"><strong>Field note</strong> ${md(q.pro_tip)}</p>` : ""}</div>
    ${this.partIndex === this.parts.length - 1 && this.result && !result.correct && store.state.settings.apiKey ? '<button class="text-button explain-choice">Ask for a second opinion ↗</button>' : ""}
    ${q.followUp ? `<details class="follow-up"><summary>Follow-up question</summary><p>${md(q.followUp.narrative)}</p><details><summary>Reveal the approach</summary><p>${md(q.followUp.correct_answer || q.followUp.answer)}</p><p>${md(q.followUp.explanation)}</p></details></details>` : ""}`;
  }
  _bind() {
    this.el.querySelectorAll("[data-option]").forEach((btn) =>
      btn.addEventListener("click", (event) =>
        this._submit(
          {
            correct: Number(btn.dataset.option) === this.q.correct_index,
            selectedIndex: Number(btn.dataset.option),
          },
          event.detail === 0,
        ),
      ),
    );
    this.el.querySelectorAll("[data-line]").forEach((btn) =>
      btn.addEventListener("click", (event) =>
        this._submit(
          {
            correct: Number(btn.dataset.line) === this.q.correct_line_index,
            selectedIndex: Number(btn.dataset.line),
          },
          event.detail === 0,
        ),
      ),
    );
    this.el.querySelectorAll("[data-move]").forEach((btn) =>
      btn.addEventListener("click", (event) => {
        const from = Number(btn.dataset.move),
          to = from + Number(btn.dataset.direction);
        [this.order[from], this.order[to]] = [this.order[to], this.order[from]];
        this._saveDraft();
        this._render();
        const row = `[data-move="${to}"]:not(:disabled)`;
        const control =
          this.el.querySelector(`${row}[data-direction="${btn.dataset.direction}"]`) ||
          this.el.querySelector(row);
        if (!control) return;
        control.focus({ preventScroll: true });
        if (event.detail === 0) this.onFocusScroll?.(control);
      }),
    );
    this.el.querySelector(".submit-order")?.addEventListener("click", (event) =>
      this._submit(
        {
          correct: this.order.every((id, i) => id === i),
          selectedIndex: -1,
          order: [...this.order],
        },
        event.detail === 0,
      ),
    );
    const range = this.el.querySelector(".complexity-range");
    range?.addEventListener("input", () => {
      this.draft.complexityIndex = range.valueAsNumber;
      const value = this.q.options[range.valueAsNumber];
      range.setAttribute("aria-valuetext", value);
      this.el.querySelector(".complexity-value").textContent = value;
      this._saveDraft();
    });
    this.el.querySelector(".submit-complexity")?.addEventListener("click", (event) =>
      this._submit(
        {
          correct: range.valueAsNumber === this.q.correct_index,
          selectedIndex: range.valueAsNumber,
        },
        event.detail === 0,
      ),
    );
    this.el.querySelector(".written-answer")?.addEventListener("input", (e) => {
      this.draft.text = e.target.value;
      this._saveDraft();
    });
    this.el
      .querySelector(".submit-written")
      ?.addEventListener("click", (event) => this._written(event.detail === 0));
    this.el
      .querySelector(".next-question")
      ?.addEventListener("click", (event) => this._next(event.detail === 0));
    this.el
      .querySelector(".explain-choice")
      ?.addEventListener("click", () => this._audit());
  }
  _saveDraft() {
    this.onDraft?.({
      ...this.draft,
      partIndex: this.partIndex,
      partResults: this.partResults,
      order: this.order,
    });
  }
  _focusContent(selector) {
    const target = this.el.querySelector(selector);
    if (!target) return;
    target.focus({ preventScroll: true });
    this.onFocusScroll?.(target);
  }
  _submit(result, moveFocus) {
    if (this.partResult || this.destroyed) return;
    result.timeMs = Math.round(performance.now() - this.startTime);
    this.partResults[this.partIndex] = result;
    if (this.partIndex === this.parts.length - 1) {
      this.result = {
        ...result,
        correct: this.partResults.every((r) => r.correct),
        parts: [...this.partResults],
        timeMs: this.partResults.reduce((sum, r) => sum + r.timeMs, 0),
      };
      this.onAnswer?.(this.result);
    } else this._saveDraft();
    this._render();
    if (moveFocus) this._focusContent(".answer-feedback");
    else this.announcement.textContent =
      result.correct ? "Correct. Explanation below." : "Incorrect. Explanation below.";
  }
  async _written(moveFocus) {
    if (this.busy || this.partResult) return;
    const answer = this.el.querySelector(".written-answer").value.trim();
    if (!answer) {
      this.el.querySelector(".written-answer").focus();
      return;
    }
    this.busy = true;
    const btn = this.el.querySelector(".submit-written");
    btn.setAttribute("aria-disabled", "true");
    btn.textContent = "Checking answer…";
    try {
      const { evaluateShortAnswer } = await import("../services/ai.js");
      const result = await evaluateShortAnswer(this.q, answer);
      if (this.destroyed) return;
      if (result.evalFailed)
        this._selfGrade(answer, moveFocus && document.activeElement === btn);
      else
        this._submit(
          {
            correct: result.correct,
            feedback: result.feedback,
            userAnswer: answer,
            selectedIndex: -1,
          },
          moveFocus && document.activeElement === btn,
        );
    } catch {
      if (!this.destroyed)
        this._selfGrade(answer, moveFocus && document.activeElement === btn);
    } finally {
      this.busy = false;
    }
  }
  _selfGrade(answer, moveFocus) {
    const mount = this.el.querySelector(".feedback-area");
    this.el.querySelector(".submit-written")?.remove();
    mount.innerHTML = `<div class="insight-box self-grade" tabindex="-1"><strong>Compare your thinking</strong><p>${store.state.settings.apiKey ? "Automatic grading is unavailable." : "You’re practicing offline."} Read the expected approach and choose honestly. Nothing is scored until you choose.</p><div class="expected-answer">${md(this.q.correct_answer || this.q.explanation)}</div><div class="button-row"><button class="btn btn--primary" data-grade="true">I got the idea</button><button class="btn btn--secondary" data-grade="false">Still learning</button></div></div>`;
    mount.querySelectorAll("[data-grade]").forEach((btn) =>
      btn.addEventListener("click", (event) =>
        this._submit(
          {
            correct: btn.dataset.grade === "true",
            userAnswer: answer,
            selectedIndex: -1,
            selfGraded: true,
          },
          event.detail === 0,
        ),
      ),
    );
    if (moveFocus) this._focusContent(".self-grade");
    else this.announcement.textContent = "Compare your answer with the expected approach below.";
  }
  _next(moveFocus) {
    if (!this.partResult || this.busy || this.destroyed) return;
    if (this.partIndex < this.parts.length - 1) {
      this.partIndex++;
      this.order = [];
      this.draft.text = "";
      delete this.draft.complexityIndex;
      this.startTime = performance.now();
      this._saveDraft();
      this._render();
      this.announcement.textContent = "";
      if (moveFocus) this._focusContent(".challenge-eyebrow");
    } else {
      this.busy = true;
      this.onNext?.();
    }
  }
  _key(e) {
    if (
      this.destroyed ||
      this.busy ||
      document.querySelector("dialog[open]") ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.repeat
    )
      return;
    if (
      this.partResult &&
      [" ", "Enter"].includes(e.key) &&
      (e.target === document.body || e.target.classList?.contains("active-card"))
    ) {
      e.preventDefault();
      this._next(true);
      return;
    }
    const index = Number(e.key) - 1;
    if (!this.partResult && index >= 0 && index < 9)
      this.el.querySelector(`[data-option="${index}"]`)?.click();
  }
  async _audit() {
    if (this.busy) return;
    this.busy = true;
    const button = this.el.querySelector(".explain-choice");
    button.disabled = true;
    button.textContent = "Reviewing the reasoning…";
    try {
      const { analyzeAnswerChoice } = await import("../services/ai.js");
      const answer =
        this.q.options?.[this.partResult.selectedIndex] ||
        this.partResult.userAnswer ||
        "";
      const response = await analyzeAnswerChoice(this.q, answer, false);
      if (this.destroyed) return;
      const analysis =
        response.analysis || response.feedback || String(response);
      this.audit = analysis;
      this.el.querySelector(".audit-area").innerHTML =
        `<div class="insight-box">${md(analysis)}</div><label class="input-label" for="appeal-reason">Think the answer key missed something?</label><textarea id="appeal-reason" class="answer-textarea" rows="2" placeholder="Explain your reasoning…"></textarea><button class="btn btn--secondary appeal-answer">Submit reasoning for review</button>`;
      this.el
        .querySelector(".appeal-answer")
        .addEventListener("click", () => this._appeal(answer));
    } catch {
      if (!this.destroyed) {
        button.disabled = false;
        button.textContent = "Couldn’t connect. Try again";
      }
    } finally {
      this.busy = false;
    }
  }
  async _appeal(answer) {
    const reasoning = this.el.querySelector("#appeal-reason").value.trim();
    if (!reasoning || this.busy) return;
    this.busy = true;
    const button = this.el.querySelector(".appeal-answer");
    button.disabled = true;
    button.textContent = "Checking your reasoning…";
    try {
      const { analyzeAnswerChoice } = await import("../services/ai.js");
      const response = await analyzeAnswerChoice(
        this.q,
        answer,
        false,
        true,
        reasoning,
      );
      if (this.destroyed) return;
      this.audit = response.analysis || response.feedback || "Review complete.";
      if (
        response.userIsActuallyRight === true &&
        this.partResults
          .filter((_, i) => i !== this.partIndex)
          .every((r) => r.correct)
      )
        this.onAnswerOverride?.(this.audit);
      else {
        this.el.querySelector(".audit-area").innerHTML =
          `<div class="insight-box">${md(this.audit)}</div>`;
      }
    } catch {
      if (!this.destroyed) {
        button.disabled = false;
        button.textContent = "Couldn’t connect. Try again";
      }
    } finally {
      this.busy = false;
    }
  }
  deactivate() {
    this.destroyed = true;
    window.removeEventListener("keydown", this.keydown);
  }
  destroy() {
    this.deactivate();
    this.el?.remove();
  }
}
