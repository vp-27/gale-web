import { escapeHTML as esc, markdown as md } from "./ui.js";
export class LessonVisualizer {
  constructor({ payload, onStepChange }) {
    this.payload = payload;
    this.steps = payload?.steps || [];
    this.index = 0;
    this.onStepChange = onStepChange;
    this.timer = null;
  }
  render() {
    this.el = document.createElement("div");
    this.el.className = "visualizer-panel";
    if (!this.steps.length) {
      this.el.hidden = true;
      return this.el;
    }
    this.el.innerHTML = `
      <p class="visualizer-top"></p>
      <div class="visualizer-controls" role="group" aria-label="Visualization steps">
        <button data-control="prev" aria-label="Previous visualization step">← Back</button>
        <button data-control="play">▷ Play</button>
        <button data-control="next" aria-label="Next visualization step">Next →</button>
      </div>
      <div class="visualizer-canvas"></div>
      <p class="visualizer-state"></p>
      <p class="visualizer-annotation" aria-live="polite"></p>
    `;
    [this.prev, this.play, this.next] = this.el.querySelectorAll("[data-control]");
    this.prev.addEventListener("click", () => this.go(this.index - 1));
    this.next.addEventListener("click", () => this.go(this.index + 1));
    this.play.addEventListener("click", () => this.togglePlay());
    this._render();
    return this.el;
  }
  _render() {
    const step = this.steps[this.index];
    this.el.querySelector(".visualizer-top").textContent = `Step ${this.index + 1} of ${this.steps.length}`;
    this.el.querySelector(".visualizer-canvas").innerHTML = this._canvas(step);
    const stateLabels = { hash_map: "Map", graph: "Queue", intervals: "Merged" };
    const stateLabel = stateLabels[this.payload.visualizerType] || "Stack";
    const items = step.stackItems ? `${stateLabel}: [${step.stackItems.join(", ")}]. ` : "";
    this.el.querySelector(".visualizer-state").textContent = items + (step.stateSummary || "");
    this.el.querySelector(".visualizer-annotation").innerHTML = md(step.annotation);

    const first = this.index === 0;
    const last = this.index === this.steps.length - 1;
    const prevFocused = document.activeElement === this.prev;
    const nextFocused = document.activeElement === this.next;
    this.prev.disabled = first;
    this.next.disabled = last;
    if (first && prevFocused) this.next.focus({ preventScroll: true });
    if (last && nextFocused) this.prev.focus({ preventScroll: true });
    this.play.disabled = this.steps.length < 2;
    this.play.textContent = this.timer ? "Ⅱ Pause" : "▷ Play";
  }
  togglePlay() {
    if (this.timer) {
      this.stop();
    } else {
      if (this.index === this.steps.length - 1) this.index = 0;
      this.timer = setInterval(() => {
        this.index++;
        if (this.index === this.steps.length - 1) this.stop();
        this._render();
      }, 2400);
    }
    this._render();
  }
  go(index) {
    this.stop();
    this.index = Math.max(0, Math.min(this.steps.length - 1, index));
    this._render();
    this.onStepChange?.(this.steps[this.index]);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.play) this.play.textContent = "▷ Play";
  }
  _canvas(step) {
    const p = this.payload,
      type = p.visualizerType;
    if (type === "complexity")
      return `<div class="big-o-bars">${["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"].map((label, i) => `<div class="${i <= this.index ? "highlight" : ""}"><i style="height:${[12, 25, 47, 73, 104][i]}px"></i><small>${label}</small><small>${p.arrayItems[i]} ${p.arrayItems[i] === 1 ? "step" : "steps"}</small></div>`).join("")}</div>`;
    if (type === "graph" || type === "tree_traversal")
      return this._graph(step, type === "tree_traversal");
    if (type === "intervals") {
      const max = Math.max(...p.intervals.flat());
      return `<div class="interval-viz">${p.intervals.map(([start, end], i) => `<div style="margin-left:${(start / max) * 80}%;width:${((end - start) / max) * 80 + 8}%;${step.highlightIndices?.includes(i) ? "border-color:var(--accent);background:var(--accent-soft);" : ""}">${start}–${end}</div>`).join("")}</div>`;
    }
    const values =
      type === "dp_table"
        ? (p.arrayItems || []).map((_, i) => step.dpValues?.[i] ?? "·")
        : p.arrayItems || [];
    return `<div class="array-viz">${values
      .map((value, i) => {
        const labels = [];
        if (step.leftIndex === i)
          labels.push(type === "hash_map" || type === "dp_table" ? "i" : "L");
        if (step.rightIndex === i) labels.push("R");
        if (step.midIndex === i) labels.push("mid");
        const highlight =
          step.highlightIndices?.includes(i) ||
          step.leftIndex === i ||
          step.rightIndex === i ||
          step.midIndex === i ||
          (type === "sliding_window" &&
            i >= step.leftIndex &&
            i <= step.rightIndex);
        return `<div><div class="array-label">${labels.join(", ")}${labels.length ? " ↓" : ""}</div><div class="array-cell ${highlight ? "highlight" : ""}">${esc(value)}</div><small>${type === "dp_table" ? "dp[" + i + "]" : i}${type === "linked_list" && i < values.length - 1 ? " →" : ""}</small></div>`;
      })
      .join("")}</div>`;
  }
  _graph(step, tree) {
    const p = this.payload,
      nodes = tree ? p.treeNodes || p.arrayItems : p.arrayItems;
    const position = (i) => {
      if (tree) {
        const level = Math.floor(Math.log2(i + 1));
        return [
          (360 / 2 ** level) * (i - (2 ** level - 1) + 0.5),
          22 + level * 52,
        ];
      }
      const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
      return [180 + 110 * Math.cos(angle), 85 + 65 * Math.sin(angle)];
    };
    const edges = tree
      ? nodes.flatMap((_, i) =>
          [2 * i + 1, 2 * i + 2]
            .filter((j) => j < nodes.length && nodes[j] !== null)
            .map((j) => [i, j]),
        )
      : p.edges || [];
    const connections = edges
      .map(([a, b]) => {
        const [x1, y1] = position(a),
          [x2, y2] = position(b);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border-medium)" stroke-width="2"/>`;
      })
      .join("");
    return `<svg width="100%" viewBox="0 0 360 180" aria-label="${tree ? "Tree" : "Graph"} with active node ${esc(step.treeActiveNode)}">${connections}${nodes
      .map((value, i) => {
        if (value === null) return "";
        const [x, y] = position(i),
          active = step.treeActiveNode === (tree ? value : i),
          visited = step.treeVisitedNodes?.includes(tree ? value : i);
        return `<g><circle cx="${x}" cy="${y}" r="16" fill="${active ? "var(--accent)" : visited ? "var(--accent-soft)" : "var(--bg-card)"}" stroke="${visited ? "var(--accent)" : "var(--border-medium)"}" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="${active ? "var(--text-on-accent)" : "var(--text-primary)"}">${esc(value)}</text></g>`;
      })
      .join("")}</svg>`;
  }
  destroy() {
    this.stop();
    this.el?.remove();
    this.el = null;
  }
}
