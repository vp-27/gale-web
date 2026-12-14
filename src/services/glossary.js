/** Matches question text only, so a hint never points at a particular answer option. */
export const TERMS = [
  [
    "O(n log n)",
    ["o(n log n)", "o(nlogn)"],
    "About n × log n steps; what good sorting costs.",
  ],
  [
    "O(n²)",
    ["o(n²)", "o(n^2)", "o(n*n)"],
    "The work grows with n × n, like comparing every pair.",
  ],
  [
    "O(log n)",
    ["o(log n)", "o(logn)"],
    "Work grows slowly: each step cuts the problem in half.",
  ],
  [
    "O(1)",
    ["o(1)"],
    "Constant time: the work doesn’t grow as the input grows.",
  ],
  [
    "O(n)",
    ["o(n)"],
    "Linear time: the work grows in step with the input size.",
  ],
  [
    "hash map",
    ["hash map", "hashmap", "hash table", "dictionary"],
    "Stores key → value pairs with fast lookups by key.",
  ],
  [
    "hash set",
    ["hash set", "hashset"],
    "A set of keys with a fast “is it here?” check.",
  ],
  [
    "in-place",
    ["in-place", "in place"],
    "Changes the array itself instead of building a copy.",
  ],
  [
    "two pointers",
    ["two pointers", "two-pointer"],
    "Two indexes moving through data, often from opposite ends.",
  ],
  [
    "sliding window",
    ["sliding window"],
    "A range [left, right] updated as it moves through data.",
  ],
  [
    "binary search",
    ["binary search"],
    "Repeatedly halves a sorted range to find something quickly.",
  ],
  ["stack", ["stack"], "Last in, first out, like a pile of plates."],
  ["queue", ["queue"], "First in, first out, like a line at a shop."],
  [
    "subarray",
    ["subarray", "contiguous"],
    "A slice of consecutive elements, with no gaps.",
  ],
  [
    "substring",
    ["substring"],
    "A slice of consecutive characters in a string.",
  ],
];
export function termHint(question, counts = {}) {
  const text =
    `${question.narrative} ${question.code_snippet || ""}`.toLowerCase();
  const term = TERMS.find(
    ([key, matches]) =>
      (counts[key] || 0) < 3 && matches.some((match) => text.includes(match)),
  );
  return term ? { key: term[0], meaning: term[2] } : null;
}
