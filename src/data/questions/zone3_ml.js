/**
 * Zone 3 — Machine Learning
 * ML architecture, vector databases, RAG pipelines, tensor math, tokenizers
 * Difficulty mix: 30% medium, 70% hard
 */
export const ZONE_3_QUESTIONS = {
  'Hash Map': {
    medium: [
      {
        id: 'z3_hm_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'An ML pipeline needs to look up precomputed feature vectors by entity ID at inference time. Latency must be < 10ms for `n` entities. Which storage pattern is optimal?',
        options: ['Scan a sorted file of feature vectors — O(log n) with binary search', 'Hash-indexed key-value store (Redis/DynamoDB) — O(1) lookup', 'SQL database with an index on entity ID — O(log n)', 'Load all features into a sorted array at startup — O(log n) lookup'],
        correct_index: 1,
        explanation: 'A hash-indexed key-value store provides O(1) lookups. For ML inference with strict latency requirements, this is the standard feature store pattern (Feast, Tecton, etc.).',
        pro_tip: 'Feature stores are just hash maps at scale. The engineering challenge is keeping them fresh (batch vs streaming updates) and consistent across training and serving.',
        pattern: 'Hash Map', complexity: { time: 'O(1) lookup', space: 'O(n)' },
        followUp: {
          id: 'z3_hm_m1_f',
          narrative: 'If the key-value store runs out of memory, and you must store some vectors on disk (SSD), how does the time complexity change?',
          correct_answer: 'It is still O(1) from an algorithmic perspective, but the constant factor increases massively due to disk I/O latency.',
          explanation: 'Hash lookups on disk are still O(1) if indexed properly (e.g., using a hash index), but a disk read takes ~1ms while a RAM read takes ~100ns.',
          pro_tip: 'O(1) does not mean "fast", it means "constant". Disk O(1) is thousands of times slower than RAM O(1).'
        }
      },
    ],
    hard: [
      {
        id: 'z3_hm_h1', type: 'approach_review', difficulty: 'hard',
        narrative: 'A vector database stores `n` embeddings (768-dimensional floats). Before inserting a new embedding, we must check if a "near-duplicate" already exists (cosine similarity > 0.99). An engineer proposes brute-force comparison against all n vectors. This is O(n × d). What\'s the better approach?',
        options: ['Sort embeddings by magnitude and binary search — O(d log n)', 'Use Locality-Sensitive Hashing (LSH) to bucket similar vectors — O(d) per query', 'Build a KD-tree for nearest neighbor — O(d log n)', 'Use PCA to reduce dimensions, then brute force — still O(n)'],
        correct_index: 1,
        explanation: 'LSH hashes similar vectors to the same bucket with high probability. Query time is O(d) per hash computation plus checking a small bucket, sublinear in n. Standard for near-duplicate detection at scale.',
        pro_tip: 'LSH is the go-to for approximate nearest neighbor in high dimensions. KD-trees degrade to O(n) in high dims (curse of dimensionality). For production, use FAISS, ScaNN, or Annoy.',
        pattern: 'Hash Map', complexity: { time: 'O(d) per query', space: 'O(n × d)' },
        followUp: {
          id: 'z3_hm_h1_f',
          narrative: 'Why do KD-trees fail in high dimensions (e.g. 768 dims), making LSH necessary?',
          correct_answer: 'The Curse of Dimensionality. In high dimensions, almost all points are equidistant, forcing the KD-tree to backtrack and search almost the entire tree, degrading to O(N).',
          explanation: 'KD-trees split space using hyperplanes. In 768 dimensions, the volume of the search space is so massive that the algorithm cannot prune branches effectively.',
          pro_tip: 'KD-Trees are for 2D/3D spaces. Embeddings (100+ dims) require LSH or HNSW.'
        }
      },
      {
        id: 'z3_hm_h2', type: 'short_answer', difficulty: 'hard',
        narrative: 'A Large Language Model processes text by first converting words into tokens using a massive vocabulary of 50,000 strings. During inference, it must map an incoming word to its corresponding integer token ID instantly. What basic data structure powers this lookup under the hood?',
        correct_answer: 'A Hash Map (or Trie/Hash Table).',
        explanation: 'Underneath a tokenizer, finding the exact token ID for a string is an O(1) hash map lookup, or occasionally a Trie for prefix matching (like Byte Pair Encoding).',
        pro_tip: 'Fast string matching to integers is practically synonymous with Hash Maps or Tries.',
        pattern: 'Hash Map', complexity: { time: 'O(1) average lookup', space: 'O(V)' }
      }
    ],
  },
  'Dynamic Programming': {
    medium: [
      {
        id: 'z3_dp_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A language model generates text token by token. At each step, it keeps the top `k` most probable partial sequences. This is a variant of which algorithmic approach?',
        options: ['Greedy search — always pick the single best token', 'Beam search is a bounded-width BFS over the sequence tree', 'DFS with backtracking through all possible sequences', 'Dynamic programming on the token probability matrix'],
        correct_index: 1,
        explanation: 'Beam search is BFS with a width limit (beam width k). At each level, only the top-k scoring partial sequences survive. It balances between greedy (k=1) and exhaustive search (k=∞).',
        pro_tip: 'Beam search is how most LLMs generate text. k=1 is greedy decoding, larger k explores more possibilities. The tradeoff: larger beam = better quality but O(k) more computation per step.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(k × V × T)', space: 'O(k × T)' },
        followUp: {
          id: 'z3_dp_m1_f',
          narrative: 'If the beam width is K=1, what does the algorithm devolve into?',
          correct_answer: 'Greedy Decoding (or Greedy Search).',
          explanation: 'With K=1, it only keeps the single highest-probability token at each step without exploring any alternative branches.',
          pro_tip: 'Beam Search (K=1) == Greedy Search.'
        }
      },
    ],
    hard: [
      {
        id: 'z3_dp_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A bioinformatics model aligns two protein sequences of lengths `m` and `n` using the Needleman-Wunsch algorithm. The alignment score is computed using a 2D DP table. What is the space-optimized complexity?',
        options: ['O(m × n) — the full table is needed', 'O(min(m, n)) — only two rows needed at a time', 'O(m + n) — store the diagonal only', 'O(1) — use recursion with memoization'],
        correct_index: 1,
        explanation: 'Each row of the DP table only depends on the previous row. Keep two rows (current and previous), alternating. Space drops from O(m × n) to O(min(m, n)). To recover the actual alignment, use Hirschberg\'s divide-and-conquer.',
        pro_tip: 'Rolling array optimization: if dp[i][j] only depends on row i-1, keep just 2 rows. This works for edit distance, LCS, and sequence alignment. For path recovery, Hirschberg\'s algorithm achieves O(min(m,n)) space.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(m × n)', space: 'O(min(m, n))' },
        followUp: {
          id: 'z3_dp_h1_f',
          narrative: 'By dropping the old rows, we save space but lose the ability to traceback the exact alignment path. How do we retrieve the path without using O(m × n) space?',
          correct_answer: 'Use Hirschberg\'s algorithm, which combines Divide and Conquer with the space-optimized DP to find the path in O(min(m, n)) space.',
          explanation: 'Hirschberg calculates the middle point of the optimal alignment using the 2-row DP, then recursively splits the sequences in half.',
          pro_tip: 'Need the path with O(N) space? Hirschberg\'s Algorithm.'
        }
      },
      {
        id: 'z3_so_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A RAG pipeline retrieves the top-k most relevant documents from `n` candidates scored by a reranker model. Full sorting is O(n log n). What algorithm finds the top k in O(n) average time?',
        options: ['Min-heap of size k — O(n log k)', 'Quickselect (partition-based selection) — O(n) average', 'Sort first k elements, then linear scan — O(n × k)', 'Bucket sort on scores — O(n + range)'],
        correct_index: 1,
        explanation: 'Quickselect uses the partition step from QuickSort to find the kth largest element in O(n) average time. After one call, all elements >= the kth are in the top partition. No need to fully sort.',
        pro_tip: 'Quickselect is O(n) average, O(n²) worst case. Median-of-medians guarantees O(n) worst case but has higher constants. For practical top-K, min-heap of size k (O(n log k)) is often preferred for its simplicity.',
        pattern: 'Sorting', complexity: { time: 'O(n) average', space: 'O(1)' },
        followUp: {
          id: 'z3_so_h1_f',
          narrative: 'Quickselect returns the top K items, but are they fully sorted when returned?',
          correct_answer: 'No, they are unstructured (unsorted) within the top K partition.',
          explanation: 'Quickselect guarantees the K items are larger than the rest, but they are not sorted relative to each other. You must do an O(K log K) sort afterwards if you need them ordered.',
          pro_tip: 'Quickselect partitions but does NOT fully sort the resulting subset.'
        }
      },
      {
        id: 'z3_so_h2', type: 'complexity', difficulty: 'hard',
        narrative: 'What is the worst-case time complexity to find the exact Nearest Neighbor in $D$-dimensional space using a brute-force search over $N$ training embeddings?',
        options: ['O(D)', 'O(log N)', 'O(N)', 'O(N * D)', 'O(N^2 * D)'],
        correct_index: 3,
        explanation: 'Brute force compares the query vector against all N training vectors. Each comparison of D-dimensional vectors takes O(D) distance calculations, yielding O(N * D) time.',
        pro_tip: 'Brute force is optimal for very small N or when dimension D is low, but Vector Databases use index trees to cut query cost.',
        pattern: 'Sorting', complexity: { time: 'O(N * D)', space: 'O(N * D)' }
      },
      {
        id: 'z3_so_h3', type: 'ordering', difficulty: 'hard',
        narrative: 'Sort the sequence of operations in a standard self-attention block in Transformers:',
        options: [
          'Project inputs to Query, Key, and Value matrices',
          'Multiply Query by Key transpose to get raw attention logits',
          'Scale logits by sqrt(d_k) and apply Softmax to get attention weights',
          'Multiply attention weights by Value matrix to get output'
        ],
        explanation: 'Self-attention workflow: project inputs to Q, K, V; compute raw attention logits QK^T; scale and softmax to get attention weights; multiply weights by V.',
        pro_tip: 'Self-attention calculates token interaction scores, allowing contextualization.',
        pattern: 'Sorting', complexity: { time: 'O(N^2 * D)', space: 'O(N^2)' }
      }
    ],
  },
  'Tree Traversal': {
    hard: [
      {
        id: 'z3_tt_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A trained decision tree classifier has depth `d` and processes feature vectors of dimension `f`. At each internal node, it compares one feature against a threshold. What\'s the prediction time complexity?',
        options: ['O(f) — must examine every feature', 'O(d) — traverse one path from root to leaf', 'O(f × d) — examine every feature at every node', 'O(2^d) — must explore all paths'],
        correct_index: 1,
        explanation: 'Prediction follows a single root-to-leaf path. Each node does one comparison (O(1)), and the path length is at most d. Total: O(d). Features are pre-indexed, so no search is needed.',
        pro_tip: 'Decision tree inference is O(depth), making it extremely fast. Random forests do this k times (O(k × d)). Gradient-boosted trees (XGBoost, LightGBM) also do sequential tree traversals.',
        pattern: 'Tree Traversal', complexity: { time: 'O(d)', space: 'O(1)' },
        followUp: {
          id: 'z3_tt_h1_f',
          narrative: 'If you use a Random Forest with 100 trees, how do you optimize the inference time across all 100 trees?',
          correct_answer: 'Run the predictions in parallel across multiple threads/cores.',
          explanation: 'Unlike Gradient Boosted Trees (which rely on the output of the previous tree), Random Forest trees are completely independent and embarrassingly parallel.',
          pro_tip: 'Random Forests can be perfectly parallelized. GBDT cannot.'
        }
      },
    ],
  },
  'Bit Manipulation': {
    hard: [
      {
        id: 'z3_bm_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A neural network\'s weights are quantized from 32-bit floats to 4-bit integers (16 possible values). How many weights can be packed into a single 64-bit integer?',
        options: ['4 weights (16 bits each)', '8 weights (8 bits each)', '16 weights (4 bits each)', '32 weights (2 bits each)'],
        correct_index: 2,
        explanation: '64 bits ÷ 4 bits per weight = 16 weights per 64-bit integer. Bit packing uses bitwise shifts and masks to extract individual weights: `(packed >> (i * 4)) & 0xF`.',
        pro_tip: 'Model quantization is fundamentally a bit manipulation problem. INT4 quantization (GPTQ, AWQ) packs 16 weights per 64-bit word, achieving 8× memory savings vs FP32 with minimal accuracy loss.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1) per extract', space: 'O(n/16)' },
        followUp: {
          id: 'z3_bm_h1_f',
          narrative: 'What bitwise operator is `& 0xF` doing, and why is it necessary?',
          correct_answer: 'It is a bitwise AND mask. It zeroes out all bits except the bottom 4 bits.',
          explanation: 'After shifting the desired weight to the bottom of the integer, you must mask off the other weights stored above it. 0xF is 1111 in binary, which isolates exactly 4 bits.',
          pro_tip: 'Masking (&) is essential after shifting to erase surrounding packed data.'
        }
      },
    ],
  },
  'Divide and Conquer': {
    hard: [
      {
        id: 'z3_dc_h1', type: 'cloze', difficulty: 'hard',
        narrative: 'Matrix multiplication of two n×n matrices takes O(n³) with the naive algorithm. Strassen\'s algorithm uses ___ to reduce this by computing 7 subproblem multiplications instead of 8, achieving approximately O(n^2.807).',
        options: ['dynamic programming', 'divide and conquer', 'greedy optimization', 'randomized algorithms'],
        correct_index: 1,
        explanation: 'Strassen\'s divides each matrix into 4 submatrices and computes 7 (not 8) recursive multiplications with clever addition/subtraction combinations. By Master Theorem: T(n) = 7T(n/2) + O(n²) = O(n^log₂7) ≈ O(n^2.807).',
        pro_tip: 'Strassen\'s is rarely used in practice (cache-unfriendly, numerical instability), but it\'s a beautiful example of divide-and-conquer reducing the branching factor. Modern ML uses GPU-optimized BLAS instead.',
        pattern: 'Divide and Conquer', complexity: { time: 'O(n^2.807)', space: 'O(n²)' },
        followUp: {
          id: 'z3_dc_h1_f',
          narrative: 'If Strassen\'s algorithm is theoretically faster, why do modern GPUs and PyTorch use the O(n³) algorithm instead?',
          correct_answer: 'Hardware architecture. Standard matrix multiplication is highly cache-friendly and easily parallelizable on GPUs (tensor cores), while Strassen\'s recursion causes cache misses and memory overhead.',
          explanation: 'Theoretical asymptotic complexity ignores constant factors and memory locality. On GPUs, memory bandwidth is the bottleneck, making the naive approach physically faster.',
          pro_tip: 'Big-O ignores cache locality. On modern hardware, memory access patterns beat asymptotic complexity.'
        }
      },
    ],
  },
  'Graph BFS/DFS': {
    hard: [
      {
        id: 'z3_gbd_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A RAG system traverses a knowledge graph to find entities within 3 hops of a query entity. The graph has `V` entities and `E` relationships. What algorithm finds all entities within k hops?',
        options: ['DFS with depth limit k — O(V + E) but may explore irrelevant branches', 'BFS from the query entity, stopping at depth k — O(V + E) worst case', 'Dijkstra\'s with uniform weights — O((V + E) log V)', 'Floyd-Warshall to precompute all distances — O(V³)'],
        correct_index: 1,
        explanation: 'BFS naturally explores nodes level by level (distance 1, then 2, then 3...). Stop expanding after depth k. Only nodes within k hops are visited, which can be much less than the full graph.',
        pro_tip: 'Multi-hop traversal in knowledge graphs is BFS with a depth limit. In practice, you often want to score paths too — leading to weighted BFS or beam search over the graph.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(branching_factor^k)', space: 'O(branching_factor^k)' },
        followUp: {
          id: 'z3_gbd_h1_f',
          narrative: 'In a massive Knowledge Graph where the branching factor is enormous, a 3-hop BFS might return millions of nodes. How do you limit the search?',
          correct_answer: 'Use Beam Search (or a priority queue) to only expand the top N most relevant edges at each hop.',
          explanation: 'Instead of expanding all neighbors, you score them using a heuristic (e.g. edge weight or LLM relevance) and only keep the best ones, preventing exponential explosion.',
          pro_tip: 'Beam search is the standard fix for explosive graph branching.'
        }
      },
    ],
  },
  'Backtracking': {
    hard: [
      {
        id: 'z3_bt_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'An ML model has 4 hyperparameters, each with 5 possible values. Grid search evaluates all combinations. How many total evaluations, and what\'s a smarter approach?',
        options: ['5⁴ = 625 evaluations; use random search for better coverage', '4 × 5 = 20 evaluations; grid search is already optimal', '5! = 120 evaluations; use Bayesian optimization', '2⁵ = 32 evaluations; use binary search on each parameter'],
        correct_index: 0,
        explanation: 'Grid search is exhaustive: 5⁴ = 625 combinations. Random search (Bergstra & Bengio, 2012) often finds better configurations faster because it doesn\'t waste evaluations on unimportant hyperparameter combinations.',
        pro_tip: 'Random search beats grid search when only a few hyperparameters matter (which is usually the case). Bayesian optimization (Optuna, Hyperopt) is even smarter — it models the objective function.',
        pattern: 'Backtracking', complexity: { time: 'O(k^n) for grid search', space: 'O(1)' }
      },
      {
        id: 'z3_bt_h2', type: 'short_answer', difficulty: 'hard',
        narrative: 'A neural architecture search (NAS) tool evaluates different layer configurations (e.g. convolution, pool, linear). It represents candidate networks as paths in a decision tree. If a partial network design violates resource constraints (e.g., exceeds parameter limit), the search immediately stops exploring that path and goes back to try another branch. What algorithmic pattern is this?',
        correct_answer: 'Backtracking',
        explanation: 'Backtracking is a DFS approach that cuts off paths ("prunes") as soon as it determines a candidate cannot possibly lead to a valid configuration, saving substantial search time.',
        pro_tip: 'Hyperparameter or architecture searches with constraints use backtracking / branch-and-bound to prune useless subtrees.',
        pattern: 'Backtracking', complexity: { time: 'O(B^D) worst case', space: 'O(D)' }
      }
    ],
  },
  'Sliding Window': {
    hard: [
      {
        id: 'z3_sw_h1', type: 'short_answer', difficulty: 'hard',
        narrative: 'A Transformer model calculates self-attention for a sequence of N tokens. Full attention is O(N²). "Longformer" models reduce this to O(N * W) by only attending to W adjacent tokens. What classical algorithm pattern does this localized attention mimic?',
        correct_answer: 'Sliding Window',
        explanation: 'Instead of looking at every previous token, the attention mechanism creates a sliding window of size W. As it moves across the sequence, it drops old tokens and includes new ones.',
        pro_tip: 'Local attention is exactly a sliding window applied to matrix multiplication.',
        pattern: 'Sliding Window', complexity: { time: 'O(N * W)', space: 'O(N * W)' }
      },
      {
        id: 'z3_sw_h2', type: 'mcq', difficulty: 'hard',
        narrative: 'A time-series forecasting model processes streaming sensor logs to predict anomalous fluctuations. To feed features into a LSTM model, you extract the mean and variance of the last 100 values on every new reading. What is the most efficient pattern to maintain these statistics in O(1) time per new reading?',
        options: ['Calculate from scratch on a slice — O(W)', 'Sliding window with running sum and sum of squares — O(1)', 'Use a heap to sort the window — O(log W)', 'Load into a hash map — O(W)'],
        correct_index: 1,
        explanation: 'By maintaining the running sum of values and sum of squared values for the window, you can add the new element and subtract the evicted element in O(1) time, then compute the mean and variance directly without re-slicing.',
        pro_tip: 'Real-time sliding window stats (mean, variance) are always tracked using online update formulas like Welford\'s algorithm or running accumulators.',
        pattern: 'Sliding Window', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ]
  },
  'Two Pointers': {
    hard: [
      {
        id: 'z3_tp_h1', type: 'short_answer', difficulty: 'hard',
        narrative: 'During contrastive learning (like CLIP), you construct pairs of images and text. You have two sorted arrays of timestamps, and you need to match each image with the text that was logged closest to it in time. How do you find the closest pairs in O(N) time?',
        correct_answer: 'Use Two Pointers (one for the image array, one for the text array) and advance the pointer that has the smaller timestamp.',
        explanation: 'Since both arrays are sorted, you can iterate through them simultaneously. If the image timestamp is lower, you move the image pointer. If the text is lower, you move the text pointer, calculating the distance at each step.',
        pro_tip: 'Finding closest pairs across two sorted arrays is a textbook Two Pointers problem.',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z3_tp_h2', type: 'bug_hunt', difficulty: 'hard',
        narrative: 'A specialized ML inference engine is processing a stream of sensor readings. It maintains two pointers, left and right, to find a contiguous window of readings where the variance is below a threshold. Find the bug:',
        code_snippet: 'def findStableWindow(readings, threshold):\n    left = 0\n    max_window = 0\n    for right in range(len(readings)):\n        while variance(readings[left:right+1]) > threshold:\n            left += 1\n        max_window = max(max_window, right - left + 1)\n    return max_window',
        correct_line_index: 4,
        options: ['Line 4 should be `while variance(readings[left:right]) > threshold:`', 'Line 5 should be `left = right` instead of `left += 1`', 'Calculating `variance()` on a slice inside the loop turns an O(N) algorithm into O(N^2) or worse', 'Line 6 should check if `left < right` before calculating max_window'],
        correct_index: 2,
        explanation: 'Slicing `readings[left:right+1]` and computing variance from scratch takes O(K) time per step, where K is the window size. In a loop, this creates O(N^2) complexity. You must compute variance incrementally (e.g., Welford\'s algorithm) to maintain O(N).',
        pro_tip: 'Two pointers are useless if the work done INSIDE the pointers isn\'t O(1) amortized.',
        pattern: 'Two Pointers', complexity: { time: 'O(N) with Welford', space: 'O(1)' }
      }
    ]
  },
  'Binary Search': {
    hard: [
      {
        id: 'z3_bs_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'When fine-tuning an LLM, you are tuning a specific learning rate multiplier. You know the optimal multiplier is between 0.01 and 0.1. A test run gives a clear signal: either the loss exploded (rate too high) or converged too slowly (rate too low). What is the optimal search strategy to find the exact threshold?',
        options: ['Grid search linearly from 0.01 to 0.1', 'Binary search the continuous space (Bisection method)', 'Random search across the interval', 'Gradient descent on the learning rate'],
        correct_index: 1,
        explanation: 'Since the signal is cleanly monotonic (loss explodes if > threshold, slow if < threshold), you can use binary search (bisection) over the continuous space to rapidly converge on the optimal multiplier.',
        pro_tip: 'Binary search applies to continuous domains (floats) just as well as discrete arrays, as long as the predicate is monotonic. Stop when (high - low) < epsilon.',
        pattern: 'Binary Search', complexity: { time: 'O(log(Range/Epsilon))', space: 'O(1)' }
      }
    ]
  }
};
