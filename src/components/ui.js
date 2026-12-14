export const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function markdown(value) {
  return escapeHTML(value)
    .replace(/```(?:\w*\n)?([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\$([^$]+)\$/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}
export const icon = (name, size = 20) => {
  const paths = {
    play: '<path d="m9 5 10 7-10 7z"/>',
    map: '<path d="m9 3-7 4v14l7-4 6 4 7-4V3l-7 4-6-4Z"/><path d="M9 3v14m6-10v14"/>',
    chart: '<path d="M4 4v16h16M8 16v-5m5 5V7m5 9v-7"/>',
    settings:
      '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m9 3-1 3-3 1-2 3 2 3v4l3 1 3 3 3-2 4-1 1-4 2-3-2-3-3-1-2-3Z"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    book: '<path d="M12 6C8 3 4 4 2 5v14c4-2 7-1 10 1 3-2 6-3 10-1V5c-2-1-6-2-10 1Zm0 0v14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
    flame:
      '<path d="M13 3c1 5-5 5-3 10-3-1-3-3-3-4-6 7-1 13 5 13s10-7 5-12c0 3-2 3-2 3 2-5-2-10-2-10Z"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 3-3 2-3 5m0 3h.01"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.globe}</svg>`;
};
export function toast(message) {
  document.querySelector(".app-toast")?.remove();
  const el = document.createElement("div");
  el.className = "app-toast";
  el.setAttribute("role", "status");
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 4000);
}
