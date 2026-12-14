/** Stable identities for concepts; mastery is shown separately by the accuracy label. */
export const PATTERN_ICONS = {
  big_o: '<path d="M3 3v18h18M6 17c6-1 9-5 12-12"/><path d="m14 5 4-1 1 4"/>',
  hash_map:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m10 7-2 10m8-10-2 10M7 10h11M6 14h11"/>',
  two_pointers:
    '<path d="M10 8H3m4-4L3 8l4 4m7 4h7m-4-4 4 4-4 4M10 5v14m4-14v14"/>',
  sliding_window:
    '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M7 6v12m5-12v12m5-12v12"/><rect x="7" y="4" width="10" height="16" rx="2" fill="currentColor" fill-opacity=".12"/>',
  binary_search:
    '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M6 10h8m-4-4v8"/>',
  stack_queue:
    '<rect x="5" y="3" width="14" height="4" rx="1"/><rect x="5" y="10" width="14" height="4" rx="1"/><rect x="5" y="17" width="14" height="4" rx="1"/>',
  linked_list:
    '<rect x="1" y="8" width="6" height="8" rx="2"/><rect x="17" y="8" width="6" height="8" rx="2"/><path d="M7 12h10m-3-3 3 3-3 3"/>',
  tree_traversal:
    '<circle cx="12" cy="4" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="3" cy="20" r="2"/><circle cx="9" cy="20" r="2"/><path d="m11 6-4 4m6-4 4 4M5 14l-2 4m4-4 2 4"/>',
  trie: '<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v4H5v4m7-4h7v4"/><rect x="2" y="15" width="6" height="6" rx="1"/><rect x="16" y="15" width="6" height="6" rx="1"/><path d="M4 18h2m12-1v2h2"/>',
  graph:
    '<path d="m6 7 11-1M6 9l4 9m8-10-6 10"/><circle cx="5" cy="7" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="11" cy="20" r="3"/>',
  union_find:
    '<rect x="1" y="4" width="8" height="16" rx="4"/><rect x="15" y="4" width="8" height="16" rx="4"/><circle cx="5" cy="9" r="1"/><circle cx="19" cy="15" r="1"/><path d="M7 12h10m-3-3 3 3-3 3"/>',
  topological_sort:
    '<rect x="1" y="10" width="5" height="5" rx="1"/><rect x="10" y="2" width="5" height="5" rx="1"/><rect x="18" y="17" width="5" height="5" rx="1"/><path d="m6 11 4-4m-3 0h3v3m5-3 5 10m-3-1 3 1 1-3M6 14l12 5"/>',
  dynamic_programming:
    '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/><path d="M9 9h6v6H9Z" fill="currentColor" fill-opacity=".25"/>',
  greedy:
    '<circle cx="12" cy="12" r="9"/><path d="m13 5-6 8h5l-1 6 6-8h-5z" fill="currentColor" fill-opacity=".15"/>',
  sorting: '<path d="M4 19V9m5 10V6m5 13V3m4 11 3 4 2-4m-2 4V4"/>',
  heap: '<path d="m12 3-9 17h18Z"/><path d="M7 13h10m-5-7v14m-5-7 5 7 5-7"/>',
  backtracking:
    '<path d="M5 20V8a4 4 0 0 1 8 0v8a4 4 0 0 0 8 0v-3M2 17l3 3 3-3m10-7 3 3 2-3"/>',
  divide_conquer:
    '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="1" y="16" width="8" height="6" rx="1"/><rect x="15" y="16" width="8" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
  bit_manipulation:
    '<rect x="2" y="3" width="20" height="18" rx="3"/><rect x="6" y="8" width="4" height="8" rx="2"/><path d="m14 10 2-2v8m-2 0h4"/>',
  intervals:
    '<path d="M3 5v4m0-2h11m0-2v4M9 11v4m0-2h12m0-2v4M5 17v4m0-2h12m0-2v4"/>',
  math_geometry:
    '<path d="M3 20 11 4l10 16ZM3 20h18M11 4v16"/><circle cx="15" cy="9" r="5" fill="var(--bg-card)"/><path d="M13 9h4m-2-2v4"/>',
  system_design:
    '<rect x="2" y="2" width="8" height="6" rx="1"/><rect x="14" y="16" width="8" height="6" rx="1"/><rect x="2" y="16" width="8" height="6" rx="1"/><path d="M6 8v4h12v4m-12-4v4m0-11h.01M6 19h.01m12 0h.01"/>',
  general:
    '<path d="M4 4h6a2 2 0 1 1 4 0h6v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 1 0-4Z"/>',
};
const aliases = {
  bigo: "big_o",
  hashmap: "hash_map",
  hashtable: "hash_map",
  twopointers: "two_pointers",
  slidingwindow: "sliding_window",
  binarysearch: "binary_search",
  stackqueue: "stack_queue",
  stack: "stack_queue",
  queue: "stack_queue",
  linkedlist: "linked_list",
  treetraversal: "tree_traversal",
  trie: "trie",
  graphbfsdfs: "graph",
  graph: "graph",
  bfs: "graph",
  dfs: "graph",
  unionfind: "union_find",
  topologicalsort: "topological_sort",
  dynamicprogramming: "dynamic_programming",
  dp: "dynamic_programming",
  greedy: "greedy",
  sorting: "sorting",
  heappriorityqueue: "heap",
  heap: "heap",
  priorityqueue: "heap",
  backtracking: "backtracking",
  divideandconquer: "divide_conquer",
  bitmanipulation: "bit_manipulation",
  intervals: "intervals",
  mathgeometry: "math_geometry",
  systemdesign: "system_design",
};
export function patternIconId(pattern) {
  const key = String(pattern || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return Object.hasOwn(aliases, key) ? aliases[key] : "general";
}
export function patternIcon(pattern, size = 25) {
  const id = patternIconId(pattern);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-pattern-icon="${id}">${PATTERN_ICONS[id]}</svg>`;
}
