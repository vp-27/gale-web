/**
 * VisualDiagram Component
 * Dynamic SVG & DOM renderer for LeetCode-style Binary Tree, BST, and Graph Data Structure Diagrams.
 */

export class VisualDiagram {
  constructor({
    treeNodes = [],
    diagramType = "binary_tree",
    diagramData = {},
    zone = null,
  }) {
    this.treeNodes = treeNodes;
    this.diagramType = diagramType;
    this.diagramData = diagramData || {};
    this.zone = zone;
    this.el = null;
  }

  render() {
    this.el = document.createElement("div");
    this.el.className = "visual-diagram-container mt-2 mb-3";
    this.el.innerHTML = this._buildHTML();
    return this.el;
  }

  _buildHTML() {
    if (this.diagramType === "array_pointers") {
      const data = this.diagramData;
      const items = Array.isArray(data.array) ? data.array : [];
      return `<div class="array-viz question-array">${items
        .map((value, i) => {
          const labels = ["left", "mid", "right"].filter(
            (key) => Number(data[key]) === i,
          );
          return `<div><div class="array-label">${labels.map((key) => this._escapeHTML(key)).join(", ")}${labels.length ? " ↓" : ""}</div><div class="array-cell ${labels.length ? "highlight" : ""}">${this._escapeHTML(value)}</div><small>${i}</small></div>`;
        })
        .join("")}</div>`;
    }
    if (!this.treeNodes || this.treeNodes.length === 0) return "";

    const nodes = this.treeNodes;
    const count = nodes.length;
    let totalLevels = 1;
    let capacity = 1;
    while (capacity < count) {
      totalLevels++;
      capacity = (capacity << 1) | 1;
    }
    totalLevels = Math.min(Math.max(totalLevels, 1), 4);

    const width = 420;
    const height = totalLevels <= 2 ? 150 : totalLevels === 3 ? 210 : 270;
    const nodeRadius = totalLevels >= 4 ? 14 : totalLevels === 3 ? 17 : 19;
    const topPadding = 32;
    const bottomPadding = 32;
    const usableHeight = height - topPadding - bottomPadding;
    const levelHeight =
      totalLevels === 1 ? 0 : usableHeight / (totalLevels - 1);

    const nodePosition = (index) => {
      if (index < 0) return { x: 0, y: 0 };
      const level = Math.floor(Math.log2(index + 1));
      const levelStartIdx = (1 << level) - 1;
      const posInLevel = index - levelStartIdx;
      const totalInLevel = 1 << level;

      const xStep = width / totalInLevel;
      const x = (posInLevel + 0.5) * xStep;
      const y =
        totalLevels === 1
          ? topPadding + usableHeight / 2
          : topPadding + level * levelHeight;

      return { x, y };
    };

    // 1. Generate Connecting Branch Lines
    let edgesSvg = "";
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i] === null || nodes[i] === undefined) continue;
      const parent = nodePosition(i);

      // Left child (2i + 1)
      const leftIdx = 2 * i + 1;
      if (
        leftIdx < nodes.length &&
        nodes[leftIdx] !== null &&
        nodes[leftIdx] !== undefined
      ) {
        const left = nodePosition(leftIdx);
        edgesSvg += `
          <line x1="${parent.x.toFixed(1)}" y1="${parent.y.toFixed(1)}" 
                x2="${left.x.toFixed(1)}" y2="${left.y.toFixed(1)}" 
                stroke="var(--zone-accent, #3b82f6)" 
                stroke-width="2.5" 
                stroke-linecap="round" />
        `;
      }

      // Right child (2i + 2)
      const rightIdx = 2 * i + 2;
      if (
        rightIdx < nodes.length &&
        nodes[rightIdx] !== null &&
        nodes[rightIdx] !== undefined
      ) {
        const right = nodePosition(rightIdx);
        edgesSvg += `
          <line x1="${parent.x.toFixed(1)}" y1="${parent.y.toFixed(1)}" 
                x2="${right.x.toFixed(1)}" y2="${right.y.toFixed(1)}" 
                stroke="var(--zone-accent, #3b82f6)" 
                stroke-width="2.5" 
                stroke-linecap="round" />
        `;
      }
    }

    // 2. Generate Node Circles and Text inside SVG
    let nodesSvg = "";
    for (let i = 0; i < nodes.length; i++) {
      const val = nodes[i];
      if (val === null || val === undefined) continue;
      const pos = nodePosition(i);
      const annotation =
        this.diagramData[String(i)] || this.diagramData[String(val)];

      let annotationSvg = "";
      if (annotation) {
        const annWidth = Math.max(String(annotation).length * 7 + 10, 24);
        const annHeight = 16;
        const annX = pos.x - annWidth / 2;
        const annY = pos.y - nodeRadius - annHeight - 3;
        annotationSvg = `
          <rect x="${annX.toFixed(1)}" y="${annY.toFixed(1)}" width="${annWidth}" height="${annHeight}" rx="4" style="rx:var(--chip-radius)" fill="var(--zone-accent, #3b82f6)" />
          <text x="${pos.x.toFixed(1)}" y="${(annY + 11).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono, monospace)" font-size="9" font-weight="bold" fill="var(--text-on-accent, #ffffff)">${this._escapeHTML(String(annotation))}</text>
        `;
      }

      nodesSvg += `
        <g class="tree-node-group">
          ${annotationSvg}
          <circle cx="${pos.x.toFixed(1)}" cy="${pos.y.toFixed(1)}" r="${nodeRadius}" 
                  fill="var(--bg-surface, #ffffff)" 
                  stroke="var(--zone-accent, #3b82f6)" 
                  stroke-width="2.5" 
                  style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));" />
          <text x="${pos.x.toFixed(1)}" y="${(pos.y + 1).toFixed(1)}" 
                text-anchor="middle" 
                dominant-baseline="central" 
                font-family="var(--font-mono, monospace)" 
                font-size="${nodeRadius > 15 ? 13 : 11}" 
                font-weight="bold" 
                fill="var(--text-primary, #000000)">
            ${this._escapeHTML(String(val))}
          </text>
        </g>
      `;
    }

    const typeLabel =
      this.diagramType === "bst"
        ? "BINARY SEARCH TREE"
        : this.diagramType === "graph"
          ? "GRAPH TOPOLOGY"
          : "BINARY TREE STRUCTURE";

    return `
      <div class="diagram-header" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:6px;font-size:10px;font-family:var(--font-mono);font-weight:bold;color:var(--zone-accent, #3b82f6);letter-spacing:0.05em;">
          <span>🌲</span>
          <span>${typeLabel}</span>
        </div>
      </div>
      <div class="tree-canvas-container" style="position:relative;width:100%;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:var(--option-radius);overflow:hidden;padding:8px 0;display:flex;justify-content:center;box-sizing:border-box;">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:100%;height:auto;display:block;">
          ${edgesSvg}
          ${nodesSvg}
        </svg>
      </div>
    `;
  }

  _escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}
