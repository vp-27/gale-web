import test from "node:test";
import assert from "node:assert/strict";
import { FreeplayScreen } from "../src/components/FreeplayScreen.js";

test("practice only continues on downward scrolling past feedback in the visible viewport", (t) => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  t.after(() => {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  });
  const screen = Object.create(FreeplayScreen.prototype);
  let top = 740;
  let advances = 0;
  let dialogOpen = false;
  const nav = { getBoundingClientRect: () => ({ top: 770 }) };
  globalThis.document = {
    activeElement: { matches: () => false },
    querySelector: (selector) =>
      selector === ".mobile-bottom-nav" ? nav : dialogOpen,
  };
  globalThis.window = {
    scrollY: 100,
    innerHeight: 850,
    visualViewport: { offsetTop: 0, height: 850 },
  };
  screen.el = { contains: () => true };
  screen.continuation = { getBoundingClientRect: () => ({ top }) };
  screen.lastScrollY = 100;
  screen._advance = (fromScroll) => {
    assert.equal(fromScroll, true);
    advances++;
  };

  const scroll = (y) => {
    window.scrollY = y;
    screen._continueOnScroll();
  };

  scroll(125); // The mobile nav covers the continuation.
  top = 690;
  scroll(100); // Reviewing an older post.
  scroll(100); // Layout changed without document scroll.
  screen.card = { busy: true };
  scroll(145);
  screen.card.busy = false;
  dialogOpen = true;
  scroll(160);
  dialogOpen = false;
  document.activeElement.matches = () => true;
  scroll(180); // Writing an appeal.
  document.activeElement.matches = () => false;
  assert.equal(advances, 0);

  scroll(190);
  assert.equal(advances, 1);
  screen.continuation = null;
  scroll(210);
  assert.equal(advances, 1);
});
