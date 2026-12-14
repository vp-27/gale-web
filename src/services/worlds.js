export const WORLDS = [
  {
    name: "Product",
    place: "The product studio",
    theme: "studio",
    symbol: "◈",
    tagline: "Good ideas start small.",
    description:
      "Turn everyday product problems into sharp algorithmic instincts.",
    topics: "Hash maps · Two pointers · Stacks",
    color: "#cc5637",
    light: "#f4d5ba",
    dark: "#211e1b",
  },
  {
    name: "Data",
    place: "The data lab",
    theme: "greenhouse",
    symbol: "▥",
    tagline: "Let your thinking branch out.",
    description:
      "Follow the flow, find the pattern, and make messy data make sense.",
    topics: "Trees · Graphs · Sorting",
    color: "#397356",
    light: "#e4ece0",
    dark: "#17221d",
  },
  {
    name: "Cloud",
    place: "Above the clouds",
    theme: "observatory",
    symbol: "☁",
    tagline: "A little more perspective.",
    description: "Think in systems. Connect the pieces and find room to scale.",
    topics: "Distributed systems · Search · Heaps",
    color: "#456da4",
    light: "#e4eaf4",
    dark: "#1a2030",
  },
  {
    name: "AI",
    place: "The neural studio",
    theme: "laboratory",
    symbol: "✳",
    tagline: "Stay a little curious.",
    description:
      "Explore the structures behind intelligent systems, one experiment at a time.",
    topics: "Vectors · Dynamic programming · Tries",
    color: "#8460a3",
    light: "#eee4f1",
    dark: "#241c2d",
  },
  {
    name: "Quant",
    place: "The trading floor",
    theme: "club",
    symbol: "↗",
    tagline: "Find an edge in the noise.",
    description:
      "A little probability, a little precision, and a lot of careful reasoning.",
    topics: "Greedy · Math · Optimization",
    color: "#a47a2a",
    light: "#efe9d7",
    dark: "#292419",
  },
  {
    name: "Terminal",
    place: "The terminal",
    theme: "workshop",
    symbol: ">_",
    tagline: "Closer to the machine.",
    description: "Get comfortable with the foundations underneath it all.",
    topics: "Memory · Bits · Low-level systems",
    color: "#4c8877",
    light: "#dfeae5",
    dark: "#15231f",
  },
];
// Miniature interfaces use the same materials as practice and Journey cards.
export function sceneSVG(index) {
  const scenes = [
    `<path d="M45 154h211" stroke="currentColor" stroke-width="2"/><rect x="66" y="37" width="178" height="108" rx="2" fill="var(--product-shadow)"/><rect x="57" y="28" width="178" height="108" rx="2" fill="var(--bg-card)" stroke="var(--text-primary)" stroke-width="2"/><path d="M57 51h178" stroke="var(--text-primary)" stroke-width="2"/><circle cx="69" cy="40" r="3" fill="var(--product-peach)"/><rect x="72" y="68" width="64" height="49" fill="var(--product-yellow)" stroke="var(--text-primary)" stroke-width="2"/><path d="M151 73h66m-66 15h46m-46 15h57" stroke="var(--text-primary)" stroke-width="4"/><path d="m253 30 3 11 12 3-12 3-3 11-3-11-12-3 12-3z" fill="var(--product-lilac)" stroke="var(--text-primary)" stroke-width="2"/>`,
    `<rect x="46" y="25" width="208" height="136" rx="19" fill="var(--bg-surface)" stroke="var(--border-medium)"/><rect x="60" y="39" width="180" height="33" rx="10" fill="var(--bg-secondary)" stroke="var(--border-subtle)"/><circle cx="76" cy="55" r="4" fill="var(--accent)"/><text x="89" y="59" fill="var(--text-primary)" font-size="10" font-family="monospace">DATA ENGINE / READY</text><g fill="var(--bg-card)" stroke="var(--border-medium)"><rect x="61" y="87" width="51" height="57" rx="9"/><rect x="124" y="87" width="51" height="57" rx="9"/><rect x="187" y="87" width="51" height="57" rx="9"/></g><g fill="var(--accent)"><rect x="74" y="112" width="6" height="20" rx="2"/><rect x="84" y="103" width="6" height="29" rx="2"/><rect x="94" y="118" width="6" height="14" rx="2"/><circle cx="149" cy="111" r="12" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="M199 106h27v4h-27zm0 10h20v4h-20zm0 10h24v4h-24z"/></g>`,
    `<circle cx="215" cy="49" r="24" fill="var(--cloud-sun)"/><path d="M0 118C22 94 55 99 69 118c-7-45 55-61 75-22 18-31 61-16 61 10 33-19 68 0 68 28H0Z" fill="var(--cloud-back)"/><path d="M-10 157c0-32 33-45 56-26-4-45 60-61 76-17 18-20 51-9 53 14 25-30 69-12 66 19 36-21 67 4 67 38H-10Z" fill="var(--cloud-front)"/><path d="M80 50h51m-39 11h66m65 28h30" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" opacity=".3"/>`,
    `<g stroke="var(--accent)" opacity=".3"><path d="M26 45 85 92 36 149M85 92l72-56 68 42 53-38M85 92l85 55 55-69 43 66M157 36l13 111"/><g fill="var(--accent)"><circle cx="26" cy="45" r="4"/><circle cx="36" cy="149" r="4"/><circle cx="157" cy="36" r="4"/><circle cx="268" cy="144" r="4"/><circle cx="278" cy="40" r="4"/></g></g><rect x="66" y="58" width="166" height="76" rx="16" fill="var(--bg-card)" stroke="var(--border-medium)"/><path d="m89 77 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--accent)"/><path d="M111 83h98m-98 13h80m-98 17h106" stroke="var(--text-secondary)" stroke-width="3" stroke-linecap="round"/><path d="M205 112h8" stroke="var(--accent)" stroke-width="5"/>`,
    `<rect x="22" y="24" width="256" height="139" rx="2" fill="var(--bg-card)" stroke="var(--border-medium)"/><path d="M22 50h256M198 50v113M22 140h176" stroke="var(--border-subtle)"/><text x="34" y="41" fill="var(--accent)" font-family="monospace" font-size="10">QUANT / LIVE MARKET</text><g stroke="var(--border-subtle)"><path d="M35 72h149M35 94h149M35 116h149M60 61v70M101 61v70M142 61v70"/></g><path d="m35 120 17-12 15 6 18-27 20 9 15-25 20 8 20-17 22 5" fill="none" stroke="var(--correct)" stroke-width="3"/><g fill="var(--text-secondary)" font-family="monospace" font-size="9"><text x="209" y="73">BID / ASK</text><text x="209" y="115">VOL 8.2K</text><text x="34" y="155">RISK 0.04</text></g><text x="209" y="93" fill="var(--correct)" font-family="monospace" font-size="11">+2.41%</text>`,
    `<rect x="24" y="25" width="252" height="137" fill="var(--bg-card)" stroke="var(--border-medium)"/><path d="M24 49h252" stroke="var(--border-subtle)"/><g fill="var(--text-secondary)" font-family="monospace" font-size="10"><text x="36" y="41">gale@terminal:~</text><text x="36" y="108">[ok] memory initialized</text><text x="36" y="125">[ok] ready for input</text></g><text x="36" y="79" fill="var(--accent)" font-family="monospace" font-size="12">$ ./keep_learning</text><path d="M36 145h8" stroke="var(--accent)" stroke-width="5"/>`,
  ];
  return `<svg class="world-illustration" viewBox="0 0 300 185" fill="none" aria-hidden="true">${scenes[index]}</svg>`;
}
