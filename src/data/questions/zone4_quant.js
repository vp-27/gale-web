/**
 * Zone 4 — Quant
 * Quantitative finance, HFT, adversarial systems, cryptographic protocols, arbitrage
 * Difficulty mix: 100% hard
 */
export const ZONE_4_QUESTIONS = {
  'Hash Map': {
    hard: [
      {
        id: 'z4_hm_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A crypto exchange tracks `n` trading pairs. An order book update arrives every microsecond. For each update, the system checks if a triangular arbitrage opportunity exists (A→B→C→A at a profit). The lookup of exchange rates must be O(1). What structure holds the rates?',
        options: ['Sorted list of exchange rates — O(log n) lookup', '2D hash map: rates[from][to] = rate — O(1) lookup', 'Graph adjacency list traversal — O(V+E) per check', 'Priority queue of best rates — O(log n) update'],
        correct_index: 1,
        explanation: 'A 2D hash map (or 2D array for known currencies) gives O(1) lookup for any exchange rate pair. Triangle check: rates[A][B] × rates[B][C] × rates[C][A] > 1.0 means profit.',
        pro_tip: 'Arbitrage detection across n currencies is equivalent to finding negative-weight cycles in a graph where edge weights are -log(rate). Bellman-Ford detects these in O(V × E).',
        pattern: 'Hash Map', complexity: { time: 'O(1) per lookup', space: 'O(n²)' },
        followUp: {
          id: 'z4_hm_h1_f',
          narrative: 'If you use a 2D Hash Map, how do you handle concurrency if multiple threads are updating rates simultaneously while your arbitrage checker is reading them?',
          correct_answer: 'Use Read-Write Locks or Lock-Free data structures (like ConcurrentHashMap).',
          explanation: 'In HFT, traditional locks are too slow. A ConcurrentHashMap allows multiple readers to read simultaneously without locking, while only locking specific segments during writes.',
          pro_tip: 'High-frequency reads + writes = Lock-Free structures or Segmented Locks.'
        }
      },
      {
        id: 'z4_hm_h2', type: 'complexity', difficulty: 'hard',
        narrative: 'What is the worst-case space complexity of a Hash Map using chaining (linked lists) for collision resolution with $N$ elements inserted?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
        correct_index: 2,
        explanation: 'In the worst case (all keys hash to the same bucket or normal storage), the space required to store N elements is linear, O(N).',
        pro_tip: 'Space complexity remains O(N) even if bucket chaining forces O(N) linear search time.',
        pattern: 'Hash Map', complexity: { time: 'O(N)', space: 'O(N)' }
      },
      {
        id: 'z4_hm_h3', type: 'ordering', difficulty: 'hard',
        narrative: 'Sort the steps of executing a high-frequency triangular arbitrage cycle detection:',
        options: [
          'Fetch current bid/ask prices for pairs A-B, B-C, and C-A',
          'Convert rate values to negative logs to make additions linear',
          'Run Bellman-Ford or check cycle paths for negative weight sum',
          'Trigger execution of trades if a profitable arbitrage is found'
        ],
        explanation: 'To detect arbitrage: fetch prices, apply negative log transform, run negative-cycle checks (Bellman-Ford), and execute trades if profit cycle is verified.',
        pro_tip: 'Log transformations convert multiplications to linear additions, speeding up CPU cycles.',
        pattern: 'Hash Map', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ],
  },
  'Dynamic Programming': {
    hard: [
      {
        id: 'z4_dp_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A binomial tree model prices an American option over `n` time steps. At each step, the price can go up or down. The option can be exercised early at any node. What\'s the time complexity to price this?',
        options: ['O(2^n) — enumerate all possible paths', 'O(n²) — DP backwards through the binomial tree', 'O(n log n) — sort nodes by price and binary search', 'O(n) — linear scan of the tree'],
        correct_index: 1,
        explanation: 'The binomial tree has n(n+1)/2 nodes total. Working backwards from expiry, at each node: option value = max(exercise value, discounted expected value of children). O(n²) time and space.',
        pro_tip: 'The binomial tree for options pricing is DP on a triangle (like Pascal\'s triangle). American options require the max(exercise, hold) check at each node — this is what makes early exercise optimal sometimes.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n²)', space: 'O(n²)' },
        followUp: {
          id: 'z4_dp_h1_f',
          narrative: 'The space complexity is currently O(n²) because you store the entire tree. Can you optimize this to O(n) space?',
          correct_answer: 'Yes, by only keeping the array of values from the previous time step as we work backwards.',
          explanation: 'Since step t only depends on step t+1, we only need a 1D array of size N that we overwrite iteratively, reducing space to O(N).',
          pro_tip: 'Rolling Array optimization applies perfectly to pricing trees.'
        }
      },
      {
        id: 'z4_dp_h2', type: 'approach_review', difficulty: 'hard',
        narrative: 'A quantitative trader wants to maximize profit from `n` days of stock prices, allowed at most `k` transactions (buy-sell pairs). A junior dev proposes: "Greedily buy at every local min and sell at every local max." Why doesn\'t this work, and what does?',
        options: ['Sort prices and buy lowest / sell highest — ignores ordering', 'DP: dp[day][transactions_used][holding?] — O(n × k) states', 'Binary search for optimal buy/sell points — O(n log n)', 'Sliding window of size k over the prices — O(n)'],
        correct_index: 1,
        explanation: 'Greedy picks too many transactions (may exceed k). DP with state (day, transactions_used, holding_stock) covers all valid strategies. Transition: buy, sell, or hold. O(n × k) time.',
        pro_tip: 'Stock trading DP is a classic state machine: at each day you\'re either holding or not. Transitions are buy/sell/hold. The number of allowed transactions adds a dimension to the state.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n × k)', space: 'O(n × k)' },
        followUp: {
          id: 'z4_dp_h2_f',
          narrative: 'What if `k` is extremely large, say k > n/2?',
          correct_answer: 'The limit becomes irrelevant. We can switch to the Greedy approach (buy every local min, sell every local max).',
          explanation: 'Since a buy-sell cycle takes at least 2 days, the max possible transactions is n/2. If k > n/2, the constraint is non-binding and the O(N) greedy algorithm is optimal.',
          pro_tip: 'Always check if constraints are mathematically binding. If k >= n/2, it is infinite transactions.'
        }
      },
      {
        id: 'z4_dp_h3', type: 'cloze', difficulty: 'hard',
        narrative: 'When finding the maximum profit from k transactions on n days of stock prices, the space complexity of the DP table can be optimized from O(n × k) down to ___ by realizing that row k only depends on row k-1.',
        options: ['O(1)', 'O(n)', 'O(k)', 'O(n × log k)'],
        correct_index: 1,
        explanation: 'The state transition for exactly k transactions only relies on the states for k-1 transactions. By alternating between two 1D arrays of size n, you reduce the space complexity to O(n).',
        pro_tip: 'This is the "rolling array" optimization, universally applicable when a DP state only depends on the immediate previous layer.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n × k)', space: 'O(n)' }
      }
    ],
  },
  'Binary Search': {
    hard: [
      {
        id: 'z4_bs_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A trading algorithm must execute a large order by finding the minimum price level at which the cumulative order book volume exceeds the target quantity. The order book has `n` price levels sorted by price. What algorithm minimizes lookups?',
        options: ['Linear scan from best price — O(n)', 'Binary search on cumulative volume prefix sums — O(log n)', 'Heap-based extraction of cheapest levels — O(n log n)', 'Random sampling of price levels — O(√n)'],
        correct_index: 1,
        explanation: 'Precompute prefix sums of volume across sorted price levels. Binary search for the first level where prefix sum ≥ target. O(log n) lookups after O(n) preprocessing.',
        pro_tip: 'Prefix sum + binary search is a powerful combo for "find the threshold where cumulative value exceeds target." It turns an O(n) scan into O(log n). Common in order book analysis.',
        pattern: 'Binary Search', complexity: { time: 'O(log n) after O(n) setup', space: 'O(n)' },
        followUp: {
          id: 'z4_bs_h1_f',
          narrative: 'If the order book volume is constantly changing in real-time, precomputing the prefix sums in O(n) on every update is too slow. What structure is required?',
          correct_answer: 'A Binary Indexed Tree (Fenwick Tree) or Segment Tree.',
          explanation: 'These trees allow updating a volume at a price level in O(log N) and querying the cumulative sum threshold in O(log N).',
          pro_tip: 'Dynamic Prefix Sums = Fenwick/Segment Tree.'
        }
      },
      {
        id: 'z4_bs_h2', type: 'cloze', difficulty: 'hard',
        narrative: 'A high-frequency trading matching engine maintains a sorted list of price levels. To insert an incoming limit order at the correct position, the engine uses ___ to find the insertion index in O(log N) comparisons.',
        options: ['linear search', 'binary search', 'hashing', 'bucket sorting'],
        correct_index: 1,
        explanation: 'The matching engine uses binary search to quickly locate the position in the sorted price level array where the new limit price belongs, completing in O(log N) time.',
        pro_tip: 'Fast list positioning on sorted price lines is a standard application of Binary Search in matching engines.',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ],
  },
  'Sliding Window': {
    hard: [
      {
        id: 'z4_sw_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A trading algorithm tracks the maximum price in a rolling window of the last `k` ticks across `n` total ticks. Naive approach: O(k) per tick to scan the window. What data structure enables O(1) per tick for the window max?',
        options: ['Sorted array of window elements — O(k) insert/remove', 'Monotonic deque (double-ended queue) — O(1) amortized per tick', 'Max-heap of window elements — O(log k) per tick', 'Segment tree over the tick array — O(log n) per query'],
        correct_index: 1,
        explanation: 'A monotonic deque maintains indices in decreasing order of their values. On each new tick: remove from back while current value is larger (they\'ll never be the max). Remove from front if outside window. Front is always the max.',
        pro_tip: 'Monotonic deque gives O(1) amortized sliding window max/min. Each element enters and exits the deque exactly once across n ticks → O(n) total work. This is faster than heap (O(n log k)).',
        pattern: 'Sliding Window', complexity: { time: 'O(1) amortized', space: 'O(k)' },
        followUp: {
          id: 'z4_sw_h1_f',
          narrative: 'If instead of the "maximum" price, you needed the "median" price in the rolling window, how does your approach change?',
          correct_answer: 'You must maintain a Two-Heap structure (min-heap and max-heap) with lazy deletion, bringing the complexity to O(log K) per tick.',
          explanation: 'Medians cannot be tracked with a simple deque or running sum. You must maintain balance between the lower half (max-heap) and upper half (min-heap).',
          pro_tip: 'Rolling Max = Monotonic Deque. Rolling Median = Two Heaps.'
        }
      },
      {
        id: 'z4_sw_h2', type: 'short_answer', difficulty: 'hard',
        narrative: 'A high frequency trader uses a sliding window to keep track of the maximum bid price over the last 1000 ticks. The current max is $105. A new tick arrives at $102. Does this operation take O(1) time or O(K) time to update the Monotonic Deque?',
        correct_answer: 'O(1) time amortized.',
        explanation: 'Because the new value ($102) is not larger than $105, it is simply pushed to the back of the monotonic deque. It does not evict the current max. Every element is pushed and popped exactly once, so it remains amortized O(1).',
        pro_tip: 'In a monotonic deque, adding a small value is instant. Adding a large value causes evictions, but amortized cost across all insertions is always O(1).',
        pattern: 'Sliding Window', complexity: { time: 'O(1) amortized', space: 'O(k)' }
      }
    ],
  },
  'Graph BFS/DFS': {
    hard: [
      {
        id: 'z4_gbd_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A forex market has `n` currencies and `m` exchange rates. Detect if a sequence of trades can yield profit (1 USD → EUR → GBP → USD > 1 USD). This is equivalent to which graph problem?',
        options: ['Shortest path with Dijkstra — O((V+E) log V)', 'Negative cycle detection with Bellman-Ford — O(V × E)', 'Minimum spanning tree — O(E log E)', 'Topological sort of the currency graph — O(V + E)'],
        correct_index: 1,
        explanation: 'Transform: edge weight = -log(exchange_rate). Arbitrage exists iff a negative-weight cycle exists. Bellman-Ford detects negative cycles by running V iterations and checking if distances still decrease.',
        pro_tip: 'The log transform converts multiplication to addition: log(r₁ × r₂ × r₃) = log(r₁) + log(r₂) + log(r₃). Profit means product > 1, so sum of logs > 0, so sum of -logs < 0 = negative cycle.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(V × E)', space: 'O(V)' },
        followUp: {
          id: 'z4_gbd_h1_f',
          narrative: 'Bellman-Ford is O(V × E). In a high-frequency system where V=100 and you need sub-millisecond detection on every tick, is there a faster alternative?',
          correct_answer: 'Yes, the Floyd-Warshall algorithm can be precomputed, or we maintain incremental shortest paths (e.g. Dynamic Graph Algorithms).',
          explanation: 'Running full Bellman-Ford from scratch on every tick is slow. Since only one edge changes at a time, incremental updates to all-pairs shortest paths offer extreme speedups.',
          pro_tip: 'HFT implies incremental computation over from-scratch computation.'
        }
      },
      {
        id: 'z4_gbd_h2', type: 'short_answer', difficulty: 'hard',
        narrative: 'In a decentralized finance (DeFi) network, you want to route a token swap from Token A to Token B through multiple intermediate liquidity pools (e.g., A -> C -> D -> B) to minimize slippage and maximize output. The paths represent weighted edges. If you assume all edge weights are positive log-slippages, which shortest path algorithm should you use to find the optimal route?',
        correct_answer: 'Dijkstra\'s Algorithm',
        explanation: 'Since all edge weights are positive (representing positive log-slippage percentages), Dijkstra\'s algorithm using a min-priority queue is the most efficient method to find the shortest path from the source node to the destination node in O((V + E) log V) time.',
        pro_tip: 'Positively weighted shortest paths = Dijkstra. Negative edge weights require Bellman-Ford.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O((V + E) log V)', space: 'O(V)' }
      }
    ],
  },
  'Greedy': {
    hard: [
      {
        id: 'z4_gr_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'An exchange matches buy and sell orders. Buy orders are queued by price descending (highest bid first), sell orders by price ascending (lowest ask first). A trade happens when the highest bid ≥ lowest ask. What data structure enables O(log n) matching?',
        options: ['Two sorted arrays — O(n) insert, O(1) match', 'Two heaps: max-heap for bids, min-heap for asks — O(log n) for both', 'Hash map of price → orders — O(1) lookup but unordered', 'Single priority queue with all orders — O(log n) but complex'],
        correct_index: 1,
        explanation: 'Max-heap for bids (highest bid on top) and min-heap for asks (lowest ask on top). Match = compare tops. Insert and extract are O(log n). This is the standard order book implementation.',
        pro_tip: 'The two-heap order book is the same structure used for streaming median. Max-heap for the lower half, min-heap for the upper half. The tops always give you the critical values.',
        pattern: 'Greedy', complexity: { time: 'O(log n) per operation', space: 'O(n)' },
        followUp: {
          id: 'z4_gr_h1_f',
          narrative: 'If multiple orders have the EXACT SAME price, how does the exchange decide which one gets executed first?',
          correct_answer: 'Price-Time priority. The heap or queue must use the arrival timestamp as a secondary sort key.',
          explanation: 'A pure price heap doesn\'t guarantee stable ordering for equal prices. A tuple of `(price, timestamp, order_id)` ensures FIFO execution for identical bids.',
          pro_tip: 'Real exchanges always use Price-Time Priority.'
        }
      },
    ],
  },
};
