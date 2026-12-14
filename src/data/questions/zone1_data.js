/**
 * Zone 1 — Data
 * Data engineering, ETL pipelines, stream processing, map-reduce, data sanitization
 * Difficulty mix: 70% easy, 30% medium
 */
export const ZONE_1_QUESTIONS = {
  'Hash Map': {
    easy: [
      {
        id: 'z1_hm_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'An ETL pipeline processes `n` records from multiple data sources. Many records share the same primary key. To deduplicate, keeping only the first occurrence of each key, what\'s the optimal approach?',
        options: ['Sort all records by key, then remove adjacent duplicates — O(n log n)', 'Use a hash set to track seen keys, skip duplicates — O(n)', 'Compare every pair of records — O(n²)', 'Use a bloom filter for probabilistic dedup — O(n)'],
        correct_index: 1,
        explanation: 'A hash set tracks seen primary keys. For each record, check if its key is in the set. If yes, skip. If no, add the key and emit the record. O(n) time, O(n) space.',
        pro_tip: 'Hash set dedup is the foundation of ETL pipelines. In practice, for truly massive datasets that don\'t fit in memory, you\'d use external sorting or bloom filters, but for interviews, hash set is the expected answer.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z1_hm_e1_f',
          narrative: 'What if the dataset is 100 Terabytes and cannot possibly fit into a Hash Set in memory?',
          correct_answer: 'Use external sorting, or a distributed MapReduce job where records are grouped by key.',
          explanation: 'When data exceeds RAM, you must use disk-based approaches (external merge sort) or distributed computing (Spark/Hadoop) to partition the data by hash so identical keys end up on the same machine.',
          pro_tip: 'Interviewer says "too big for RAM"? Answer is always MapReduce or External Sort.'
        }
      },
      {
        id: 'z1_hm_e2', type: 'short_answer', difficulty: 'easy',
        narrative: 'You need to join a small users table (1,000 records) with a massive events table (1 billion records) based on user ID. To make this fast, you load the users table into memory. What structure should you load it into?',
        correct_answer: 'A Hash Map (or Dictionary) where the keys are user IDs.',
        explanation: 'This is the classic "Hash Join". By loading the small table into a Hash Map, you can stream the large table and do O(1) lookups for every event.',
        pro_tip: 'In MapReduce and Spark, this is known as a "Broadcast Hash Join". Always hash the smaller dataset.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(m)' },
        followUp: {
          id: 'z1_hm_e2_f',
          narrative: 'What if both tables are 1 billion records and neither fits in memory?',
          correct_answer: 'Use a Sort-Merge Join or partition both tables by a hash of the user ID.',
          explanation: 'Sort-Merge Join sorts both tables on disk, then merges them with two pointers. Hash Partitioning sends records with the same user ID to the same node in a distributed cluster.',
          pro_tip: 'Both huge? Sort-Merge Join or Hash Partitioning.'
        }
      }
    ],
    medium: [
      {
        id: 'z1_hm_m1', type: 'approach_review', difficulty: 'medium',
        narrative: 'A monitoring system receives `n` log entries, each tagged with a service name. An engineer needs the top 3 services by log volume. They propose: "Sort all logs by service name, count group sizes, then sort by count." This is O(n log n). What\'s the bottleneck and better approach?',
        options: ['Use a trie for service names — O(n × m)', 'Use a hash map for counts, then a min-heap of size 3 — O(n)', 'Use a balanced BST for auto-sorted counts — O(n log n)', 'Use MapReduce across multiple machines — O(n/p)'],
        correct_index: 1,
        explanation: 'Hash map counts frequencies in O(n). Then a min-heap of size k=3 finds the top 3 in O(n log 3) = O(n). Total: O(n), much better than sorting.',
        pro_tip: 'Hash map + min-heap of size K is the canonical "top K frequent" solution. In data engineering interviews, this pattern appears as "find top K error codes," "most common queries," etc.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z1_hm_m1_f',
          narrative: 'If the log volume is so massive it spans across 100 different servers, how do you find the global top 3?',
          correct_answer: 'Have each server compute its local top 3 using a hash map and heap, then send those local top 3s to a central server to merge.',
          explanation: 'This is the MapReduce pattern. Local aggregation reduces data transfer significantly. The master server only needs to merge 300 records to find the global top 3.',
          pro_tip: 'Distributed Top K = Local Top K -> Global Top K.'
        }
      },
      {
        id: 'z1_hm_m2', type: 'mcq', difficulty: 'medium',
        narrative: 'You have a stream of user search queries. You want to group identical queries together. Which data structure in Python is best optimized for this?',
        options: ['A List of Tuples', 'collections.Counter or defaultdict(int)', 'A Set of Strings', 'A Binary Search Tree'],
        correct_index: 1,
        explanation: 'collections.Counter or defaultdict(int) handles missing keys elegantly and is highly optimized in Python for frequency counting.',
        pro_tip: 'In Python interviews, using `Counter` shows you know the standard library.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(n)' }
      },
      {
        id: 'z1_hm_m3', type: 'predict_output', difficulty: 'medium',
        narrative: 'Trace this data aggregation logic. What is the value of `result`?',
        code_snippet: 'def run():\n    logs = [("nodeA", "connect"), ("nodeB", "connect"), ("nodeA", "transfer")]\n    nodes = {}\n    for n, action in logs:\n        nodes.setdefault(n, set()).add(action)\n    return len(nodes["nodeA"])',
        options: ['1', '2', '3', 'Error'],
        correct_index: 1,
        explanation: '`setdefault` initializes an empty set for the user if it doesn\'t exist. User 1 performs "login" and "purchase", so their set contains 2 unique actions.',
        pro_tip: 'Using sets for user action aggregation ensures automatic deduplication!',
        pattern: 'Hash Map', complexity: { time: 'O(N)', space: 'O(N)' }
      }
    ],
  },
  'Sliding Window': {
    easy: [
      {
        id: 'z1_sw_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A data pipeline processes events in real-time. An alert should fire if more than 100 errors occur in any 60-second window. What\'s the most efficient online algorithm?',
        options: ['Store all timestamps and count errors in every possible window — O(n²)', 'Maintain a sliding window of error timestamps, removing expired ones — O(1) amortized per event', 'Batch count errors every 60 seconds — may miss window boundaries', 'Sort all error timestamps and binary search — O(n log n)'],
        correct_index: 1,
        explanation: 'Keep a queue of error timestamps. On each new error, add its timestamp and remove timestamps older than 60 seconds from the front. If queue size > 100, fire alert. Amortized O(1) per event.',
        pro_tip: 'Sliding window on timestamps = queue. Each timestamp enters and exits the queue exactly once, so total work across n events is O(n), making each event O(1) amortized.',
        pattern: 'Sliding Window', complexity: { time: 'O(1) amortized', space: 'O(window_size)' },
        followUp: {
          id: 'z1_sw_e1_f',
          narrative: 'What if you need to support this for millions of different users simultaneously? A queue per user might take too much memory.',
          correct_answer: 'Use fixed time buckets (e.g. 1-second buckets) and keep a circular array of size 60 per user.',
          explanation: 'Instead of storing individual timestamps, you bucket the counts by second. A circular array of size 60 with an integer in each slot uses vastly less memory than a queue of timestamps.',
          pro_tip: 'High volume sliding windows are usually optimized by bucketing time (e.g. Rate Limiting via sliding window counter).'
        }
      },
    ],
    medium: [
      {
        id: 'z1_sw_m1', type: 'bug_hunt', difficulty: 'medium',
        narrative: 'This function should find the maximum sum of any contiguous subarray of size `k`. Find the bug:',
        code_snippet: 'def maxSumWindow(arr, k):\n    windowSum = sum(arr[:k])\n    maxSum = windowSum\n    for i in range(k, len(arr)):\n        windowSum += arr[i] - arr[i - k + 1]\n        maxSum = max(maxSum, windowSum)\n    return maxSum',
        correct_line_index: 4,
        options: ['Line 3 should initialize maxSum to float("-inf")', 'Line 5 should subtract `arr[i - k]` not `arr[i - k + 1]` — off-by-one error', 'Line 2 should sum `arr[1:k]` instead of `arr[:k]`', 'Line 4 should use `range(k, len(arr) + 1)` to include the last window'],
        correct_index: 1,
        explanation: 'When sliding the window right by 1, we add `arr[i]` (new right element) and remove `arr[i - k]` (old left element). Using `arr[i - k + 1]` is an off-by-one error that removes the wrong element.',
        pro_tip: 'In sliding window, when the window moves from index `i-1` to `i`, the element leaving is at index `i - k`, not `i - k + 1`. Draw out a small example to verify boundary math.',
        pattern: 'Sliding Window', complexity: { time: 'O(n)', space: 'O(1)' }
      },
      {
        id: 'z1_sw_m2', type: 'short_answer', difficulty: 'medium',
        narrative: 'You have a stream of sensor data, and you want to find the longest continuous sequence of readings where the temperature remained below 100 degrees. What pattern do you use?',
        correct_answer: 'Sliding Window (or Two Pointers).',
        explanation: 'Expand the right pointer while the temp < 100. If temp >= 100, move the left pointer past the violation.',
        pro_tip: 'Longest sequence matching a condition is the hallmark of a sliding window problem.',
        pattern: 'Sliding Window', complexity: { time: 'O(n)', space: 'O(1)' }
      },
      {
        id: 'z1_sw_m3', type: 'cloze', difficulty: 'medium',
        narrative: 'In high-volume stream processing, a ___ sliding window drops elements from the queue as soon as they exceed the time window, keeping memory bound to current window items.',
        options: ['time-based', 'count-based', 'session-based', 'tumbling'],
        correct_index: 0,
        explanation: 'A time-based sliding window uses timestamp thresholds to evict expired data, bounding memory size.',
        pro_tip: 'Time-based eviction is typically managed using a double-ended queue (deque).',
        pattern: 'Sliding Window', complexity: { time: 'O(1) amortized', space: 'O(window_size)' }
      },
      {
        id: 'z1_sw_m4', type: 'mcq', difficulty: 'medium',
        narrative: 'You have a stream of transactions and want to calculate a moving average over the last N transactions. Which data structure combination provides O(1) time complexity per transaction while bounding space complexity to O(N)?',
        options: ['A Queue and a running sum variable', 'A Hash Map and an Array', 'A Stack and a running product', 'A Min-Heap and a Queue'],
        correct_index: 0,
        explanation: 'By keeping a running sum, when a new transaction arrives, you add it to the sum and enqueue it. When the queue exceeds N, you dequeue the oldest transaction and subtract it from the sum. The average is sum / N. Both enqueue and dequeue are O(1).',
        pro_tip: 'Moving averages always use a Queue for the window and a scalar running variable (sum) for O(1) updates.',
        pattern: 'Sliding Window', complexity: { time: 'O(1)', space: 'O(N)' }
      },
      {
        id: 'z1_sw_m5', type: 'predict_output', difficulty: 'medium',
        narrative: 'Trace this streaming algorithm. What is the final value of `max_len`?',
        code_snippet: 'def run():\n    stream = "aabccbb"\n    seen = set()\n    l = 0\n    max_len = 0\n    for r in range(len(stream)):\n        while stream[r] in seen:\n            seen.remove(stream[l])\n            l += 1\n        seen.add(stream[r])\n        max_len = max(max_len, r - l + 1)\n    return max_len',
        options: ['2', '3', '4', '7'],
        correct_index: 1,
        explanation: 'This code finds the longest substring without repeating characters. For "aabccbb", the longest unique substrings are "ab" (2), "abc" (3), "cb" (2). Max length is 3.',
        pro_tip: 'Using a sliding window and a hash set guarantees O(N) time for substring deduplication.',
        pattern: 'Sliding Window', complexity: { time: 'O(N)', space: 'O(N)' }
      }
    ],
  },
  'Two Pointers': {
    easy: [
      {
        id: 'z1_tp_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'Two sorted data streams (each with up to `n` records) need to be merged into a single sorted output for downstream consumption. What\'s the optimal approach?',
        options: ['Concatenate both streams, then sort — O(n log n)', 'Use two pointers, one per stream, always picking the smaller element — O(n)', 'Alternate between streams, taking one record from each — O(n)', 'Insert all records into a heap, extract in order — O(n log n)'],
        correct_index: 1,
        explanation: 'Two pointers (one per sorted stream) compare current elements, emit the smaller one, advance that pointer. This is the merge step of merge sort — O(n) time, O(n) space for output.',
        pro_tip: 'Merging two sorted sequences is O(n) with two pointers. For K sorted sequences, use a min-heap for K-way merge: O(n log K).',
        pattern: 'Two Pointers', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z1_tp_e1_f',
          narrative: 'What if you need to merge K sorted data streams instead of just two?',
          correct_answer: 'Use a Min-Heap (Priority Queue) of size K.',
          explanation: 'Push the first element of each stream into the heap. Pop the minimum element, and push the next element from the stream that just yielded the minimum.',
          pro_tip: 'K-way merge = Min-Heap of size K. This is heavily used in distributed databases and external sorting.'
        }
      },
    ],
    medium: [
      {
        id: 'z1_tp_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'An analytics dashboard displays an array of non-negative integers representing bar heights. You want to pick two lines that, together with the x-axis, form a container that holds the most water. What is the optimal approach?',
        options: ['Check every pair of lines — O(N²)', 'Use two pointers from the outside moving inward, always moving the shorter line — O(N)', 'Sort the heights and pick the two largest — O(N log N)', 'Use a stack to keep track of previous max heights — O(N)'],
        correct_index: 1,
        explanation: 'Start pointers at both ends to maximize width. The area is limited by the shorter line, so always move the pointer pointing to the shorter line inward to see if a taller line compensates for the reduced width.',
        pro_tip: 'This is the "Container With Most Water" problem. The greedy two-pointer approach works because moving the taller line can never increase the area.',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z1_tp_m3', type: 'complexity', difficulty: 'medium',
        narrative: 'What is the worst-case space complexity of storing a sparse graph of $V$ vertices and $E$ edges using an Adjacency Matrix?',
        options: ['O(1)', 'O(V)', 'O(V + E)', 'O(V^2)'],
        correct_index: 3,
        explanation: 'An adjacency matrix allocates a $V \\times V$ grid, requiring O(V^2) space regardless of how few edges exist.',
        pro_tip: 'Use adjacency lists for sparse graphs to save space (takes O(V+E)).',
        pattern: 'Two Pointers', complexity: { time: 'O(1)', space: 'O(V^2)' }
      },
      {
        id: 'z1_tp_m4', type: 'ordering', difficulty: 'medium',
        narrative: 'Sort the steps of executing a Merge step in Merge Sort on two sorted arrays:',
        options: [
          'Initialize pointers i=0, j=0, and an empty output array',
          'Compare elements at array1[i] and array2[j]',
          'Append the smaller element to output and advance its pointer',
          'Copy any remaining elements from either array to output'
        ],
        explanation: 'Compare elements of both arrays sequentially, append the smaller, advance, and clean up any remaining elements.',
        pro_tip: 'This runs in O(N1 + N2) time and requires O(N1 + N2) auxiliary space.',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(N)' }
      }
    ]
  },
  'Sorting': {
    easy: [
      {
        id: 'z1_so_e1', type: 'cloze', difficulty: 'easy',
        narrative: 'A data pipeline needs to sort 10 billion records that don\'t fit in memory. The standard approach is ___, which divides data into sorted chunks that fit in RAM, writes them to disk, then merges the sorted chunks.',
        options: ['quicksort', 'external merge sort', 'radix sort', 'bucket sort'],
        correct_index: 1,
        explanation: 'External merge sort: (1) Read chunks into RAM, sort each with quicksort/heapsort, write to disk. (2) K-way merge the sorted chunks. This is how databases and Hadoop sort massive datasets.',
        pro_tip: 'External sort is the answer whenever data exceeds RAM. The merge step uses a min-heap of size K (number of chunks) for efficient K-way merging.',
        pattern: 'Sorting', complexity: { time: 'O(n log n)', space: 'O(memory_limit)' }
      },
    ],
    medium: [
      {
        id: 'z1_so_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data warehouse needs to distribute `n` records across `k` partitions such that records with the same customer_id always land in the same partition. What determines the partition?',
        options: ['Sort records by customer_id, split into k equal chunks', 'Hash(customer_id) mod k — consistent hash-based partitioning', 'Round-robin assignment by insertion order', 'Random partition with a lookup table for re-routing'],
        correct_index: 1,
        explanation: 'Hash partitioning: partition = hash(customer_id) % k ensures the same customer_id always maps to the same partition. This is deterministic, O(1) per record, and requires no coordination.',
        pro_tip: 'Hash partitioning is the backbone of distributed data systems (Kafka, Cassandra, DynamoDB). For rebalancing when k changes, consistent hashing minimizes data movement.',
        pattern: 'Sorting', complexity: { time: 'O(1) per record', space: 'O(1)' },
        followUp: {
          id: 'z1_so_m1_f',
          narrative: 'What happens if you use `hash(customer_id) % k`, but you frequently add or remove partitions (k changes)?',
          correct_answer: 'Almost every record will be reassigned to a new partition, causing massive data movement.',
          explanation: 'Using modulo arithmetic means changing K invalidates almost all hashes. You should use Consistent Hashing instead, which maps keys to a ring, minimizing data movement to just 1/k.',
          pro_tip: 'Rebalancing issues = Consistent Hashing.'
        }
      },
    ],
  },
  'Graph BFS/DFS': {
    medium: [
      {
        id: 'z1_gbd_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'An ETL workflow has `n` tasks with dependencies (task B requires task A to finish first). To find a valid execution order, or detect if circular dependencies make execution impossible, which algorithm do you use?',
        options: ['BFS level-order traversal of the dependency tree', 'Topological sort (Kahn\'s algorithm) on the DAG — detects cycles too', 'DFS and execute tasks in the order they\'re first visited', 'Sort tasks alphabetically and execute in sequence'],
        correct_index: 1,
        explanation: 'Topological sort on a DAG gives a valid execution order respecting all dependencies. Kahn\'s BFS-based algorithm: start with tasks that have no dependencies (in-degree 0), process them, reduce in-degrees. If not all tasks are processed, a cycle exists.',
        pro_tip: 'Topological sort = "respect all dependencies." If the graph has a cycle, topological sort fails — which is how you detect circular dependencies. Two approaches: Kahn\'s (BFS with in-degree) or DFS post-order reversal.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(n + m)', space: 'O(n + m)' },
        followUp: {
          id: 'z1_gbd_m1_f',
          narrative: 'If multiple valid topological sorts exist, how can you execute the tasks in parallel for maximum efficiency?',
          correct_answer: 'Using Kahn\'s algorithm, any tasks currently in the queue (in-degree of 0) can be executed concurrently.',
          explanation: 'Kahn\'s algorithm explicitly maintains a set/queue of nodes with no pending dependencies. In a distributed workflow engine like Airflow, these nodes are immediately dispatched to worker nodes.',
          pro_tip: 'Nodes with in-degree 0 are safe to parallelize.'
        }
      },
      {
        id: 'z1_gbd_m2', type: 'mcq', difficulty: 'medium',
        narrative: 'A mapping tool models a grid of land (1) and water (0). This DFS function counts the number of distinct islands (connected 1s). Find the bug:',
        code_snippet: 'def numIslands(grid):\n    count = 0\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == "1":\n                count += 1\n                dfs(grid, i, j)\n    return count\n\ndef dfs(grid, i, j):\n    if i<0 or i>=len(grid) or j<0 or j>=len(grid[0]) or grid[i][j] == "0": return\n    dfs(grid, i+1, j)\n    dfs(grid, i-1, j)\n    dfs(grid, i, j+1)\n    dfs(grid, i, j-1)',
        options: ['The DFS function doesn\'t return a value', 'The outer loop uses string "1" instead of integer 1', 'The DFS function does not mark visited cells, causing an infinite loop', 'The grid indices are flipped in the recursive calls'],
        correct_index: 2,
        explanation: 'During DFS, if you do not mark a cell as visited (e.g. by setting it to "0" or using a visited set), the recursion will infinitely bounce back and forth between two adjacent "1"s.',
        pro_tip: 'When traversing grids/graphs, ALWAYS mark nodes as visited immediately to prevent infinite cycles.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(M * N)', space: 'O(M * N)' }
      },
      {
        id: 'z1_gbd_m3', type: 'predict_output', difficulty: 'medium',
        narrative: 'What does this DAG topological sort snippet return?',
        code_snippet: 'def run():\n    graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}\n    indegree = {"A":0, "B":1, "C":1, "D":2}\n    queue = ["A"]\n    order = []\n    while queue:\n        node = queue.pop(0)\n        order.append(node)\n        for neighbor in graph[node]:\n            indegree[neighbor] -= 1\n            if indegree[neighbor] == 0:\n                queue.append(neighbor)\n    return order[-1]',
        options: ['"A"', '"B"', '"C"', '"D"'],
        correct_index: 3,
        explanation: 'This is Kahn\'s algorithm. "A" has 0 indegree, runs first. Then "B" and "C" run. Finally, "D" reaches 0 indegree and runs last. The last element appended is "D".',
        pro_tip: 'Topological sort ALWAYS ends with the nodes that have no outgoing dependencies.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(V + E)', space: 'O(V)' }
      }
    ],
  },
  'Heap/Priority Queue': {
    medium: [
      {
        id: 'z1_hp_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data lake has 100 sorted files, each containing millions of records. To produce a single globally sorted output, what\'s the standard approach?',
        options: ['Concatenate all files and sort — O(N log N)', 'Use a min-heap of size 100, always extracting the smallest across all files — O(N log 100)', 'Merge files pairwise like merge sort — O(N log 100) but more passes', 'Read all files into RAM and use quicksort — may exceed memory'],
        correct_index: 1,
        explanation: 'K-way merge with a min-heap of size K=100. Push the first element from each file into the heap. Extract-min, output it, push the next element from that file. O(N log K) total, O(K) space.',
        pro_tip: 'K-way merge is THE pattern for merging sorted streams in data engineering. Databases, Hadoop, and log aggregators all use this. The heap size equals the number of streams, not the data size.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(N log K)', space: 'O(K)' }
      },
      {
        id: 'z1_hp_m2', type: 'short_answer', difficulty: 'medium',
        narrative: 'You need to find the top 1,000 most active users out of a 1 billion record dataset that is continuously streaming. You cannot store all records in memory. What data structure solves this?',
        correct_answer: 'A min-heap of size 1000.',
        explanation: 'Maintain a min-heap. For each user, if their activity is higher than the top of the heap (the 1,000th most active so far), pop the heap and push the new user.',
        pro_tip: 'Top K streaming = Min Heap of size K. It ensures O(log K) insertion and O(K) memory.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(n log K)', space: 'O(K)' },
        followUp: {
          id: 'z1_hp_m2_f',
          narrative: 'Why use a min-heap to find the TOP K elements instead of a max-heap?',
          correct_answer: 'A min-heap keeps the SMALLEST of the top K elements at the root, making it easy to compare and evict it when a larger element arrives.',
          explanation: 'If you used a max-heap of size K, the root would be the largest element. You wouldn\'t easily know what the K-th largest element is to evict it. A min-heap perfectly exposes the threshold value.',
          pro_tip: 'Find Top K largest = Min-Heap. Find Top K smallest = Max-Heap.'
        }
      },
      {
        id: 'z1_hp_m3', type: 'complexity', difficulty: 'medium',
        narrative: 'What is the worst-case time complexity to insert an element into a Binary Heap of size $N$?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correct_index: 1,
        explanation: 'Insertion adds the element at the end of the tree and bubbles it up. The height of a binary heap is $\\log_2 N$, so it takes at most O(log N) comparisons/swaps.',
        pro_tip: 'Binary heap insertions are O(1) on average, but O(log N) in the worst case.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log N)', space: 'O(1)' }
      },
      {
        id: 'z1_hp_m4', type: 'ordering', difficulty: 'medium',
        narrative: 'Sort the steps to extract the minimum element from a Binary Min-Heap:',
        options: [
          'Replace root value with the last element of the heap',
          'Pop the last element from the array',
          'Compare new root with children and bubble down (heapify down) until heap property is restored',
          'Return the original root value'
        ],
        explanation: 'To pop the min, we save the root, replace it with the last element, pop the last element, and bubble down the new root to maintain min-heap structure.',
        pro_tip: 'Heapify down is crucial to maintain heap balance after root extraction.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ],
  },
  'Dynamic Programming': {
    medium: [
      {
        id: 'z1_dp_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data migration tool needs to find the minimum number of column edits (add, remove, rename) to transform Schema A into Schema B. Column names are strings of lengths `m` and `n`. This is equivalent to which classic problem?',
        options: ['Longest Common Subsequence — O(m × n)', 'Edit Distance (Levenshtein Distance) — O(m × n)', 'String matching (KMP algorithm) — O(m + n)', 'Longest Common Substring — O(m × n)'],
        correct_index: 1,
        explanation: 'This is Edit Distance: find the minimum insertions, deletions, and substitutions to transform one sequence into another. DP table dp[i][j] considers the optimal choice at each position.',
        pro_tip: 'Edit Distance is a foundational 2D DP problem. The three choices at each cell (insert, delete, replace) are exactly the three ways to transform the remaining sequences. Similar: LCS, sequence alignment.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(m × n)', space: 'O(m × n)' },
        followUp: {
          id: 'z1_dp_m1_f',
          narrative: 'If you only needed to know the size of the longest sequence of columns that remained UNCHANGED and in the SAME RELATIVE ORDER between both schemas, what problem is that?',
          correct_answer: 'Longest Common Subsequence (LCS).',
          explanation: 'Unlike Edit Distance which counts operations, LCS finds the length of the matching items that appear in the same order, skipping non-matching elements.',
          pro_tip: 'Comparing two sequences for similarity usually boils down to Edit Distance or Longest Common Subsequence.'
        }
      },
    ],
  },
  'Union Find': {
    medium: [
      {
        id: 'z1_uf_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data deduplication pipeline receives records of users. Some records share emails, others share phone numbers. If two records share ANY identifier, they belong to the same person. How do you group all aliases for the same person?',
        options: ['Sort records and compare adjacent ones', 'Union-Find (Disjoint Set) to connect components', 'Hash Map to track the most frequent identifier', 'Sliding Window over the identifiers'],
        correct_index: 1,
        explanation: 'Treat each identifier as a node. When a record has an email and phone, union those two nodes. Finally, find the connected components. Union-Find is perfect for dynamically clustering equivalence classes.',
        pro_tip: 'Union-Find is the standard algorithm for "Entity Resolution" in data engineering (grouping disparate records that belong to the same entity).',
        pattern: 'Union Find', complexity: { time: 'O(N * α(N))', space: 'O(N)' },
        followUp: {
          id: 'z1_uf_m1_f',
          narrative: 'To ensure Union-Find runs in nearly O(1) time per operation, what two optimizations must you implement?',
          correct_answer: 'Path Compression and Union by Rank (or Size).',
          explanation: 'Path compression flattens the tree during `find()`, while Union by Rank ensures the smaller tree is attached to the root of the larger tree during `union()`.',
          pro_tip: 'Without these two optimizations, Union-Find degrades to O(N) time per operation. With them, it becomes the inverse Ackermann function α(N) ~ O(1).'
        }
      }
    ]
  },
  'Backtracking': {
    medium: [
      {
        id: 'z1_bt_m1', type: 'short_answer', difficulty: 'medium',
        narrative: 'A test data generator needs to produce all possible valid combinations of 3 user roles (Admin, Editor, Viewer) to stress-test an API endpoint. Which algorithmic pattern is best suited for generating all permutations/combinations?',
        correct_answer: 'Backtracking (or Depth-First Search).',
        explanation: 'Backtracking recursively builds candidates and abandons them ("backtracks") as soon as it determines a candidate cannot be completed to a valid solution.',
        pro_tip: 'Any time you hear "generate all combinations", "find all permutations", or "solve a puzzle", the answer is Backtracking.',
        pattern: 'Backtracking', complexity: { time: 'O(N!)', space: 'O(N)' }
      }
    ]
  },
  'Intervals': {
    medium: [
      {
        id: 'z1_int_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A log analytics system receives server session logs as `[login_time, logout_time]`. You need to find the maximum number of concurrent sessions at any given time. What is the optimal approach?',
        options: ['Segment Tree to count active sessions', 'Merge overlapping intervals and count the result', 'Sweep Line algorithm: sort all start (+1) and end (-1) events, keep a running sum', 'Nested loops to check overlap at every second'],
        correct_index: 2,
        explanation: 'This is the "Meeting Rooms II" problem. Separate all times into events (start=+1, end=-1), sort them by time, and iterate. The maximum running sum is the peak concurrency.',
        pro_tip: 'For "maximum concurrent events", Sweep Line (Chronological Ordering) is vastly superior to merging intervals.',
        pattern: 'Intervals', complexity: { time: 'O(N log N)', space: 'O(N)' }
      },
      {
        id: 'z1_int_m2', type: 'short_answer', difficulty: 'medium',
        narrative: 'A cloud provider has a massive log of `[start_time, end_time]` server leases. They want to produce a summarized report that merges all overlapping lease intervals into continuous blocks. After sorting by start time, how do you merge them?',
        correct_answer: 'Iterate through the sorted intervals. If the current start time is less than or equal to the previous end time, update the previous end time to the max of both end times.',
        explanation: 'Sorting guarantees that any overlapping intervals are adjacent. A single pass can then merge them by extending the trailing interval\'s boundary.',
        pro_tip: 'Merge Intervals: Sort by start time. Merge if `current.start <= previous.end`.',
        pattern: 'Intervals', complexity: { time: 'O(N log N)', space: 'O(N)' }
      },
      {
        id: 'z1_int_m3', type: 'bug_hunt', difficulty: 'medium',
        narrative: 'This function merges overlapping intervals. Find the bug:',
        code_snippet: 'def mergeIntervals(intervals):\n    intervals.sort(key=lambda x: x[0])\n    merged = [intervals[0]]\n    for current in intervals[1:]:\n        previous = merged[-1]\n        if current[0] < previous[1]:\n            previous[1] = max(previous[1], current[1])\n        else:\n            merged.append(current)\n    return merged',
        correct_line_index: 5,
        options: ['Line 1 should sort by x[1] instead of x[0]', 'Line 5 should be `if current[0] <= previous[1]:` to handle exact touches', 'Line 4 should use `merged.pop()`', 'Line 6 should sum the intervals instead of taking the max'],
        correct_index: 1,
        explanation: 'If interval A ends at 10 and interval B starts at 10, they typically overlap and should merge into one contiguous block. The strict `<` operator misses this edge case.',
        pro_tip: 'Interval boundaries are notoriously tricky. Always clarify with the interviewer if [1,2] and [2,3] merge into [1,3].',
        pattern: 'Intervals', complexity: { time: 'O(N log N)', space: 'O(N)' }
      }
    ]
  },
  'Binary Search': {
    easy: [
      {
        id: 'z1_bs_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A massive log file contains records sorted chronologically by timestamp. You want to extract all log entries between two specific timestamps. What is the most efficient way to locate the start index of the target range?',
        options: ['Linear scan from the beginning — O(N)', 'Binary search to locate the boundary — O(log N)', 'Load into a hash map and check keys — O(N)', 'Use a sliding window — O(N)'],
        correct_index: 1,
        explanation: 'Since the log file is already sorted by timestamp, we can use binary search (specifically finding the lower bound) to locate the start index of the target range in O(log N) time.',
        pro_tip: 'Whenever search queries are performed on sorted data, Binary Search is the default optimal strategy.',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ],
    medium: [
      {
        id: 'z1_bs_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data pipeline records metrics in a sorted array of timestamps. Due to a system clock reset, some timestamps are duplicate. You need to find the FIRST occurrence of a specific timestamp. How do you modify binary search to guarantee finding the first index?',
        options: ['Stop as soon as target is found and scan left', 'If arr[mid] == target, set hi = mid and keep searching left', 'If arr[mid] == target, set lo = mid and keep searching right', 'Double the search step at each step'],
        correct_index: 1,
        explanation: 'In a standard binary search, finding a match returns it immediately. To find the first occurrence, when you find a match, you must update the high boundary to mid (`hi = mid`) and continue searching to see if there is an even earlier occurrence.',
        pro_tip: 'Binary search lower/upper bound updates are vital for duplicate handling.',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ]
  },
  'Stack/Queue': {
    easy: [
      {
        id: 'z1_sq_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'An ingestion pipeline buffers incoming stream events in memory before writing them to the database in batches. To guarantee that events are written in the exact order they were received, which buffer structure should be used?',
        options: ['A Stack (LIFO)', 'A Queue (FIFO)', 'A Hash Map', 'A Priority Queue'],
        correct_index: 1,
        explanation: 'A Queue guarantees First-In, First-Out (FIFO) processing, meaning events are written in the exact chronological order of their arrival.',
        pro_tip: 'FIFO requirements map directly to Queue structures.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(N)' }
      }
    ],
    medium: [
      {
        id: 'z1_sq_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A streaming data processor handles sliding time-window metrics. It needs to compute the maximum value in every window of size K. A developer suggests using a double-ended queue (deque) to maintain indices of candidates in a monotonically decreasing order. What is the time complexity per element using this monotonic queue approach?',
        options: ['O(K)', 'O(1) amortized', 'O(log K)', 'O(N log K)'],
        correct_index: 1,
        explanation: 'Each element index is pushed into and popped from the deque at most once. Therefore, the amortized work per element is O(1), making it highly efficient for real-time window calculations.',
        pro_tip: 'Monotonic Queue is a key pattern for min/max sliding window problems.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1) amortized', space: 'O(K)' }
      }
    ]
  },
  'Tree Traversal': {
    easy: [
      {
        id: 'z1_tt_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'An ETL job parses incoming raw JSON data containing nested hierarchies (e.g., users, their orders, and order items). To validate fields at the deepest leaf nodes (items) first before aggregating parent structures, which traversal style should the parser use?',
        options: ['Post-order Depth-First Search (DFS)', 'Pre-order Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Level-order Traversal'],
        correct_index: 0,
        explanation: 'Post-order traversal (Left, Right, Root) visits child/leaf nodes before visiting parent nodes, matching the need to process items before parent orders/users.',
        pro_tip: 'Post-order DFS is ideal when parent calculations depend on child calculations (e.g. file size sums).',
        pattern: 'Tree Traversal', complexity: { time: 'O(N)', space: 'O(H)' }
      }
    ],
    medium: [
      {
        id: 'z1_tt_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A data catalog catalogs categories as nodes in a tree. You need to print all categories level-by-level (e.g., Level 0 categories first, then all Level 1 categories, etc.). Which traversal algorithm and data structure should you use?',
        options: ['DFS with a Stack', 'BFS with a Queue', 'DFS with a Hash Map', 'BFS with a Priority Queue'],
        correct_index: 1,
        explanation: 'Level-by-level traversal is Breadth-First Search (BFS) which uses a Queue to visit nodes at depth `d` before nodes at depth `d+1`.',
        pro_tip: 'BFS = Queue. DFS = Stack.',
        pattern: 'Tree Traversal', complexity: { time: 'O(N)', space: 'O(W) where W is max width' }
      }
    ]
  },
  'Trie': {
    easy: [
      {
        id: 'z1_tri_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A log filtering system needs to block log lines that start with any IP address prefix from a blacklist (e.g., blocking `192.168.*`). Which data structure allows checking if a log line IP matches any blacklisted prefix in time proportional to the length of the IP address?',
        options: ['Hash Set of prefixes', 'Trie (Prefix Tree)', 'Segment Tree', 'Binary Search Tree'],
        correct_index: 1,
        explanation: 'A Trie (Prefix Tree) is designed for prefix searching. By storing the blacklist prefixes in a Trie, we can traverse paths matching characters in the IP address, completing in O(L) time where L is the length of the IP address.',
        pro_tip: 'Tries excel at prefix matching and route-table lookups.',
        pattern: 'Trie', complexity: { time: 'O(L) where L is IP length', space: 'O(total prefix chars)' }
      }
    ],
    medium: [
      {
        id: 'z1_tri_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'In a web analytics pipeline, you want to store millions of URL paths (e.g., `/api/v1/users`, `/api/v1/orders`) to compress common segments and allow fast count queries by prefix. A standard Trie uses too many empty pointers. What compressed variant of a Trie is best suited here?',
        options: ['Suffix Tree', 'Radix Tree (Patricia Trie)', 'Merkle Tree', 'B-Tree'],
        correct_index: 1,
        explanation: 'A Radix Tree (or Patricia Trie) is a space-optimized Trie where each node that is the only child is merged with its parent, compressing straight paths of single characters.',
        pro_tip: 'Radix Trees are heavily used in network routers and URL routers.',
        pattern: 'Trie', complexity: { time: 'O(L)', space: 'O(N) optimized' }
      }
    ]
  },
  'Bit Manipulation': {
    easy: [
      {
        id: 'z1_bit_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A data warehouse uses a bitmap index to represent whether customers have purchased certain product categories (1 = purchased, 0 = not). To find all customers who purchased BOTH category A (bit 0) and category B (bit 1), what bitwise operation should you perform between the two columns?',
        options: ['Bitwise OR (|)', 'Bitwise AND (&)', 'Bitwise XOR (^)', 'Bitwise NOT (~)'],
        correct_index: 1,
        explanation: 'The bitwise AND (&) operator yields 1 only if both bits are 1. Performing bitwise AND between the two category columns identifies customers with 1s in both positions.',
        pro_tip: 'Bitmap index operations leverage extremely fast CPU-level bitwise operations.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1) per word', space: 'O(1)' }
      }
    ],
    medium: [
      {
        id: 'z1_bit_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'You are optimizing a telemetry data pipeline. Sensor readings are packed into 64-bit integers to minimize network bandwidth. If a 12-bit value is stored starting at bit offset 16, how do you extract it?',
        options: ['(val >> 12) & 0xFFF', '(val >> 16) & 0xFFF', '(val & 0xFFF) << 16', '(val << 16) & 0xFFF'],
        correct_index: 1,
        explanation: 'To extract the value, first shift right by 16 (`val >> 16`) to move the target bits to the lowest positions. Then mask with `0xFFF` (which has 12 set bits) to clear all higher bits.',
        pro_tip: 'Shifting and masking is the primary way to unpack fields in binary protocols.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ]
  },
  'Greedy': {
    easy: [
      {
        id: 'z1_gr_e1', type: 'cloze', difficulty: 'easy',
        narrative: 'In data backup, you want to fit as many log files as possible onto a single hard drive of size S. If you sort files by size and copy the smallest file first until no more fit, you are using a ___ strategy, which is mathematically optimal for this problem.',
        options: ['greedy', 'dynamic programming', 'backtracking', 'divide and conquer'],
        correct_index: 0,
        explanation: 'Picking the smallest file first is a greedy strategy. This maximizes the number of files we can fit under size S, and it is optimal.',
        pro_tip: 'Knapsack with equal item values reduces to a simple sorting greedy approach.',
        pattern: 'Greedy', complexity: { time: 'O(N log N)', space: 'O(1)' }
      }
    ],
    medium: [
      {
        id: 'z1_gr_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'You have a set of ETL tasks with run durations. You want to schedule them on K worker nodes to minimize the time when the last worker finishes. This scheduling problem is NP-hard, but a greedy heuristic sorts tasks by duration descending and assigns each to the worker with the current minimum load. What is this heuristic called?',
        options: ['Kruskal\'s Algorithm', 'LPT (Longest Processing Time) Scheduling', 'Interval Scheduling', 'Knapsack Approximation'],
        correct_index: 1,
        explanation: 'LPT (Longest Processing Time) scheduling is a classic greedy approximation algorithm that assigns the longest tasks first to ensure a more balanced distribution on processors.',
        pro_tip: 'LPT scheduling guarantees an approximation ratio within 4/3 - 1/(3K) of optimal.',
        pattern: 'Greedy', complexity: { time: 'O(N log N + N log K)', space: 'O(K)' }
      }
    ]
  }
};
