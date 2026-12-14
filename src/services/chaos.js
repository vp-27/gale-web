/**
 * Chaos Engine — SENTIENT Mutator
 * Generates CSS chaos configurations to visually scramble the UI
 * for exactly one question. The question stays fully functional.
 *
 * AI-generated configs use Gemini. Keyless users get hardcoded presets.
 */

import { store } from '../state/store.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// === Hardcoded Chaos Presets ===
// Each preset is a set of CSS overrides applied to the challenge card wrapper.

export const CHAOS_PRESETS = [
  {
    id: 'MIRROR',
    label: '⟷ MIRROR',
    styles: {
      transform: 'scaleX(-1)',
      transition: 'transform 0.4s ease',
    },
    bodyClass: null,
  },
  {
    id: 'DRUNK',
    label: '🍺 DRUNK',
    styles: {
      transform: 'rotate(2deg) skewX(3deg)',
      filter: 'blur(0.5px)',
      transition: 'all 0.6s ease',
    },
    bodyClass: null,
  },
  {
    id: 'INVERTED',
    label: '🔄 INVERTED',
    styles: {
      filter: 'invert(1) hue-rotate(180deg)',
      transition: 'filter 0.5s ease',
    },
    bodyClass: null,
  },
  {
    id: 'TINY',
    label: '🔬 TINY',
    styles: {
      transform: 'scale(0.72)',
      transformOrigin: 'top center',
      transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
    bodyClass: null,
  },
  {
    id: 'NEON',
    label: '💡 NEON',
    styles: {
      filter: 'saturate(3) contrast(1.3)',
      textShadow: '0 0 8px currentColor',
      transition: 'filter 0.4s ease',
    },
    bodyClass: 'chaos-neon',
  },
  {
    id: 'REDACTED',
    label: '█▓▒ REDACTED',
    styles: {},
    bodyClass: 'chaos-redacted',
  },
  {
    id: 'UPSIDE_DOWN',
    label: '🙃 UPSIDE DOWN',
    styles: {
      transform: 'rotate(180deg)',
      transformOrigin: 'center center',
      transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
    bodyClass: null,
  },
  {
    id: 'RETRO',
    label: '👾 RETRO',
    styles: {
      fontFamily: '"Comic Sans MS", "Chalkboard SE", cursive',
      filter: 'sepia(0.6) saturate(1.5)',
      transition: 'filter 0.4s ease',
    },
    bodyClass: 'chaos-retro',
  },
  {
    id: 'MATRIX',
    label: '🟢 MATRIX',
    styles: {
      filter: 'hue-rotate(90deg) saturate(2)',
      transition: 'filter 0.5s ease',
    },
    bodyClass: 'chaos-matrix',
  },
  {
    id: 'SCRAMBLED',
    label: '🔀 SCRAMBLED',
    styles: {},
    bodyClass: 'chaos-scrambled',
  },
];

/**
 * Get a chaos configuration for the SENTIENT mutator.
 * Tries AI generation if API key is available, falls back to hardcoded presets.
 *
 * @returns {Promise<Object>} A chaos config: { id, label, styles, bodyClass }
 */
export async function getChaosConfig() {
  const apiKey = store.state.settings.apiKey;

  if (apiKey) {
    try {
      const aiConfig = await _generateAIChaos(apiKey);
      if (aiConfig) return aiConfig;
    } catch (e) {
      console.warn('[Chaos] AI generation failed, using preset:', e.message);
    }
  }

  // Fallback: random hardcoded preset
  return CHAOS_PRESETS[Math.floor(Math.random() * CHAOS_PRESETS.length)];
}

/**
 * Apply a chaos config to a card element.
 * @param {HTMLElement} cardEl - The challenge card wrapper element
 * @param {Object} config - The chaos config
 */
export function applyChaosToCard(cardEl, config) {
  if (!cardEl || !config) return;

  // Apply inline styles
  if (config.styles) {
    for (const [prop, value] of Object.entries(config.styles)) {
      cardEl.style[prop] = value;
    }
  }

  // Apply body class for more complex effects
  if (config.bodyClass) {
    document.body.classList.add(config.bodyClass);
  }

  // Mark the card
  cardEl.setAttribute('data-chaos', config.id || 'unknown');
}

/**
 * Remove all chaos effects from a card element.
 * @param {HTMLElement} cardEl - The challenge card wrapper element
 */
export function clearChaos(cardEl) {
  if (cardEl) {
    // Clear inline styles set by chaos
    cardEl.style.transform = '';
    cardEl.style.filter = '';
    cardEl.style.fontFamily = '';
    cardEl.style.textShadow = '';
    cardEl.style.transformOrigin = '';
    cardEl.style.transition = '';
    cardEl.removeAttribute('data-chaos');
  }

  // Remove all chaos body classes
  const chaosClasses = [...document.body.classList].filter(c => c.startsWith('chaos-'));
  chaosClasses.forEach(c => document.body.classList.remove(c));
}

// === AI Chaos Generation ===

async function _generateAIChaos(apiKey) {
  const prompt = `You are a mischievous AI that has taken control of a web quiz interface.
Generate a set of CSS property overrides to visually chaos-ify a quiz card element.

RULES (STRICT):
- ONLY cosmetic/visual CSS. The quiz MUST remain fully playable.
- NO display:none, visibility:hidden, pointer-events:none, opacity:0, or position:fixed/absolute
- NO width:0, height:0, overflow:hidden, or anything that hides content
- MAX rotation: ±15deg. MAX skew: ±10deg. MIN scale: 0.6
- You can use: transform, filter, border, box-shadow, text-shadow, border-radius, background, color overrides, font-family, letter-spacing, word-spacing, animation
- Be creative! Combine 2-4 effects for a unique result. Think: visual chaos, not broken UI.
- Give it a fun 1-3 word name with an emoji prefix.

RESPOND WITH EXACTLY THIS JSON (no markdown):
{
  "id": "SNAKE_CASE_ID",
  "label": "🎭 FUN NAME",
  "styles": {
    "cssProperty": "value",
    "anotherProp": "value"
  }
}`;

  const model = 'gemini-2.0-flash-lite';
  const url = `${GEMINI_API_BASE}/${model}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000); // 3s hard timeout

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 1.2, // Max creativity
          maxOutputTokens: 300,
          responseMimeType: 'application/json',
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) return null;

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const parsed = JSON.parse(text);

    // Validate: no dangerous properties
    const BANNED = ['display', 'visibility', 'pointer-events', 'position', 'opacity', 'width', 'height', 'overflow', 'z-index', 'left', 'top', 'right', 'bottom'];
    if (parsed.styles) {
      for (const key of Object.keys(parsed.styles)) {
        const lower = key.toLowerCase().replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        if (BANNED.some(b => lower.includes(b))) {
          delete parsed.styles[key];
        }
      }
    }

    return {
      id: parsed.id || 'AI_GENERATED',
      label: parsed.label || '🤖 AI CHAOS',
      styles: parsed.styles || {},
      bodyClass: null, // AI configs don't use body classes
    };
  } catch (e) {
    clearTimeout(timeout);
    return null;
  }
}
