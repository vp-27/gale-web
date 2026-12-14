import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
const built = existsSync(new URL("../dist/sw.js", import.meta.url));
function worker() {
  const handlers = {},
    stored = [],
    removed = [],
    responses = [];
  const context = {
    URL,
    Promise,
    console,
    self: {
      location: { origin: "https://gale.test" },
      clients: { claim: async () => {} },
      skipWaiting: () => responses.push("update"),
      addEventListener: (type, handler) => (handlers[type] = handler),
    },
    caches: {
      open: async (name) => ({
        addAll: async (urls) => stored.push({ name, urls }),
      }),
      keys: async () => ["gale-shell-old", "unrelated-cache"],
      delete: async (key) => removed.push(key),
      match: async (key) => `cached:${typeof key === "string" ? key : key.url}`,
    },
    fetch: async () => {
      throw new Error("offline");
    },
  };
  vm.runInNewContext(
    readFileSync(new URL("../dist/sw.js", import.meta.url), "utf8"),
    context,
  );
  return { handlers, stored, removed, responses };
}
test(
  "production worker preloads every hashed app asset and navigation shell",
  { skip: !built },
  async () => {
    const w = worker();
    let done;
    w.handlers.install({ waitUntil: (p) => (done = p) });
    await done;
    const urls = w.stored[0].urls;
    assert.ok(urls.includes("/index.html"));
    assert.ok(urls.some((u) => /^\/assets\/index-.*\.js$/.test(u)));
    assert.ok(urls.some((u) => /^\/assets\/ai-.*\.js$/.test(u)));
    assert.ok(urls.includes("/manifest.json"));
    for (const url of urls)
      assert.ok(existsSync(new URL("../dist" + url, import.meta.url)), url);
  },
);
test(
  "offline navigation returns the cached game and never intercepts API requests",
  { skip: !built },
  async () => {
    const w = worker();
    let response;
    w.handlers.fetch({
      request: { url: "https://gale.test/", method: "GET", mode: "navigate" },
      respondWith: (p) => (response = p),
    });
    assert.equal(await response, "cached:/index.html");
    response = null;
    w.handlers.fetch({
      request: {
        url: "https://generativelanguage.googleapis.com/v1beta/models/test:generateContent",
        method: "POST",
      },
      respondWith: (p) => (response = p),
    });
    assert.equal(response, null);
  },
);
test(
  "worker upgrades only delete GALE caches and activate only when requested",
  { skip: !built },
  async () => {
    const w = worker();
    let done;
    w.handlers.activate({ waitUntil: (p) => (done = p) });
    await done;
    assert.deepEqual(w.removed, ["gale-shell-old"]);
    assert.deepEqual(w.responses, []);
    w.handlers.message({ data: { type: "SKIP_WAITING" } });
    assert.deepEqual(w.responses, ["update"]);
  },
);
