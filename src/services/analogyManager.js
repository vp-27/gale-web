/**
 * Quirky Analogy Preloader Engine
 * 30 Curated super-relatable analogies connecting everyday life to CS concepts.
 */

export const BASELINE_ANALOGIES = [
  {
    emoji: '🧂',
    tag: 'HASH MAPS & O(1)',
    hook: 'Why your kitchen spice rack is O(1)...',
    explanation: 'Labeling jars alphabetically forces you to search through them, but keeping salt in the exact same spot on the stove lets your hand grab it in O(1) time without looking.'
  },
  {
    emoji: '🥞',
    tag: 'PANCAKE SORTING',
    hook: 'Flipping breakfast by size...',
    explanation: 'In 1979, Bill Gates co-authored a famous math paper calculating the minimum spatula flips needed to sort a messy pancake stack with the biggest pancake on the bottom.'
  },
  {
    emoji: '☕️',
    tag: 'STACKS & QUEUES',
    hook: 'Coffee shop lines vs dirty dishes...',
    explanation: 'The customer line is FIFO (Queue) — first in, first out. But the dish sink is LIFO (Stack) — the last greasy mug dumped on top gets washed first!'
  },
  {
    emoji: '🧠',
    tag: 'DYNAMIC PROGRAMMING',
    hook: 'Remembering what 1 + 1 + 1 is...',
    explanation: 'If you write "1 + 1 + 1" on paper, you count to 3. If someone adds another "+ 1", you don\'t recount from scratch — you remember 3 and say 4. That\'s memoization!'
  },
  {
    emoji: '📖',
    tag: 'BINARY SEARCH',
    hook: 'Opening a dictionary right down the middle...',
    explanation: 'When searching for "Mango", you don\'t read every page from "A". You split the book in half, discard 500 pages instantly, and repeat in logarithmic time.'
  },
  {
    emoji: '📚',
    tag: 'CACHE LOCALITY',
    hook: 'Why your desk is messier than your bookshelf...',
    explanation: 'Keeping the 3 notebooks you\'re studying open on your desk is L1 Cache. Walking across the room to fetch a textbook from the shelf is reading from RAM.'
  },
  {
    emoji: '🧹',
    tag: 'GARBAGE COLLECTION',
    hook: 'The roommate who cleans on Sundays...',
    explanation: 'Instead of washing every single spoon the second you finish eating, modern runtimes let discarded memory pile up until the background cleaner sweeps through.'
  },
  {
    emoji: '🧦',
    tag: 'TOPOLOGICAL SORT',
    hook: 'Getting dressed in the morning...',
    explanation: 'You can\'t put on shoes before socks, or a jacket before a shirt. Topological sort is the algorithm that sequences tasks with strict dependency orders.'
  },
  {
    emoji: '🌉',
    tag: 'TWO POINTERS',
    hook: 'Meeting in the middle of a bridge...',
    explanation: 'Instead of one person walking all the way across and checking every plank, two people walking inward from opposite ends meet in half the time.'
  },
  {
    emoji: '🔍',
    tag: 'SLIDING WINDOW',
    hook: 'Moving a magnifying glass over a receipt...',
    explanation: 'To find the highest 3-item streak on a receipt, don\'t re-add from scratch. Just slide your view: add the new item entering and subtract the one leaving.'
  },
  {
    emoji: '🪑',
    tag: 'CONSISTENT HASHING',
    hook: 'Adding a chair to a circular dinner table...',
    explanation: 'In standard hashing, adding a new server reshuffles everything. In consistent hashing, pulling up an extra chair only asks your immediate neighbors to scoot over.'
  },
  {
    emoji: '🪪',
    tag: 'BLOOM FILTERS',
    hook: 'The nightclub bouncer with a photographic memory...',
    explanation: 'If the bouncer says "You\'re definitely NOT on the guest list", they\'re 100% right. But if they say "Maybe", you still have to verify with the manager.'
  },
  {
    emoji: '📞',
    tag: 'TCP HANDSHAKE',
    hook: 'The awkward video call check-in...',
    explanation: 'SYN: "Can you hear me?" SYN-ACK: "Yes, can you hear me?" ACK: "Yes, loud and clear!" That\'s the entire 3-way handshake before real data starts flowing.'
  },
  {
    emoji: '🛗',
    tag: 'DISK SCHEDULING',
    hook: 'Why elevators don\'t zigzag floors...',
    explanation: 'Elevators don\'t go from floor 2 to 40 then back to 3. They sweep steadily all the way up and all the way down. Hard drives use the exact same SCAN algorithm.'
  },
  {
    emoji: '🔑',
    tag: 'SEMAPHORES',
    hook: 'The cafe with 3 bathroom keys on the hook...',
    explanation: 'A semaphore is just a hook with 3 keys. As long as keys are hanging, people enter. When all 3 are in use, the next person must wait for one to return.'
  },
  {
    emoji: '🌊',
    tag: 'BREADTH-FIRST SEARCH',
    hook: 'Dropping a pebble into a calm puddle...',
    explanation: 'BFS ripples outward in concentric rings. It visits everyone 1 hop away before touching anyone 2 hops away, guaranteeing the shortest path.'
  },
  {
    emoji: '🌿',
    tag: 'DEPTH-FIRST SEARCH',
    hook: 'Exploring every dead-end in a hedge maze...',
    explanation: 'DFS picks one path and sprints down it until hitting a brick wall, then carefully backtracks step-by-step to the last fork in the path.'
  },
  {
    emoji: '💳',
    tag: 'STRIPE IDEMPOTENCY',
    hook: 'Tapping "Pay" twice on spotty Wi-Fi...',
    explanation: 'If you double-tap "Buy", Stripe attaches a unique token so your card is only charged once, no matter how many times the request retries.'
  },
  {
    emoji: '🐒',
    tag: 'CHAOS ENGINEERING',
    hook: 'Unplugging random server cables on purpose...',
    explanation: 'Netflix built "Chaos Monkey" to randomly shut down production servers during work hours, ensuring their architecture survives real crashes before users notice.'
  },
  {
    emoji: '🚕',
    tag: 'UBER GEO-SHARDING',
    hook: 'Why ride-share apps love hexagons...',
    explanation: 'Uber divides the world into hexagons (H3). Unlike squares, every neighboring hexagon is the exact same distance from the center, making dispatch math clean.'
  },
  {
    emoji: '🗺️',
    tag: 'VECTOR EMBEDDINGS',
    hook: 'Giving every word a GPS coordinate...',
    explanation: 'AI models turn words into coordinates in 1,500-dimensional space. "King" minus "Man" plus "Woman" lands right next to the coordinate for "Queen".'
  },
  {
    emoji: '🎨',
    tag: 'GPU PARALLELISM',
    hook: '1 rocket scientist vs 1,000 kids with crayons...',
    explanation: 'A CPU is a genius mathematician who solves one complex equation at a time. A GPU is 1,000 kids who can all color a million screen pixels at the exact same millisecond.'
  },
  {
    emoji: '🧥',
    tag: 'VIRTUAL MEMORY',
    hook: 'Keeping winter coats in the attic...',
    explanation: 'Your bedroom closet (RAM) only holds clothes for today. When winter hits, the OS brings coats down from the attic (SSD) — that tiny pause is a page fault.'
  },
  {
    emoji: '🛫',
    tag: 'B-TREES',
    hook: 'Airport departure flight boards...',
    explanation: 'Instead of searching all 1,000 flights one by one, departure boards group flights by time and terminal so you can find your gate in just 2 or 3 glances.'
  },
  {
    emoji: '🚪',
    tag: 'DEADLOCKS',
    hook: 'Two polite people at a single doorway...',
    explanation: '"After you!" "No, after you!" When Thread A holds Resource 1 waiting for 2, and Thread B holds Resource 2 waiting for 1, neither can move forward forever.'
  },
  {
    emoji: '🎟️',
    tag: 'TOKEN BUCKET',
    hook: 'The arcade token dispenser...',
    explanation: 'A dispenser drops 1 token into the jar every second. If you have 5 tokens, you can play 5 fast games, but once it\'s empty, you must wait for the next drop.'
  },
  {
    emoji: '⚡️',
    tag: 'MARKET LATENCY',
    hook: 'Speed of light in fiber optic glass...',
    explanation: 'Light travels 20 centimeters in 1 nanosecond. In quant trading, servers are placed right inside the exchange room so the physical wire is physically shorter.'
  },
  {
    emoji: '🪙',
    tag: 'MAPREDUCE',
    hook: 'Counting piggy bank coins with 4 friends...',
    explanation: 'Give a fistful of coins to 4 friends to count their own piles (Map), then sum their 4 subtotals together on a whiteboard (Reduce).'
  },
  {
    emoji: '🏃',
    tag: 'TAIL CALLS',
    hook: 'Passing a baton instead of waiting at the finish...',
    explanation: 'If the very last thing a function does is call another function, the computer reuses the same workspace desk instead of stacking a new pile of papers on top.'
  },
  {
    emoji: '🍿',
    tag: 'UNIFIED MEMORY',
    hook: 'Sharing one big bowl of popcorn...',
    explanation: 'Old computers copy graphics from CPU RAM to GPU VRAM. Modern unified chips let the CPU and GPU eat from the exact same memory bowl with zero copy time.'
  }
];

class AnalogyManager {
  constructor() {
    this.deck = this._shuffle([...BASELINE_ANALOGIES]);
    this.currentIndex = 0;
  }

  _shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  getNextAnalogy() {
    if (this.currentIndex >= this.deck.length) {
      this.deck = this._shuffle([...BASELINE_ANALOGIES]);
      this.currentIndex = 0;
    }
    const item = this.deck[this.currentIndex];
    this.currentIndex++;
    return item;
  }

  getRandomAnalogy() {
    return BASELINE_ANALOGIES[Math.floor(Math.random() * BASELINE_ANALOGIES.length)];
  }
}

export const analogyManager = new AnalogyManager();
