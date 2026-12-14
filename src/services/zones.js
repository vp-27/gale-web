/**
 * Zones & Theme Engine
 * Progressive zone system for Freeplay with full Company Surge integration.
 */
import { COMPANY_SURGES } from './companySurges.js';
import { store } from '../state/store.js';

export function getBaseThemeIsLight() {
  const pref = store?.state?.settings?.themePreference || 'system';
  if (pref === 'light') return true;
  if (pref === 'dark') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
}

// === Zone Definitions ===

export const ZONES = [
  {
    index: 0,
    name: 'Product',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z"/></svg>',
    questionsRequired: 5,
    startingHearts: 3,
    domainFlavor: 'General software engineering, product creation, UI state, user sessions, shopping carts',
    difficultyMix: { easy: 1.0, medium: 0.0, hard: 0.0 },
    cssOverrides: {},
    loadingVerbs: [
      'mounting components', 'bundling assets', 'fetching state', 'hydrating UI', 'rendering layout',
      'handling events', 'syncing user session', 'initializing store', 'parsing config', 'pre-caching images'
    ],
    navTint: 'var(--tint-zone-0)',
    bgTint: 'var(--tint-zone-0-dim)',
    transitionLabel: 'ENTERING PRODUCT',
    transitionSublabel: 'Warming up...',
  },
  {
    index: 1,
    name: 'Data',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 3.79 2 6v12c0 2.21 4.48 4 10 4s10-1.79 10-4V6c0-2.21-4.48-4-10-4zm0 18c-4.42 0-8-1.34-8-3v-2.15c1.16.7 3.39 1.15 8 1.15s6.84-.45 8-1.15V17c0 1.66-3.58 3-8 3zm0-7c-4.42 0-8-1.34-8-3v-2.15c1.16.7 3.39 1.15 8 1.15s6.84-.45 8-1.15V10c0 1.66-3.58 3-8 3zm0-7c-4.42 0-8-1.34-8-3s3.58-3 8-3 8 1.34 8 3-3.58 3-8 3z"/></svg>',
    questionsRequired: 5,
    startingHearts: 0,
    domainFlavor: 'Data engineering, ETL pipelines, stream processing, map-reduce, data sanitization',
    difficultyMix: { easy: 0.7, medium: 0.3, hard: 0.0 },
    cssOverrides: {},
    loadingVerbs: [
      'extracting source', 'transforming schemas', 'loading warehouse', 'batch processing', 'sanitizing streams',
      'running map-reduce', 'partitioning tables', 'indexing records', 'validating integrity'
    ],
    navTint: 'var(--tint-zone-1)',
    bgTint: 'var(--tint-zone-1-dim)',
    transitionLabel: 'ZONE 2 — DATA',
    transitionSublabel: 'Pipelines are flowing.',
  },
  {
    index: 2,
    name: 'Cloud',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>',
    questionsRequired: 5,
    startingHearts: 0,
    domainFlavor: 'Distributed systems, AWS/GCP infra, load balancers, microservices, scaling',
    difficultyMix: { easy: 0.4, medium: 0.6, hard: 0.0 },
    cssOverrides: {},
    loadingVerbs: [
      'spinning up pods', 'balancing load', 'routing traffic', 'scaling horizontally', 'pinging replicas',
      'allocating nodes', 'provisioning VPC', 'deploying ingress', 'syncing clusters'
    ],
    navTint: 'var(--tint-zone-2)',
    bgTint: 'var(--tint-zone-2-dim)',
    transitionLabel: 'ZONE 3 — CLOUD',
    transitionSublabel: 'Traffic is surging.',
  },
  {
    index: 3,
    name: 'AI',
    chatMode: true,
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 10.975V8a2 2 0 0 0-2-2h-6V4.688c.305-.274.5-.668.5-1.11a1.5 1.5 0 0 0-3 0c0 .442.195.836.5 1.11V6H5a2 2 0 0 0-2 2v2.998l-.072.005A.999.999 0 0 0 2 12v2a1 1 0 0 0 1 1v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1.025zM9 13.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>',
    questionsRequired: 5,
    startingHearts: 0,
    domainFlavor: 'Machine learning architecture, vector databases, RAG pipelines, tensor matrix math, tokenizers',
    difficultyMix: { easy: 0.0, medium: 0.3, hard: 0.7 },
    cssOverrides: {},
    loadingVerbs: [
      'initializing chat', 'loading model weights', 'tokenizing prompt', 'running inference', 'streaming response',
      'querying vector db', 'embedding context', 'sampling tokens', 'optimizing attention'
    ],
    navTint: 'var(--tint-zone-3)',
    bgTint: 'var(--tint-zone-3-dim)',
    transitionLabel: 'ZONE 4 — AI',
    transitionSublabel: 'Entering the conversation.',
  },
  {
    index: 4,
    name: 'Quant',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>',
    questionsRequired: 5,
    startingHearts: 0,
    domainFlavor: 'Quantitative finance, stock trading algorithms, binomial pricing trees, market order books, triangular arbitrage',
    difficultyMix: { easy: 0.0, medium: 0.0, hard: 1.0 },
    cssOverrides: {},
    loadingVerbs: [
      'analyzing order book', 'calculating arbitrage', 'executing trades', 'cracking hash', 'pricing derivatives',
      'detecting slippage', 'backtesting strategy', 'monitoring volatility'
    ],
    navTint: 'var(--tint-zone-4)',
    bgTint: 'var(--tint-zone-4-dim)',
    transitionLabel: 'ZONE 5 — QUANT',
    transitionSublabel: 'Analyzing market depth.',
  },
  {
    index: 5,
    name: 'Terminal',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-1 14H5c-.55 0-1-.45-1-1V7c0-.55.45-1 1-1h14c.55 0 1 .45 1 1v10c0 .55-.45 1-1 1zm-8-2v-2H7v2h4zm3-8H7v2h7V8zm0 4H7v2h7v-2z"/></svg>',
    questionsRequired: 5,
    startingHearts: 0,
    domainFlavor: 'Low-level systems, C/C++, Rust, WebAssembly, bash scripting, OS kernels',
    difficultyMix: { easy: 0.0, medium: 0.0, hard: 1.0 },
    cssOverrides: {},
    loadingVerbs: [
      'allocating pointers', 'compiling rust', 'executing bash', 'dumping memory', 'forking process', 
      'killing zombie', 'tracing syscalls', 'mounting rootfs'
    ],
    navTint: 'var(--tint-zone-5)',
    bgTint: 'var(--tint-zone-5-dim)',
    transitionLabel: 'ZONE 6 — TERMINAL',
    transitionSublabel: 'Entering the system shell.',
  },
];

export const HIDDEN_ZONES = {
  CORRUPTED: {
    index: 99,
    name: 'Corrupted Sector',
    icon: '☠',
    questionsRequired: 3,
    startingHearts: 0,
    domainFlavor: 'Assembly, bit-shifting, raw memory leaks, corrupted pointers, reverse engineering',
    difficultyMix: { easy: 0.0, medium: 0.0, hard: 1.0 },
    cssOverrides: {
      '--bg-primary': '#050000',
      '--bg-secondary': '#0a0000',
      '--bg-surface': '#0a0000',
      '--bg-elevated': '#1a0000',
      '--bg-card': '#050000',
      '--text-primary': '#ff3333',
      '--text-secondary': '#cc2222',
      '--text-tertiary': '#991111',
      '--border-subtle': '#330000',
      '--border-medium': '#660000',
      '--border-accent': '#ff3333',
      '--nav-bg': '#050000',
      '--bg-interactive': '#1a0000',
      '--bg-interactive-hover': '#2a0000',
      '--shadow-sm': 'none',
      '--shadow-md': '0 0 10px #ff0000',
      '--shadow-lg': '0 0 20px #ff0000',
      '--shadow-inner': 'inset 0 0 10px rgba(255, 0, 0, 0.1)',
      '--zone-accent': '#ff3333',
      '--zone-accent-dim': 'rgba(255, 0, 0, 0.15)',
    },
    loadingVerbs: ['corrupting memory', 'overflowing buffer', 'hijacking pointer', 'decrypting payload'],
    navTint: 'var(--tint-zone-99)',
    bgTint: 'var(--tint-zone-99-dim)',
    transitionLabel: 'FATAL ERROR',
    transitionSublabel: 'Sector corrupted.',
  }
};


export function getZoneForQuestion(questionIndex) {
  let cumulative = 0;
  for (const zone of ZONES) {
    if (zone.questionsRequired === Infinity) return zone;
    cumulative += zone.questionsRequired;
    if (questionIndex < cumulative) return zone;
  }
  return ZONES[ZONES.length - 1];
}

export function checkZoneTransition(prevQuestionIndex, newQuestionIndex) {
  const prevZone = getZoneForQuestion(prevQuestionIndex);
  const newZone = getZoneForQuestion(newQuestionIndex);
  if (newZone.index > prevZone.index) {
    return newZone;
  }
  return null;
}

export function getZoneDifficulty(zone) {
  const roll = Math.random();
  const { easy, medium } = zone.difficultyMix;
  if (roll < easy) return 'easy';
  if (roll < easy + medium) return 'medium';
  return 'hard';
}

export function getMaxHeartsForZone(zoneIndex) {
  if (zoneIndex === 99) return 2;
  return 1 + zoneIndex;
}

export function getEloMultiplier(zoneIndex) {
  return 1 + (zoneIndex * 0.25);
}

// === Theme Application ===

let _defaultValues = null;

export function captureDefaults() {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  _defaultValues = {};

  const allProps = new Set();
  for (const zone of ZONES) {
    for (const prop of Object.keys(zone.cssOverrides)) {
      allProps.add(prop);
    }
  }

  for (const zone of Object.values(HIDDEN_ZONES)) {
    for (const prop of Object.keys(zone.cssOverrides)) {
      allProps.add(prop);
    }
  }

  for (const prop of allProps) {
    _defaultValues[prop] = style.getPropertyValue(prop).trim();
  }
}

export function applyZoneTheme(zoneIndex, surgeId = null) {
  let zone = ZONES[zoneIndex];
  if (zoneIndex === 99) {
    zone = HIDDEN_ZONES.CORRUPTED;
  }
  if (!zone) return;

  const root = document.documentElement;

  if (_defaultValues) {
    for (const prop of Object.keys(_defaultValues)) {
      root.style.removeProperty(prop);
    }
  }

  for (const [prop, value] of Object.entries(zone.cssOverrides)) {
    root.style.setProperty(prop, value);
  }

  root.setAttribute('data-zone', zone.index);
  root.setAttribute('data-zone-name', zone.name.toLowerCase());

  const baseIsLight = getBaseThemeIsLight();

  if (surgeId && surgeId !== 'none' && COMPANY_SURGES[surgeId]) {
    const surge = COMPANY_SURGES[surgeId];
    root.setAttribute('data-surge', surge.id);

    // Invert the entire app's theme for the duration of the surge
    const surgeIsLight = !baseIsLight;
    if (surgeIsLight) {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }

    if (surge.themeOverrides) {
      for (const [k, v] of Object.entries(surge.themeOverrides)) {
        root.style.setProperty(k, v);
      }
    }
  } else {
    root.removeAttribute('data-surge');
    // Restore base user theme
    if (baseIsLight) {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
  }

  updateThemeColorMeta();
}

export function updateThemeColorMeta() {
  requestAnimationFrame(() => {
    const meta = document.getElementById('themeColor');
    if (!meta) return;
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
    if (bg) {
      meta.setAttribute('content', bg);
    }
  });
}

export function clearZoneTheme() {
  const root = document.documentElement;

  if (_defaultValues) {
    for (const prop of Object.keys(_defaultValues)) {
      root.style.removeProperty(prop);
    }
  }

  root.removeAttribute('data-zone');
  root.removeAttribute('data-zone-name');
  root.removeAttribute('data-surge');
  _defaultValues = null;

  // Restore base user theme
  const baseIsLight = getBaseThemeIsLight();
  if (baseIsLight) {
    root.setAttribute('data-theme', 'light');
  } else {
    root.removeAttribute('data-theme');
  }

  updateThemeColorMeta();
}


export function showZoneTransition(zone, mutator = null) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'zone-transition-overlay';

    overlay.innerHTML = `
      <div class="zone-transition-content">
        <span class="zone-transition-icon">${zone.icon}</span>
        <h2 class="zone-transition-label">${zone.transitionLabel}</h2>
        <p class="zone-transition-sublabel">${zone.transitionSublabel}</p>
        <div class="zone-transition-hearts">
          ${'❤️'.repeat(getMaxHeartsForZone(zone.index))}
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add('zone-transition-overlay--active');
    });

    setTimeout(() => {
      applyZoneTheme(zone.index);
    }, 400);

    setTimeout(() => {
      overlay.classList.add('zone-transition-overlay--exit');
      setTimeout(() => {
        overlay.remove();
        resolve();
      }, 400);
    }, 1400);
  });
}
