/**
 * Zone 2 — Cloud
 * Distributed systems, AWS/GCP infra, load balancers, microservices, scaling
 * Difficulty mix: 40% easy, 60% medium
 */
export const ZONE_2_QUESTIONS = {
  'Hash Map': {
    easy: [
      {
        id: 'z2_hm_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A microservices platform maps service names to their IP addresses for routing. Lookups must be O(1) as thousands of requests per second hit the registry. Which structure?',
        options: ['Sorted list of services with binary search — O(log n)', 'Hash map from service name → IP address — O(1) average', 'Trie on service name prefixes — O(m) per lookup', 'Linked list of (name, IP) pairs — O(n) per lookup'],
        correct_index: 1,
        explanation: 'A hash map provides O(1) average lookup by service name. Perfect for high-throughput registries where latency per lookup matters.',
        pro_tip: 'Service discovery (Consul, etcd, DNS) is fundamentally a hash map problem. In distributed systems, the challenge becomes keeping the map consistent across nodes.',
        pattern: 'Hash Map', complexity: { time: 'O(1)', space: 'O(n)' },
        followUp: {
          id: 'z2_hm_e1_f',
          narrative: 'What if multiple IP addresses are registered under the same service name for high availability?',
          correct_answer: 'The Hash Map should map the service name to a List (or Set) of IP addresses, and the client/router picks one using Round Robin or another load balancing strategy.',
          explanation: 'DNS and service registries return multiple A-records (IPs) for a single host. The router uses this list to balance the load.',
          pro_tip: 'One-to-many mappings require the value in the Hash Map to be a collection.'
        }
      },
    ],
    medium: [
      {
        id: 'z2_hm_m1', type: 'cloze', difficulty: 'medium',
        narrative: 'A load balancer distributes requests across servers using ___ hashing, which maps both servers and request keys to positions on a ring. When a server is added or removed, only K/n keys need to be remapped (where K is total keys, n is servers), rather than rehashing everything.',
        options: ['linear', 'consistent', 'cryptographic', 'universal'],
        correct_index: 1,
        explanation: 'Consistent hashing minimizes key redistribution when nodes join or leave. Each server is placed on a hash ring; keys are assigned to the next server clockwise. Adding/removing a server only affects adjacent keys.',
        pro_tip: 'Consistent hashing is used in DynamoDB, Cassandra, CDNs, and load balancers. Virtual nodes (multiple ring positions per server) improve load balance.',
        pattern: 'Hash Map', complexity: { time: 'O(log n) with sorted ring', space: 'O(n)' },
        followUp: {
          id: 'z2_hm_m1_f',
          narrative: 'If one server is much more powerful than the others, how do you assign it more traffic on the hash ring?',
          correct_answer: 'Assign it more "virtual nodes". It gets placed at multiple different positions on the ring.',
          explanation: 'By hashing the powerful server multiple times (e.g. ServerA_1, ServerA_2, ServerA_3), it owns a larger total arc of the ring, absorbing proportionally more traffic.',
          pro_tip: 'Virtual Nodes fix uneven traffic distribution in Consistent Hashing.'
        }
      },
    ],
  },
  'Graph BFS/DFS': {
    medium: [
      {
        id: 'z2_gbd_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A microservices architecture has `n` services with `m` dependencies. If Service A goes down, which downstream services are impacted? You need to find ALL transitively affected services.',
        options: ['Check only direct dependencies of Service A — O(m)', 'BFS/DFS from Service A through the dependency graph — O(n + m)', 'Sort services by dependency count and check top ones', 'Binary search for Service A in the dependency list'],
        correct_index: 1,
        explanation: 'Model services as graph nodes, dependencies as directed edges. BFS/DFS from the failed service traverses all reachable downstream services. This is the "blast radius" — O(n + m).',
        pro_tip: 'Failure propagation in microservices is a graph reachability problem. Circuit breakers and bulkheads are the engineering solutions to limit this blast radius.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(n + m)', space: 'O(n)' },
        followUp: {
          id: 'z2_gbd_m1_f',
          narrative: 'If the graph is cyclic (Service A calls B, B calls A), how do you prevent an infinite loop during your search?',
          correct_answer: 'Keep a "visited" Set to track nodes that have already been explored.',
          explanation: 'In cyclic graphs, both BFS and DFS will loop infinitely unless you check if the current node exists in the visited set before exploring its edges.',
          pro_tip: 'Cyclic graph traversals absolutely require a Visited Set.'
        }
      },
      {
        id: 'z2_gbd_m2', type: 'approach_review', difficulty: 'medium',
        narrative: 'A CD pipeline has `n` services with dependency constraints (Service B must deploy after Service A). An engineer proposes: "Sort services alphabetically and deploy in order." Why is this wrong, and what\'s the correct approach?',
        options: ['Use DFS and deploy in discovery order', 'Use topological sort on the dependency DAG to find a valid deployment order', 'Deploy all services simultaneously with retries on failure', 'Use priority queue sorted by number of dependencies'],
        correct_index: 1,
        explanation: 'Alphabetical order ignores dependencies entirely. Topological sort on the dependency DAG gives a valid order where every service deploys after its dependencies. Kahn\'s algorithm also detects circular dependencies.',
        pro_tip: 'Topological sort is the correct answer for any "valid ordering with prerequisites" problem: build systems (Make), package managers (npm install), task schedulers, deployment pipelines.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(n + m)', space: 'O(n + m)' },
        followUp: {
          id: 'z2_gbd_m2_f',
          narrative: 'What if Kahn\'s algorithm finishes, but the resulting sorted list doesn\'t contain all `n` services?',
          correct_answer: 'This implies there is a cycle (a circular dependency) in the graph.',
          explanation: 'Kahn\'s algorithm only processes nodes with an in-degree of 0. If there\'s a cycle, those nodes never drop to in-degree 0, so they are never added to the output list.',
          pro_tip: 'Length of topological sort < N = Cycle Detected.'
        }
      },
      {
        id: 'z2_gbd_m3', type: 'predict_output', difficulty: 'medium',
        narrative: 'Trace this topological sort that simulates microservice deployment. What is the final value of `deployed`?',
        code_snippet: 'def run():\n    deps = {"Auth": [], "DB": [], "API": ["Auth", "DB"], "Web": ["API"]}\n    deployed = []\n    def deploy(svc):\n        if svc in deployed: return\n        for d in deps[svc]:\n            deploy(d)\n        deployed.append(svc)\n    deploy("Web")\n    return deployed[-1]',
        options: ['"Auth"', '"DB"', '"API"', '"Web"'],
        correct_index: 3,
        explanation: 'This is a DFS-based topological sort. It recursively deploys dependencies before appending the requested service to the `deployed` list. Thus, the original requested service "Web" is always appended last.',
        pro_tip: 'DFS topological sorts naturally yield the dependencies first, and the root node last.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(V + E)', space: 'O(V)' }
      }
    ],
  },
  'Binary Search': {
    medium: [
      {
        id: 'z2_bs_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A cloud service needs to determine the minimum number of server instances to handle peak traffic. You can test if `k` instances can handle the load (binary yes/no). The range is 1 to 1000 instances. What\'s the fastest way to find the minimum?',
        options: ['Try 1, then 2, then 3... until it works — O(n) tests', 'Binary search on the number of instances — O(log n) tests', 'Start at 1000 and decrease until it fails — O(n) worst case', 'Try random values and converge — unpredictable'],
        correct_index: 1,
        explanation: 'The "can k instances handle it?" predicate is monotonic: false for small k, true for large k. Binary search finds the transition point in O(log 1000) ≈ 10 tests.',
        pro_tip: 'Binary search on answer: whenever you can phrase the problem as "what\'s the minimum/maximum value where a condition becomes true/false?" binary search the answer space.',
        pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' },
        followUp: {
          id: 'z2_bs_m1_f',
          narrative: 'If testing the load takes 5 minutes per test, how long will the worst-case binary search take for 1000 instances?',
          correct_answer: 'Roughly 50 minutes (10 steps * 5 minutes).',
          explanation: 'log2(1000) is roughly 10. Since each check is sequential and takes 5 minutes, 10 * 5 = 50 mins. Linear search would take up to 5000 minutes.',
          pro_tip: 'Log N scaling is critical when the verification step itself is slow or expensive.'
        }
      },
      {
        id: 'z2_bs_m2', type: 'cloze', difficulty: 'medium',
        narrative: 'A cloud storage system stores logs in indexed files. Each file contains sorted, fixed-size records. To locate a specific transaction ID in a file, we can use ___ to locate the exact record index in logarithmic time.',
        options: ['linear search', 'binary search', 'hashing', 'consistent hashing'],
        correct_index: 1,
        explanation: 'Since records are sorted and fixed-size, we can calculate record offsets and use binary search to locate the target transaction ID in O(log N) time without scanning linearly.',
        pro_tip: 'Binary search is only possible when random access to indices is O(1).',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ],
  },
  'Two Pointers': {
    medium: [
      {
        id: 'z2_tp_m1', type: 'bug_hunt', difficulty: 'medium',
        narrative: 'This function checks if a client has exceeded the rate limit of `maxRequests` in a `windowMs` time window. It uses a sorted queue of timestamps. Find the bug:',
        code_snippet: 'def isRateLimited(timestamps, now, windowMs, maxRequests):\n    # Remove expired timestamps\n    while len(timestamps) > 0 and timestamps[0] < now - windowMs:\n        timestamps.pop(0)\n    if len(timestamps) > maxRequests:\n        return True\n    timestamps.append(now)\n    return False',
        correct_line_index: 4,
        options: ['Line 3 should be `<=` instead of `<` for the boundary condition', 'Line 5 should be `>= maxRequests` to include the current request in the count', 'Line 7 should be placed before line 5 — the current request must be counted first', 'Line 3 should compare with `now + windowMs` instead of `now - windowMs`'],
        correct_index: 2,
        explanation: 'The current request\'s timestamp must be added to the queue BEFORE checking the count. Otherwise we\'re checking the limit without including the current request, allowing one extra request through.',
        pro_tip: 'Order of operations matters in rate limiters: (1) clean expired entries, (2) add current request, (3) check count. Getting this wrong creates an off-by-one that allows burst traffic.',
        pattern: 'Two Pointers', complexity: { time: 'O(1) amortized', space: 'O(maxRequests)' },
        followUp: {
          id: 'z2_tp_m1_f',
          narrative: 'Popping from the front of a standard list in Python is O(N). How do you fix this to guarantee O(1) removals?',
          correct_answer: 'Use a collections.deque (Double Ended Queue).',
          explanation: 'A deque allows O(1) appends and pops from both ends. Using `pop(0)` on a standard list forces all subsequent elements to shift memory addresses.',
          pro_tip: 'Standard array shift/pop(0) = O(N). Deque = O(1).'
        }
      },
      {
        id: 'z2_tp_m2', type: 'cloze', difficulty: 'medium',
        narrative: 'To implement a sliding window log rate limiter, we maintain a list of request timestamps and evict any timestamps that fall outside the current ___ window.',
        options: ['sliding', 'fixed', 'tumbling', 'session'],
        correct_index: 0,
        explanation: 'Sliding window logs keep precise timestamps and filter out logs older than (now - windowMs).',
        pro_tip: 'This provides perfect accuracy but consumes O(N) memory per client.',
        pattern: 'Two Pointers', complexity: { time: 'O(1) amortized', space: 'O(N)' }
      },
      {
        id: 'z2_tp_m5', type: 'complexity', difficulty: 'medium',
        narrative: 'What is the amortized time complexity per request in a Sliding Window Counter rate limiter?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correct_index: 0,
        explanation: 'Sliding window counters bucket requests into sub-windows, allowing O(1) calculations instead of scanning individual timestamps.',
        pro_tip: 'Using buckets trades precision for O(1) performance.',
        pattern: 'Two Pointers', complexity: { time: 'O(1)', space: 'O(B) (where B is bucket size)' }
      },
      {
        id: 'z2_tp_m6', type: 'ordering', difficulty: 'medium',
        narrative: 'Sort the routing steps of a DHT key lookup:',
        options: [
          'Hash the target key to get its identifier',
          'Locate the closest preceding node in your finger table',
          'Forward the query to that node',
          'Repeat until target node is reached'
        ],
        explanation: 'DHT Chord hashes keys to IDs, uses local routing fingers to find the closest neighbor, forwards, and repeats until reached.',
        pro_tip: 'Using O(log N) fingers bounds routing lookups to logarithmic complexity.',
        pattern: 'Two Pointers', complexity: { time: 'O(log N)', space: 'O(log N)' }
      }
    ],
  },
  'Stack/Queue': {
    medium: [
      {
        id: 'z2_sq_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A load balancer buffers incoming requests during traffic spikes. Requests should be processed in arrival order (FIFO). When the buffer is full, the oldest request is dropped. What\'s the ideal data structure?',
        options: ['Stack — last in, first out', 'Circular buffer / ring buffer — O(1) enqueue and dequeue', 'Priority queue sorted by arrival time', 'Linked list with head and tail pointers'],
        correct_index: 1,
        explanation: 'A circular buffer (ring buffer) provides O(1) enqueue and dequeue with a fixed-size array. When full, the write pointer overwrites the oldest entry. No memory allocation needed.',
        pro_tip: 'Ring buffers are ubiquitous in systems programming: network packet buffers, audio processing, log buffers, and producer-consumer queues. Fixed size = predictable memory = no GC pauses.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1) per operation', space: 'O(capacity)' },
        followUp: {
          id: 'z2_sq_m1_f',
          narrative: 'In a multi-threaded environment where many threads push requests concurrently, what must be added to the circular buffer?',
          correct_answer: 'A Lock (Mutex) or use of atomic compare-and-swap operations.',
          explanation: 'Multiple threads updating the head/tail pointers simultaneously causes race conditions. The buffer must be thread-safe.',
          pro_tip: 'Concurrent queues always require locks, semaphores, or atomic operations.'
        }
      },
      {
        id: 'z2_sq_m2', type: 'short_answer', difficulty: 'medium',
        narrative: 'Message processing systems like SQS or RabbitMQ sometimes fail to process messages. If a message fails 5 times, it is sent to a Dead-Letter Queue (DLQ). Does a queue process these failed messages Last-In-First-Out or First-In-First-Out?',
        correct_answer: 'First-In-First-Out (FIFO)',
        explanation: 'Queues always operate on a First-In-First-Out (FIFO) basis. The messages enter the DLQ in the order they failed and are read out in that same order for debugging.',
        pro_tip: 'A Queue is always FIFO. Period.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(N)' }
      },
      {
        id: 'z2_sq_m3', type: 'complexity', difficulty: 'medium',
        narrative: 'What is the worst-case search complexity to find a specific key in a Distributed Hash Table (DHT) like Chord with $N$ nodes?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correct_index: 1,
        explanation: 'DHT Chord uses a finger table routing mechanism where each hop covers half the remaining distance on the identifier ring, yielding O(log N) query hops.',
        pro_tip: 'Distributed consensus and routing structures usually scale logarithmically with membership.',
        pattern: 'Stack/Queue', complexity: { time: 'O(log N)', space: 'O(log N)' }
      },
      {
        id: 'z2_sq_m4', type: 'ordering', difficulty: 'medium',
        narrative: 'Sort the steps of an exponential backoff retry mechanism when a network call fails:',
        options: [
          'Wait for base_delay * 2^attempt duration',
          'Add jitter (random noise) to the delay to prevent thundering herd',
          'Retry the network request',
          'If request fails again, increment attempt count'
        ],
        explanation: 'First, calculate base backoff delay, add random jitter to it, sleep/wait, retry the request, and increment attempt count on failure.',
        pro_tip: 'Network retries without backoff and jitter can cause denial of service on your own backend.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z2_sq_m5', type: 'bug_hunt', difficulty: 'medium',
        narrative: 'This function implements a basic rate limiter using a token bucket. Find the bug:',
        code_snippet: 'def grantToken(bucket, rate, cap, now):\n    elapsed = now - bucket["last_update"]\n    bucket["tokens"] = max(cap, bucket["tokens"] + elapsed * rate)\n    bucket["last_update"] = now\n    if bucket["tokens"] >= 1:\n        bucket["tokens"] -= 1\n        return True\n    return False',
        correct_line_index: 2,
        options: [
          'Line 1 should subtract now from last_update',
          'Line 2 uses max() instead of min(), allowing tokens to exceed capacity',
          'Line 5 should be bucket["tokens"] += 1',
          'Line 3 should be placed after line 6'
        ],
        correct_index: 1,
        explanation: 'The capacity check must bound the tokens to `cap` using `min()`. Using `max(cap, ...)` causes the tokens to grow without limit as long as the elapsed time is positive.',
        pro_tip: 'Token buckets require ceiling restrictions. Always use min(cap, tokens + new_tokens).',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z2_sq_m6', type: 'cloze', difficulty: 'medium',
        narrative: 'In a distributed pub/sub system, a dead-letter queue is a queue that stores ___ messages that could not be processed successfully.',
        options: ['failed', 'expired', 'duplicate', 'orphaned'],
        correct_index: 0,
        explanation: 'Dead-letter queues collect failed message payloads so engineers can inspect why they caused runtime faults.',
        pro_tip: 'Dead-letter queues prevent infinite retry loops by segregating corrupt or unprocessable messages.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(N)' }
      },
      {
        id: 'z2_sq_m7', type: 'predict_output', difficulty: 'medium',
        narrative: 'Trace this ring buffer implementation. What does it return?',
        code_snippet: 'def run():\n    buf = [None] * 3\n    head = 0\n    for i in range(5):\n        buf[head] = i\n        head = (head + 1) % 3\n    return buf',
        options: ['[0, 1, 2]', '[3, 4, 2]', '[2, 3, 4]', '[4, 3, 2]'],
        correct_index: 1,
        explanation: 'The loop writes 0, 1, 2 into indices 0, 1, 2. Then it writes 3 into index 0, and 4 into index 1. The final buffer state is [3, 4, 2].',
        pro_tip: 'A ring buffer overwrites the oldest data when it wraps around, making it perfect for fixed-memory streaming.',
        pattern: 'Stack/Queue', complexity: { time: 'O(N)', space: 'O(K)' }
      }
    ],
  },
  'Dynamic Programming': {
    medium: [
      {
        id: 'z2_dp_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A packet must travel from node A to node B in a weighted network graph with no negative edges. Find the shortest total latency path. Which algorithm?',
        options: ['BFS — works for all graph types', 'Dijkstra\'s algorithm with a min-heap — O((V + E) log V)', 'Bellman-Ford — O(V × E)', 'DFS tracking minimum path weight'],
        correct_index: 1,
        explanation: 'Dijkstra\'s algorithm with a min-heap finds shortest paths from a source to all nodes in O((V + E) log V) for non-negative edge weights. BFS only works for unweighted graphs.',
        pro_tip: 'Match the shortest path algorithm to the edge weights: Unweighted → BFS. Non-negative weights → Dijkstra. Negative weights → Bellman-Ford. All pairs → Floyd-Warshall.',
        pattern: 'Dynamic Programming', complexity: { time: 'O((V + E) log V)', space: 'O(V)' },
        followUp: {
          id: 'z2_dp_m1_f',
          narrative: 'If the graph represents router links and there is a sudden fiber cut causing a negative routing loop, why would Dijkstra\'s algorithm fail?',
          correct_answer: 'Dijkstra assumes paths only get longer. Negative weights allow paths to get shorter, causing Dijkstra to falsely lock in suboptimal paths.',
          explanation: 'Dijkstra permanently finalizes a node\'s distance once it pops it from the heap. Negative edges break this greedy assumption. Bellman-Ford is required to handle/detect negative cycles.',
          pro_tip: 'Dijkstra = No negative edges. Bellman-Ford = Negative edges allowed.'
        }
      },
      {
        id: 'z2_dp_m2', type: 'mcq', difficulty: 'medium',
        narrative: 'A server rack has multiple nodes, each with a designated compute capacity. You want to pick a subset of nodes to maximize total capacity, but you cannot pick any two adjacent nodes (due to cooling constraints). Find the bug in this DP approach:',
        code_snippet: 'def maxCapacity(nodes):\n    if not nodes:\n        return 0\n    if len(nodes) == 1:\n        return nodes[0]\n    dp = [0] * len(nodes)\n    dp[0] = nodes[0]\n    dp[1] = max(nodes[0], nodes[1])\n    for i in range(2, len(nodes)):\n        dp[i] = max(dp[i-1], dp[i-2])\n    return dp[-1]',
        options: ['Line 9 should be `dp[i] = max(dp[i-1], dp[i-2] + nodes[i])`', 'Line 4 should return `0` instead of `nodes[0]`', 'Line 7 should be `dp[1] = nodes[1]`', 'Line 8 should iterate up to `len(nodes) - 1`'],
        correct_index: 0,
        explanation: 'The classic "House Robber" recurrence relation is `max(dp[i-1], dp[i-2] + current_value)`. The provided code forgets to add `nodes[i]` when choosing the `dp[i-2]` path, effectively ignoring the current node\'s capacity.',
        pro_tip: 'When you skip adjacent elements, always compare "skip current" vs "take current + optimal from two steps back".',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n)', space: 'O(n)' }
      }
    ],
  },
  'Heap/Priority Queue': {
    medium: [
      {
        id: 'z2_hp_m1', type: 'short_answer', difficulty: 'medium',
        narrative: 'A load balancer tracks the response times of 10,000 backend servers. You need to instantly route a new request to the server with the absolute lowest response time. Which data structure should you use to track and update the response times?',
        correct_answer: 'A Min-Heap (or Priority Queue).',
        explanation: 'A min-heap always keeps the server with the lowest response time at the root. When a response time changes, you update its position in O(log N) time, while finding the fastest server remains O(1).',
        pro_tip: 'Always mapping "fastest", "cheapest", or "smallest" to a Min-Heap.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log N) updates', space: 'O(N)' }
      },
      {
        id: 'z2_hp_m2', type: 'mcq', difficulty: 'medium',
        narrative: 'A cloud task worker system polls a message queue. Tasks have execution timestamps. We want to execute tasks in chronological order of their scheduled execution time. Which data structure maintains the task pool so the earliest task can always be fetched in O(1) time?',
        options: ['A standard FIFO queue', 'A min-heap (priority queue)', 'A circular ring buffer', 'A binary search tree'],
        correct_index: 1,
        explanation: 'A min-heap (priority queue) keying on scheduled execution timestamp allows retrieving the earliest task in O(1) time (from the root) and inserting/deleting in O(log N) time.',
        pro_tip: 'Consistently map chronological scheduling problems with dynamically changing sets to Min-Heaps.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(1) find-min, O(log N) insert/delete', space: 'O(N)' }
      }
    ]
  },
  'Greedy': {
    medium: [
      {
        id: 'z2_gr_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'A cloud provider has `n` virtual machines, each with a CPU requirement. Servers have a fixed CPU capacity. Minimize the number of servers needed. This is a variant of which classic problem?',
        options: ['Knapsack Problem — use DP for optimal packing', 'Bin Packing — greedy First Fit Decreasing gives a good approximation', 'Job Scheduling — sort by CPU and assign greedily', 'Graph Coloring — each server is a "color"'],
        correct_index: 1,
        explanation: 'This is Bin Packing (NP-hard for optimal). The First Fit Decreasing heuristic (sort VMs by CPU desc, place each in the first server with space) guarantees at most 11/9 × OPT + 6/9 bins.',
        pro_tip: 'Bin Packing is NP-hard, so interviews expect heuristics, not optimal solutions. First Fit Decreasing is the go-to approximation. Kubernetes and Borg use similar heuristics for pod scheduling.',
        pattern: 'Greedy', complexity: { time: 'O(n log n)', space: 'O(n)' },
        followUp: {
          id: 'z2_gr_m1_f',
          narrative: 'Why do we sort the VMs in DECREASING order of CPU size before packing them greedily?',
          correct_answer: 'Packing large items first ensures they fit. If you pack small items first, the large items might not fit anywhere at the end.',
          explanation: 'Large items are harder to fit into bins. By processing them first, you efficiently use the empty bins, then fill the remaining gaps with smaller items.',
          pro_tip: 'Always schedule the "hardest" or "largest" constraints first.'
        }
      },
    ],
  },
  'Union Find': {
    medium: [
      {
        id: 'z2_uf_m1', type: 'short_answer', difficulty: 'medium',
        narrative: 'You have a vast network of 10,000 servers across multiple datacenters. Every time a new fiber link is added between server A and B, you need to instantly answer queries like "Can server X communicate with server Y?" What data structure handles these dynamic connectivity queries best?',
        correct_answer: 'Union-Find (Disjoint Set)',
        explanation: 'When a link is added, you perform `union(A, B)`. To check connectivity, you perform `find(X) == find(Y)`. This processes dynamic connections much faster than running BFS/DFS for every query.',
        pro_tip: 'Dynamic connectivity = Union-Find.',
        pattern: 'Union Find', complexity: { time: 'O(α(N)) per query', space: 'O(N)' }
      }
    ]
  },
  'Intervals': {
    medium: [
      {
        id: 'z2_int_m1', type: 'mcq', difficulty: 'medium',
        narrative: 'Multiple distributed cron jobs acquire time-based leases `[start_time, end_time]` to run on a database. You need to combine overlapping leases to find the exact periods the database is completely locked. Which approach?',
        options: ['Store all leases in a HashSet', 'Sort leases by start time, then merge overlapping ones', 'Binary search on the end times', 'Use a queue and pop when end_time is reached'],
        correct_index: 1,
        explanation: 'This is the classic "Merge Intervals" problem. By sorting by start time, any overlapping intervals will be adjacent. You can then iterate once and merge them if `current.start <= previous.end`.',
        pro_tip: 'Merging overlapping windows requires a sort by start time.',
        pattern: 'Intervals', complexity: { time: 'O(N log N)', space: 'O(N) for output' },
        followUp: {
          id: 'z2_int_m1_f',
          narrative: 'If the leases are added continuously and you need to query if a specific timestamp is locked, would you run this merge algorithm on every query?',
          correct_answer: 'No, you would use an Interval Tree to query overlaps dynamically in O(log N) time.',
          explanation: 'Merging takes O(N log N). If you need fast queries on a dynamic set, you must use a tree-based structure specifically built for intervals.',
          pro_tip: 'Static queries = Sort + Merge. Dynamic queries = Interval Tree.'
        }
      }
    ]
  }
};
