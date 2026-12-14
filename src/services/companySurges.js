/**
 * Company Surges System
 * 22 Authentic top tech & quant company interview scenarios, bespoke brand themes,
 * top accent bars, and multi-part follow-up challenges.
 */

import { COMPANIES } from "./companies.js";

export const COMPANY_SURGES = {
  meta: {
    ...COMPANIES.meta,
    id: 'meta',
    title: 'INTERVIEW SURGE: META',
    badgeIcon: '♾️',
    primaryColor: '#0668E1',
    badgeTextColor: '#00F2FE',
    badgeBorderColor: 'rgba(6, 104, 225, 0.5)',
    topAccent: 'linear-gradient(90deg, #0064e0, #a033ff, #ff3366)',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#0668E1',
      '--border-accent': '#00F2FE',
      '--badge-glow': 'rgba(6, 104, 225, 0.4)',
    }
  },
  google: {
    ...COMPANIES.google,
    id: 'google',
    title: 'INTERVIEW SURGE: GOOGLE',
    badgeIcon: '🌐',
    primaryColor: '#4285F4',
    badgeTextColor: '#4285F4',
    badgeBorderColor: 'rgba(66, 133, 244, 0.5)',
    topAccent: 'google-4color',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#4285F4',
      '--border-accent': '#4285F4',
      '--badge-glow': 'rgba(66, 133, 244, 0.4)',
    }
  },
  citadel: {
    ...COMPANIES.citadel,
    id: 'citadel',
    title: 'INTERVIEW SURGE: CITADEL',
    badgeIcon: '📈',
    primaryColor: '#F59E0B',
    badgeTextColor: '#F59E0B',
    badgeBorderColor: 'rgba(245, 158, 11, 0.5)',
    topAccent: '#F59E0B',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#F59E0B',
      '--border-accent': '#F59E0B',
      '--badge-glow': 'rgba(245, 158, 11, 0.35)',
    }
  },
  openai: {
    ...COMPANIES.openai,
    id: 'openai',
    title: 'INTERVIEW SURGE: OPENAI',
    badgeIcon: '✨',
    primaryColor: '#10A37F',
    badgeTextColor: '#10A37F',
    badgeBorderColor: 'rgba(16, 163, 127, 0.4)',
    topAccent: '#10A37F',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#10A37F',
      '--border-accent': '#10A37F',
      '--badge-glow': 'rgba(16, 163, 127, 0.4)',
    }
  },
  anthropic: {
    ...COMPANIES.anthropic,
    id: 'anthropic',
    title: 'INTERVIEW SURGE: ANTHROPIC',
    badgeIcon: '🏛️',
    primaryColor: '#D97757',
    badgeTextColor: '#D97757',
    badgeBorderColor: 'rgba(217, 119, 87, 0.5)',
    topAccent: 'rgba(217, 119, 87, 0.8)',
    fontDesign: 'serif',
    themeOverrides: {
      '--zone-accent': '#D97757',
      '--border-accent': '#D97757',
      '--badge-glow': 'rgba(217, 119, 87, 0.4)',
    }
  },
  apple: {
    ...COMPANIES.apple,
    id: 'apple',
    title: 'INTERVIEW SURGE: APPLE',
    badgeIcon: '🍎',
    primaryColor: '#86868b',
    badgeTextColor: '#86868b',
    badgeBorderColor: 'rgba(134, 134, 139, 0.4)',
    topAccent: 'linear-gradient(90deg, #555, #aaa, #555)',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#86868b',
      '--border-accent': '#86868b',
      '--badge-glow': 'rgba(134, 134, 139, 0.3)',
    }
  },
  netflix: {
    ...COMPANIES.netflix,
    id: 'netflix',
    title: 'INTERVIEW SURGE: NETFLIX',
    badgeIcon: '🎬',
    primaryColor: '#E50914',
    badgeTextColor: '#E50914',
    badgeBorderColor: 'rgba(229, 9, 20, 0.5)',
    topAccent: '#E50914',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#E50914',
      '--border-accent': '#E50914',
      '--badge-glow': 'rgba(229, 9, 20, 0.4)',
    }
  },
  microsoft: {
    ...COMPANIES.microsoft,
    id: 'microsoft',
    title: 'INTERVIEW SURGE: MICROSOFT',
    badgeIcon: '🪟',
    primaryColor: '#00A4EF',
    badgeTextColor: '#00A4EF',
    badgeBorderColor: 'rgba(0, 164, 239, 0.5)',
    topAccent: 'microsoft-4color',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#00A4EF',
      '--border-accent': '#00A4EF',
    }
  },
  amazon: {
    ...COMPANIES.amazon,
    id: 'amazon',
    title: 'INTERVIEW SURGE: AMAZON',
    badgeIcon: '📦',
    primaryColor: '#FF9900',
    badgeTextColor: '#FF9900',
    badgeBorderColor: 'rgba(255, 153, 0, 0.5)',
    topAccent: '#FF9900',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#FF9900',
      '--border-accent': '#FF9900',
    }
  },
  stripe: {
    ...COMPANIES.stripe,
    id: 'stripe',
    title: 'INTERVIEW SURGE: STRIPE',
    badgeIcon: '💳',
    primaryColor: '#635BFF',
    badgeTextColor: '#635BFF',
    badgeBorderColor: 'rgba(99, 91, 255, 0.5)',
    topAccent: 'linear-gradient(90deg, #635bff, #00d4ff)',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#635BFF',
      '--border-accent': '#00D4FF',
    }
  },
  uber: {
    ...COMPANIES.uber,
    id: 'uber',
    title: 'INTERVIEW SURGE: UBER',
    badgeIcon: '🚕',
    primaryColor: '#06C167',
    badgeTextColor: '#06C167',
    badgeBorderColor: 'rgba(6, 193, 103, 0.5)',
    topAccent: '#06C167',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#06C167',
      '--border-accent': '#06C167',
    }
  },
  databricks: {
    ...COMPANIES.databricks,
    id: 'databricks',
    title: 'INTERVIEW SURGE: DATABRICKS',
    badgeIcon: '🧱',
    primaryColor: '#FF3621',
    badgeTextColor: '#FF3621',
    badgeBorderColor: 'rgba(255, 54, 33, 0.5)',
    topAccent: '#FF3621',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#FF3621',
    }
  },
  snowflake: {
    ...COMPANIES.snowflake,
    id: 'snowflake',
    title: 'INTERVIEW SURGE: SNOWFLAKE',
    badgeIcon: '❄️',
    primaryColor: '#29B5E8',
    badgeTextColor: '#29B5E8',
    badgeBorderColor: 'rgba(41, 181, 232, 0.5)',
    topAccent: 'linear-gradient(90deg, #29b5e8, #cceeff)',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#29B5E8',
    }
  },
  cloudflare: {
    ...COMPANIES.cloudflare,
    id: 'cloudflare',
    title: 'INTERVIEW SURGE: CLOUDFLARE',
    badgeIcon: '🛡️',
    primaryColor: '#F38020',
    badgeTextColor: '#F38020',
    badgeBorderColor: 'rgba(243, 128, 32, 0.5)',
    topAccent: '#F38020',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#F38020',
    }
  },
  bloomberg: {
    ...COMPANIES.bloomberg,
    id: 'bloomberg',
    title: 'INTERVIEW SURGE: BLOOMBERG',
    badgeIcon: '📊',
    primaryColor: '#FFA500',
    badgeTextColor: '#FFA500',
    badgeBorderColor: 'rgba(255, 165, 0, 0.5)',
    topAccent: '#FFA500',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#FFA500',
    }
  },
  robinhood: {
    ...COMPANIES.robinhood,
    id: 'robinhood',
    title: 'INTERVIEW SURGE: ROBINHOOD',
    badgeIcon: '🏹',
    primaryColor: '#00C805',
    badgeTextColor: '#00C805',
    badgeBorderColor: 'rgba(0, 200, 5, 0.5)',
    topAccent: '#00C805',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#00C805',
    }
  },
  janeStreet: {
    ...COMPANIES.janeStreet,
    id: 'janeStreet',
    title: 'INTERVIEW SURGE: JANE STREET',
    badgeIcon: '🎯',
    primaryColor: '#009E6D',
    badgeTextColor: '#009E6D',
    badgeBorderColor: 'rgba(0, 158, 109, 0.5)',
    topAccent: '#009E6D',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#009E6D',
    }
  },
  blackrock: {
    ...COMPANIES.blackrock,
    id: 'blackrock',
    title: 'INTERVIEW SURGE: BLACKROCK',
    badgeIcon: '🏛️',
    primaryColor: '#D4AF37',
    badgeTextColor: '#D4AF37',
    badgeBorderColor: 'rgba(212, 175, 55, 0.5)',
    topAccent: '#D4AF37',
    fontDesign: 'serif',
    themeOverrides: {
      '--zone-accent': '#D4AF37',
    }
  },
  airbnb: {
    ...COMPANIES.airbnb,
    id: 'airbnb',
    title: 'INTERVIEW SURGE: AIRBNB',
    badgeIcon: '🏡',
    primaryColor: '#FF5A5F',
    badgeTextColor: '#FF5A5F',
    badgeBorderColor: 'rgba(255, 90, 95, 0.5)',
    topAccent: '#FF5A5F',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#FF5A5F',
    }
  },
  spotify: {
    ...COMPANIES.spotify,
    id: 'spotify',
    title: 'INTERVIEW SURGE: SPOTIFY',
    badgeIcon: '🎧',
    primaryColor: '#1DB954',
    badgeTextColor: '#1DB954',
    badgeBorderColor: 'rgba(29, 185, 84, 0.5)',
    topAccent: '#1DB954',
    fontDesign: 'sans',
    themeOverrides: {
      '--zone-accent': '#1DB954',
    }
  },
  notion: {
    ...COMPANIES.notion,
    id: 'notion',
    title: 'INTERVIEW SURGE: NOTION',
    badgeIcon: '📓',
    primaryColor: '#888888',
    badgeTextColor: 'var(--text-primary)',
    badgeBorderColor: 'var(--border-medium)',
    topAccent: 'var(--text-primary)',
    fontDesign: 'serif',
    themeOverrides: {
      '--zone-accent': 'var(--text-primary)',
    }
  },
  scale: {
    ...COMPANIES.scale,
    id: 'scale',
    title: 'INTERVIEW SURGE: SCALE AI',
    badgeIcon: '🏷️',
    primaryColor: '#7011E8',
    badgeTextColor: '#C084FC',
    badgeBorderColor: 'rgba(112, 17, 232, 0.5)',
    topAccent: '#7011E8',
    fontDesign: 'mono',
    themeOverrides: {
      '--zone-accent': '#7011E8',
    }
  }
};


export function getCompanyLogoHTML(surge, size = 18) {
  if (!surge) return '';
  if (surge.logoUrl) {
    return `<img src="${surge.logoUrl}" alt="${surge.companyName}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;vertical-align:middle;border-radius:3px;" />`;
  }
  return `<span style="font-size:${size}px;line-height:1;">${surge.badgeIcon || '🏢'}</span>`;
}


export const COMPANY_SURGE_QUESTIONS = {
  meta: [
    {
      id: 'meta_surge_1',
      title: 'Meta TAO Cache Invalidation',
      narrative: 'Meta\'s social graph TAO service caches graph nodes and edges. When a user updates their relationship status, read-after-write consistency must be maintained without overwhelming write-through DB nodes. Which cache invalidation strategy avoids thundering herd spikes on hot nodes?',
      type: 'mcq',
      options: [
        'Lease-based cache invalidation with probabilistic early expiration',
        'Immediate hard deletion of hot key across all global edge clusters',
        'Synchronous flush of entire Memcached slab ring on every update',
        'Blocking all incoming reads until MySQL primary slave sync completes'
      ],
      correct_index: 0,
      explanation: 'Meta\'s TAO and Memcached infrastructures use leases to grant a single client permission to recalculate a cache miss, while other clients wait or receive stale data briefly to avoid thundering herds.',
      difficulty: 'hard',
      pattern: 'System Design',
      companySurge: 'meta',
      isMultiPart: true,
      parts: [
        {
          id: 'meta_surge_1_p1',
          partNumber: 1,
          title: 'Core Scenario: Cache Invalidation Strategy',
          description: 'Meta\'s social graph TAO service caches graph nodes and edges. When a user updates their relationship status, read-after-write consistency must be maintained without overwhelming write-through DB nodes. Which strategy avoids thundering herd spikes on hot nodes?',
          options: [
            'Lease-based cache invalidation with probabilistic early expiration',
            'Immediate hard deletion of hot key across all global edge clusters',
            'Synchronous flush of entire Memcached slab ring on every update',
            'Blocking all incoming reads until MySQL primary slave sync completes'
          ],
          correctIndex: 0,
          explanation: 'Cache leases coordinate cache refreshes by granting exactly one client a lease token to refill the cache on a miss, preventing thousands of concurrent queries from hitting the primary database simultaneously.'
        },
        {
          id: 'meta_surge_1_p2',
          partNumber: 2,
          title: 'Follow-up: Cross-Region Graph Replication Lag',
          description: 'INTERVIEWER FOLLOW-UP: The cache lease prevents thundering herd, but cross-region replication lag leads to stale reads in London right after an update in California. What mechanism guarantees read-your-own-writes consistency?',
          code_snippet: `// Meta Social Graph API Client
func getRelationship(userId: String) -> Relationship {
    // How to route read requests after a write?
}`,
          options: [
            'Session pin: route reads to master region for duration of replication window after user writes',
            'Disable edge read replicas globally and proxy all traffic to US-East master',
            'Use two-phase commit (2PC) on every single like/comment action globally',
            'Enforce strict serializability on all distributed Cassandra nodes'
          ],
          correctIndex: 0,
          explanation: 'Meta uses sticky session routing or master-pinning: when a user initiates a write, subsequent reads for that user\'s session are temporarily pinned to the primary database until replication completes.'
        }
      ]
    },
    {
      id: 'meta_tree_lca',
      title: 'Meta: Lowest Common Ancestor of a BST',
      narrative: 'Given the Binary Search Tree below, find the Lowest Common Ancestor (LCA) of nodes p = 2 and q = 8. (The LCA is the lowest node in T that has both p and q as descendants).',
      type: 'mcq',
      options: [
        'Node 6 (the root split point where p ≤ root ≤ q)',
        'Node 2 (since it contains itself as ancestor)',
        'Node 4 (in the left subtree)',
        'Node 8 (in the right subtree)'
      ],
      correct_index: 0,
      explanation: 'In a BST, if one node is strictly smaller than the current root (2 < 6) and the other is strictly larger (8 > 6), the current root is the split point and therefore the Lowest Common Ancestor. Traversal takes O(h) time.',
      code_snippet: `def lowestCommonAncestor(root, p, q):
    curr = root
    while curr:
        if p.val > curr.val and q.val > curr.val:
            curr = curr.right
        elif p.val < curr.val and q.val < curr.val:
            curr = curr.left
        else:
            return curr`,
      difficulty: 'medium',
      pattern: 'Tree Traversal',
      companySurge: 'meta',
      treeNodes: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5],
      diagramType: 'bst',
      diagramData: { '0': 'Root (6)', '1': 'p = 2', '2': 'q = 8' }
    }
  ],

  google: [
    {
      id: 'google_surge_1',
      title: 'Google MapReduce Distributed Key Partitioning',
      narrative: 'In a Google MapReduce job processing 10 Terabytes of web search log entries, key distribution is highly skewed (e.g. "wikipedia" occurs 1,000,000x more than rare keywords). The Reducer processing "wikipedia" becomes a straggler. How do you re-architect key distribution?',
      type: 'mcq',
      options: [
        'Two-phase MapReduce: append a random salt (0..K-1) to hot keys in Phase 1, aggregate fully in Phase 2',
        'Increase the heap size of the single Reducer node to 1 Terabyte',
        'Drop all web log entries containing the keyword "wikipedia"',
        'Convert the Reducer task into a single-threaded Python script'
      ],
      correct_index: 0,
      explanation: 'Salting hot keys splits a single massive reducer bucket into K sub-buckets during intermediate mapping, eliminating single-node stragglers in distributed data processing.',
      difficulty: 'hard',
      pattern: 'Divide and Conquer',
      companySurge: 'google',
      isMultiPart: true,
      parts: [
        {
          id: 'google_surge_1_p1',
          partNumber: 1,
          title: 'Core Scenario: Skewed Reducer Partitioning',
          description: 'In a MapReduce job processing search logs, hot keys create straggler reducers. How do you re-architect key distribution to spread computation evenly across the cluster?',
          options: [
            'Two-phase MapReduce: append a random salt (0..K-1) to hot keys in Phase 1, aggregate fully in Phase 2',
            'Increase the heap size of the single Reducer node to 1 Terabyte',
            'Drop all web log entries containing the keyword "wikipedia"',
            'Convert the Reducer task into a single-threaded Python script'
          ],
          correctIndex: 0,
          explanation: 'Salting distributes the high-volume key across K intermediate reducers, then combines their sub-totals in a second stage reduction.'
        },
        {
          id: 'google_surge_1_p2',
          partNumber: 2,
          title: 'Follow-up: Identifying Hot Keys in Streaming Data',
          description: 'INTERVIEWER FOLLOW-UP: Hardcoding "wikipedia" as a hot key is unsustainable. What algorithm identifies hot keys online in $O(1)$ memory as key-value pairs stream through the Mapper?',
          code_snippet: `// Heavy Hitters online streaming algorithm
func processStream(keys: Stream<String>) -> Set<String>`,
          options: [
            'Count-Min Sketch combined with a Min-Heap of top k elements',
            'Store all keys in an array and run QuickSort every 10 seconds',
            'Use standard HashMap without any memory ceiling',
            'Compute MD5 hashes and filter by even hash values'
          ],
          correctIndex: 0,
          explanation: 'Count-Min Sketch estimates frequency using sub-linear memory, while a bounded Min-Heap keeps track of heavy hitters in streaming data.'
        }
      ]
    },
    {
      id: 'google_tree_invert',
      title: 'Google: Invert Binary Tree',
      narrative: 'Given the root of the binary tree shown below, you need to invert the tree (swap every node\'s left and right subtrees recursively). What will the level-order traversal of the inverted tree be?',
      type: 'mcq',
      options: [
        '[4, 7, 2, 9, 6, 3, 1]',
        '[4, 2, 7, 3, 1, 9, 6]',
        '[4, 7, 2, 6, 9, 1, 3]',
        '[4, 1, 9, 2, 7, 3, 6]'
      ],
      correct_index: 0,
      explanation: 'Inverting swaps children at each level: 2 and 7 swap positions → [4, 7, 2]. Then 7\'s children become 9 and 6, and 2\'s children become 3 and 1, producing [4, 7, 2, 9, 6, 3, 1].',
      code_snippet: `def invertTree(root):
    if not root:
        return None
    root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root`,
      difficulty: 'easy',
      pattern: 'Tree Traversal',
      companySurge: 'google',
      treeNodes: [4, 2, 7, 1, 3, 6, 9],
      diagramType: 'binary_tree'
    }
  ],

  citadel: [
    {
      id: 'citadel_surge_1',
      title: 'Citadel Order Book Matching Engine',
      narrative: 'You are designing a sub-microsecond limit order book (LOB) matching engine in C++. To achieve zero GC pauses and deterministic L1 cache hits during high market volatility, how should price levels and limit orders be stored?',
      type: 'mcq',
      options: [
        'Flat contiguous array of price buckets indexed by tick size, with intrusive doubly-linked ring buffer for orders',
        'std::map<double, std::vector<Order>> allocated on heap via new',
        'Recursive Binary Search Tree with dynamic std::shared_ptr nodes',
        'JSON string key-value store backed by SQLite database'
      ],
      correct_index: 0,
      explanation: 'High-frequency trading engines avoid dynamic heap allocation entirely. Using flat arrays pre-allocated on cache lines with intrusive pointers guarantees O(1) order insertion, matching, and cancellation.',
      code_snippet: `// C++ Order Book Structure
struct Order {
    uint64_t id;
    uint32_t qty;
    Order* prev;
    Order* next;
};`,
      difficulty: 'hard',
      pattern: 'Hash Map',
      companySurge: 'citadel'
    },
    {
      id: 'citadel_tree_max_path_sum',
      title: 'Citadel: Binary Tree Maximum Path Sum',
      narrative: 'A path in a binary tree is any sequence of nodes where each pair of adjacent nodes has an edge connecting them. For the tree shown below containing negative asset returns, find the maximum path sum.',
      type: 'mcq',
      options: [
        '42 (Path: 15 + 20 + 7)',
        '32 (Path: 9 + -10 + 20 + 15)',
        '20 (Single root of right subtree)',
        '41 (Total tree node sum)'
      ],
      correct_index: 0,
      explanation: 'The optimal path goes through subtree 15 → 20 → 7, giving a sum of 15 + 20 + 7 = 42. Any path traversing through the root -10 reduces the total because -10 + 9 = -1 < 0.',
      code_snippet: `def maxPathSum(root):
    max_sum = float('-inf')
    def gain(node):
        nonlocal max_sum
        if not node: return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        max_sum = max(max_sum, node.val + left + right)
        return node.val + max(left, right)
    gain(root)
    return max_sum`,
      difficulty: 'hard',
      pattern: 'Dynamic Programming',
      companySurge: 'citadel',
      treeNodes: [-10, 9, 20, null, null, 15, 7],
      diagramType: 'binary_tree'
    }
  ],

  openai: [
    {
      id: 'openai_surge_1',
      title: 'FlashAttention GPU SRAM Tiling',
      narrative: 'Standard self-attention computes S = QK^T and P = softmax(S) before multiplying by V. For context length N = 32768, storing the N × N intermediate attention matrix in GPU HBM causes massive memory bandwidth bottlenecks (O(N^2) IO). How does FlashAttention achieve sub-quadratic IO complexity?',
      type: 'mcq',
      options: [
        'Tiling: splits Q, K, V into blocks loaded into on-chip GPU SRAM, computing incremental softmax without materializing full N × N matrix in HBM',
        'Compresses embeddings with JPEG lossy compression before sending to tensor cores',
        'Replaces multi-head attention with a single feed-forward linear layer',
        'Executes attention on CPU RAM using multithreaded OpenMP'
      ],
      correct_index: 0,
      explanation: 'FlashAttention uses GPU SRAM tiling with online softmax scaling to compute attention in a single fused kernel pass, reducing HBM read/write traffic from O(N^2) to O(N).',
      difficulty: 'hard',
      pattern: 'Divide and Conquer',
      companySurge: 'openai',
      isMultiPart: true,
      parts: [
        {
          id: 'openai_surge_1_p1',
          partNumber: 1,
          title: 'Core Scenario: Attention IO Bottlenecks',
          description: 'Standard self-attention computes S = QK^T and P = softmax(S). For long context windows, writing the intermediate N × N attention matrix to GPU HBM creates an O(N^2) memory bandwidth wall. How does FlashAttention eliminate this bottleneck?',
          options: [
            'Tiling: splits Q, K, V into blocks loaded into on-chip GPU SRAM, computing incremental softmax without materializing full N × N matrix in HBM',
            'Compresses embeddings with JPEG lossy compression before sending to tensor cores',
            'Replaces multi-head attention with a single feed-forward linear layer',
            'Executes attention on CPU RAM using multithreaded OpenMP'
          ],
          correctIndex: 0,
          explanation: 'Online softmax rescaling allows blocks of Q and K to be evaluated entirely within fast SRAM without writing large intermediate matrices to external High Bandwidth Memory.'
        },
        {
          id: 'openai_surge_1_p2',
          partNumber: 2,
          title: 'Follow-up: PagedAttention for KV Cache',
          description: 'INTERVIEWER FOLLOW-UP: Standard contiguous memory allocation for KV cache wastes up to 60-80% of VRAM due to internal fragmentation and over-allocation. What OS-inspired technique solves this?',
          code_snippet: `// vLLM / PagedAttention Architecture
class PagedKVCacheManager {
    // Allocates fixed-size blocks (e.g. 16 tokens/block)
}`,
          options: [
            'PagedAttention: divide KV cache into non-contiguous fixed-size memory blocks managed via page tables',
            'Re-compute all previous tokens from scratch on every step without caching',
            'Cast all KV vectors into 1-bit boolean masks',
            'Store KV cache on SATA hard drives over NVMe'
          ],
          correctIndex: 0,
          explanation: 'PagedAttention (pioneered in vLLM) applies OS virtual memory paging to KV caches, eliminating fragmentation and enabling flexible memory sharing across parallel requests.'
        }
      ]
    }
  ],

  anthropic: [
    {
      id: 'anthropic_surge_1',
      title: 'Claude Prompt Caching & Prefix Trees',
      narrative: 'Anthropic Claude supports Prompt Caching for large system prompts and context documents. When 10,000 users send requests sharing a common 50,000 token system prompt, how does the inference engine avoid re-computing attention for the prefix?',
      type: 'mcq',
      options: [
        'Maintain a Radix Trie of attention state key-values for common prompt prefix tokens in GPU memory',
        'Execute string regex search on the prompt text before sending to GPU',
        'Train a separate small model to summarize the system prompt into 1 word',
        'Disable attention layers when system prompts exceed 1,000 tokens'
      ],
      correct_index: 0,
      explanation: 'Prompt Caching matches sequence prefixes against a Radix Trie of pre-computed KV cache states, allowing requests with shared prefixes to jump directly to decoding.',
      difficulty: 'hard',
      pattern: 'Trie',
      companySurge: 'anthropic'
    }
  ],

  apple: [
    {
      id: 'apple_surge_1',
      title: 'Apple Embedded Hardware ISR Buffer Safety',
      narrative: 'On Apple Silicon hardware controllers, an Interrupt Service Routine (ISR) handles incoming sensor packets over SPI. Why is calling dynamic heap memory allocation (e.g. malloc or new) inside an ISR forbidden?',
      type: 'mcq',
      options: [
        'Heap allocation is non-deterministic, can lock memory mutexes, and leads to deadlock or missed hardware interrupts',
        'Heap pointers are 32-bit only while Apple Silicon uses 64-bit registers',
        'The ARM CPU automatically disables heap memory when interrupts trigger',
        'C++ smart pointers do not support interrupt vectors'
      ],
      correct_index: 0,
      explanation: 'ISRs execute in restricted hardware interrupt context. Heap allocators require lock acquisition and non-deterministic search over free lists, which risks system deadlocks and timing violations.',
      code_snippet: `// Hardware Interrupt Routine
void __attribute__((interrupt)) handle_sensor_spi_isr() {
    // What is safe to do here?
}`,
      difficulty: 'hard',
      pattern: 'General Math',
      companySurge: 'apple'
    },
    {
      id: 'apple_tree_max_depth',
      title: 'Apple: Maximum Depth of Binary Tree',
      narrative: 'Given the binary tree below representing an iOS view hierarchy, what is its maximum depth (the number of nodes along the longest path from root to leaf)?',
      type: 'mcq',
      options: [
        '3 (Path: 3 → 20 → 15 or 7)',
        '2 (Path: 3 → 9)',
        '4 (Count of leaf subtrees)',
        '7 (Total nodes in tree)'
      ],
      correct_index: 0,
      explanation: 'The longest path from root is 3 → 20 → 15 (or 7), which contains 3 nodes. The formula is max(depth(left), depth(right)) + 1.',
      code_snippet: `def maxDepth(root):
    if not root:
        return 0
    return max(maxDepth(root.left), maxDepth(root.right)) + 1`,
      difficulty: 'easy',
      pattern: 'Tree Traversal',
      companySurge: 'apple',
      treeNodes: [3, 9, 20, null, null, 15, 7],
      diagramType: 'binary_tree'
    }
  ],

  netflix: [
    {
      id: 'netflix_surge_1',
      title: 'Netflix Video CDN Adaptive Bitrate Switching',
      narrative: 'Netflix Open Connect edge servers stream 4K video streams. When network congestion spikes, client playback buffers drop. Which algorithm adjusts video chunk quality smoothly without causing video stuttering or constant resolution flipping?',
      type: 'mcq',
      options: [
        'BOLA (Buffer-Occupancy Based Lyapunov Optimization) adaptive bitrate algorithm',
        'Randomly pick a bitrate chunk on every 2-second video segment',
        'Always force maximum 4K stream regardless of buffer size',
        'Drop TCP packets manually at the OS socket layer'
      ],
      correct_index: 0,
      explanation: 'BOLA uses Lyapunov optimization based on client video buffer occupancy to choose bitrates that maximize user QoE (Quality of Experience) while preventing buffer underruns.',
      difficulty: 'medium',
      pattern: 'Dynamic Programming',
      companySurge: 'netflix'
    }
  ],

  stripe: [
    {
      id: 'stripe_surge_1',
      title: 'Stripe Idempotency & Webhook Retries',
      narrative: 'When a merchant initiates a $500 charge over spotty cellular data, network timeouts cause the client to retry 3 times. How does Stripe guarantee that the customer\'s credit card is charged exactly once?',
      type: 'mcq',
      options: [
        'Clients send a unique Idempotency-Key header; Stripe caches the first atomic execution result for 24 hours',
        'The database deletes duplicate customer records periodically during the night',
        'Charges under $1,000 skip transaction logging and run synchronously',
        'Stripe requires merchants to open a raw TCP socket connection for every payment'
      ],
      correct_index: 0,
      explanation: 'Stripe uses client-provided Idempotency Keys stored in an atomic transaction table. If a request with the same key arrives while in-progress or completed, Stripe replays the original response without executing duplicate payments.',
      difficulty: 'medium',
      pattern: 'Hash Map',
      companySurge: 'stripe'
    }
  ],

  uber: [
    {
      id: 'uber_surge_1',
      title: 'Uber H3 Hexagonal Geo-Sharding',
      narrative: 'Uber dispatches millions of rides globally by partitioning geographic space. Why did Uber create and adopt hexagonal indexing (H3) rather than standard square or triangular grid tiles?',
      type: 'mcq',
      options: [
        'Hexagons have equal distance between their centroid and all 6 adjacent neighbors, eliminating diagonal edge distortions',
        'Hexagons require 90% fewer floating point coordinates in PostgreSQL',
        'Square grids are not supported by GPS satellites',
        'Triangles cannot tessellate a two-dimensional sphere'
      ],
      correct_index: 0,
      explanation: 'With square grids, orthogonal neighbors are distance 1.0 away but diagonal neighbors are distance √2 ≈ 1.414 away. Hexagons guarantee identical distance to all 6 neighbors, creating smooth, consistent radius search math.',
      difficulty: 'medium',
      pattern: 'Math',
      companySurge: 'uber'
    }
  ],

  microsoft: [
    {
      id: 'msft_tree_validate',
      title: 'Microsoft: Validate Binary Search Tree',
      narrative: 'Examine the binary tree in the diagram. Is this a valid Binary Search Tree (where every node\'s left subtree contains only values strictly less, and right subtree strictly greater)?',
      type: 'mcq',
      options: [
        'Invalid: Node 4\'s left child (3) is less than the root 5, but is in the root\'s right subtree',
        'Valid: Every parent is directly greater than its left child (5 > 1, 4 > 3) and less than its right child (5 < 4, 4 < 6)',
        'Invalid: Node 1 must have two children in a complete BST',
        'Valid: The level-order traversal is sorted'
      ],
      correct_index: 0,
      explanation: 'In a valid BST, ALL nodes in the right subtree of 5 must be strictly greater than 5. Although 3 < 4 locally, 3 is in the right subtree of 5, violating the global BST range (valid range for node 4 was (5, +inf)).',
      code_snippet: `def isValidBST(root):
    def validate(node, low=float('-inf'), high=float('inf')):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return validate(node.left, low, node.val) and validate(node.right, node.val, high)
    return validate(root)`,
      difficulty: 'medium',
      pattern: 'Tree Traversal',
      companySurge: 'microsoft',
      treeNodes: [5, 1, 4, null, null, 3, 6],
      diagramType: 'binary_tree'
    }
  ],

  amazon: [
    {
      id: 'amzn_tree_right_view',
      title: 'Amazon: Binary Tree Right Side View',
      narrative: 'Imagine standing on the right side of the binary tree shown in the diagram. What node values are visible from top to bottom?',
      type: 'mcq',
      options: [
        '[1, 3, 4]',
        '[1, 2, 5]',
        '[1, 3, 5, 4]',
        '[1, 3]'
      ],
      correct_index: 0,
      explanation: 'Using level-order traversal (BFS), we record the rightmost element at each level: Level 0 → 1, Level 1 → 3, Level 2 → 4 (since node 4 is at depth 2). The visible values are [1, 3, 4].',
      code_snippet: `def rightSideView(root):
    if not root: return []
    res = []
    queue = [root]
    while queue:
        res.append(queue[-1].val) # rightmost element
        queue = [child for node in queue for child in (node.left, node.right) if child]
    return res`,
      difficulty: 'medium',
      pattern: 'Tree Traversal',
      companySurge: 'amazon',
      treeNodes: [1, 2, 3, null, 5, null, 4],
      diagramType: 'binary_tree'
    }
  ]
};

/**
 * Get the list of curated questions for a company surge.
 * Falls back to dynamic generic questions if the specific company bank has no custom entries.
 * @param {string} surgeId
 * @returns {Array<Object>}
 */
export function getCompanyQuestions(surgeId) {
  if (!surgeId || surgeId === 'none') return [];
  const list = COMPANY_SURGE_QUESTIONS[surgeId];
  if (list && list.length > 0) return list;

  const info = COMPANY_SURGES[surgeId];
  const name = info ? info.companyName : surgeId.toUpperCase();

  return [
    {
      id: `${surgeId}_system_design_1`,
      title: `${name}: High-Scale Distributed Resilience`,
      narrative: `During a flash traffic surge at ${name}, backend microservices experience an unexpected 15x spike in read queries. How do you prevent cascading failure across database clusters while maintaining low p99 latency?`,
      type: 'mcq',
      options: [
        'Deploy distributed caching with circuit breaker fallbacks and adaptive rate limiting',
        'Force database restarts every 3 minutes to flush buffer pools',
        'Drop 90% of incoming user requests randomly at the load balancer',
        'Convert all database tables into single flat CSV files'
      ],
      correct_index: 0,
      explanation: 'Distributed caching combined with circuit breakers and token bucket rate limiters isolates the database layer from crushing request surges.',
      difficulty: 'medium',
      pattern: 'System Design',
      companySurge: surgeId
    }
  ];
}

/**
 * Get random question for a specific company surge.
 */
export function getRandomSurgeQuestion(surgeId) {
  const questions = getCompanyQuestions(surgeId);
  if (!questions || questions.length === 0) return null;
  return questions[Math.floor(Math.random() * questions.length)];
}
