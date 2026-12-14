/**
 * Curated Masterclass Lesson Bank
 * Offline hand-crafted interactive step-by-step visualizations, recipe formulas,
 * pitfalls, and Python blueprint templates for NeetCode 150 / LeetCode patterns.
 */

export const LESSON_BANK = {
  // 1. Sliding Window Masterclass
  sliding_window: {
    id: 'lesson_sliding_window_core',
    title: 'Masterclass: Sliding Window',
    description: 'The **Sliding Window** pattern converts costly nested $O(n^2)$ sub-array inspections into a linear $O(n)$ single-pass sweep by maintaining a dynamic range `[L...R]` across contiguous items.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Sliding Window',
    lessonPayload: {
      visualizerType: 'sliding_window',
      arrayItems: [2, 3, 1, 2, 4, 3],
      target: 7,
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 0,
          annotation: 'Initialize L=0, R=0. Current window [2], sum = 2 (target is 7). Sum is too small, expand window by advancing R.',
          stateSummary: 'Window [0..0], Sum = 2 < 7 → Expand R'
        },
        {
          stepIndex: 1,
          leftIndex: 0,
          rightIndex: 2,
          annotation: 'Advance R to 2. Window is now [2, 3, 1], sum = 6. Still below target 7, keep expanding.',
          stateSummary: 'Window [0..2], Sum = 6 < 7 → Expand R'
        },
        {
          stepIndex: 2,
          leftIndex: 0,
          rightIndex: 3,
          annotation: 'Advance R to 3. Window is now [2, 3, 1, 2], sum = 8 >= 7! Condition met (length = 4). Now shrink L to find minimal length.',
          stateSummary: 'Window [0..3], Sum = 8 >= 7 → VALID! Shrink L'
        },
        {
          stepIndex: 3,
          leftIndex: 1,
          rightIndex: 3,
          annotation: 'Advance L to 1. Window is now [3, 1, 2], sum = 6 < 7. Condition broke, so stop shrinking and expand R again.',
          stateSummary: 'Window [1..3], Sum = 6 < 7 → Expand R'
        },
        {
          stepIndex: 4,
          leftIndex: 4,
          rightIndex: 5,
          annotation: 'After further steps, window reaches [4, 3] at index [4..5] with sum = 7 >= 7 and optimal minimum length = 2!',
          stateSummary: 'Optimal Window [4..5], Length = 2 found!'
        }
      ],
      coreIntuition: 'Think of an accordion: expand right until the constraint is satisfied, then shrink left to optimize the window size.',
      recipeSteps: [
        '1. Initialize `left = 0` and an accumulator state (sum, freq map).',
        '2. Iterate `right` across the array, absorbing `nums[right]` into your window state.',
        '3. Use a `while` loop to shrink `left` as long as the window condition is valid (or invalid for fixed window).',
        '4. Update your answer (`minLen` or `maxLen`) inside the appropriate loop branch.'
      ],
      pitfalls: [
        'Off-by-one window length: Length is always `right - left + 1` (inclusive indices).',
        'Forgetting to subtract `nums[left]` from accumulator before incrementing `left++`.'
      ],
      codeTemplate: `def min_sub_array_len(target, nums):
    left = current_sum = 0
    min_len = float('inf')
    for right in range(len(nums)):
        current_sum += nums[right]
        while current_sum >= target:
            min_len = min(min_len, right - left + 1)
            current_sum -= nums[left]
            left += 1
    return 0 if min_len == float('inf') else min_len`,
      complexityNote: 'Time: O(n) amortized (each item visited at most twice). Space: O(1).'
    }
  },

  // 2. Two Pointers Masterclass
  two_pointers: {
    id: 'lesson_two_pointers_core',
    title: 'Masterclass: Two Pointers',
    description: 'The **Two Pointers** pattern leverages sorted order or symmetric boundaries to eliminate unnecessary comparisons, reducing $O(n^2)$ pair searches to $O(n)$.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Two Pointers',
    lessonPayload: {
      visualizerType: 'two_pointers',
      arrayItems: [1, 2, 4, 6, 8, 11, 15],
      target: 10,
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 6,
          annotation: 'Place L at index 0 (val 1) and R at index 6 (val 15). Sum = 1 + 15 = 16 > 10. Sum is too large, so decrement R.',
          stateSummary: '1 + 15 = 16 > 10 → Move R left'
        },
        {
          stepIndex: 1,
          leftIndex: 0,
          rightIndex: 5,
          annotation: 'R moves to index 5 (val 11). Sum = 1 + 11 = 12 > 10. Still too large, decrement R again.',
          stateSummary: '1 + 11 = 12 > 10 → Move R left'
        },
        {
          stepIndex: 2,
          leftIndex: 0,
          rightIndex: 4,
          annotation: 'R moves to index 4 (val 8). Sum = 1 + 8 = 9 < 10. Sum is now too small, so advance L to increase sum.',
          stateSummary: '1 + 8 = 9 < 10 → Move L right'
        },
        {
          stepIndex: 3,
          leftIndex: 1,
          rightIndex: 4,
          annotation: 'L moves to index 1 (val 2). Sum = 2 + 8 = 10 == 10! Target pair found at indices [1, 4] with values (2, 8).',
          stateSummary: '2 + 8 = 10 == Target! MATCH FOUND'
        }
      ],
      coreIntuition: 'Because the array is sorted, moving `L` strictly increases the sum while moving `R` strictly decreases it. Every step eliminates a whole row/column of the search space.',
      recipeSteps: [
        '1. Ensure input is sorted (or sort in O(n log n)).',
        '2. Place `left = 0` and `right = count - 1`.',
        '3. Compare `sum = nums[left] + nums[right]` with target:',
        '   - `sum == target`: Return indices or solution.',
        '   - `sum < target`: Increment `left++`.',
        '   - `sum > target`: Decrement `right--`.'
      ],
      pitfalls: [
        'Applying two pointers directly on unsorted inputs without sorting first.',
        'Using `left <= right` when duplicate elements cannot be paired with themselves (use `left < right`).'
      ],
      codeTemplate: `def two_sum(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        curr_sum = numbers[left] + numbers[right]
        if curr_sum == target:
            return [left, right]
        elif curr_sum < target:
            left += 1
        else:
            right -= 1
    return []`,
      complexityNote: 'Time: O(n) (or O(n log n) if sorting needed). Space: O(1).'
    }
  },

  // 3. Binary Search Masterclass
  binary_search: {
    id: 'lesson_binary_search_core',
    title: 'Masterclass: Binary Search',
    description: 'The **Binary Search** pattern halves the search space at every decision step by evaluating a monotonic condition, turning $O(n)$ scans into ultra-fast $O(\\log n)$.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Binary Search',
    lessonPayload: {
      visualizerType: 'binary_search',
      arrayItems: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91],
      target: 23,
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 9,
          midIndex: 4,
          annotation: 'Search range [0..9]. Mid index = 4 (val 16). Since 16 < 23, target must lie in the upper half. Set Low = Mid + 1 = 5.',
          stateSummary: 'Mid val 16 < Target 23 → Discard Left Half'
        },
        {
          stepIndex: 1,
          leftIndex: 5,
          rightIndex: 9,
          midIndex: 7,
          annotation: 'Search range [5..9]. Mid index = 7 (val 56). Since 56 > 23, target must lie in the lower half. Set High = Mid - 1 = 6.',
          stateSummary: 'Mid val 56 > Target 23 → Discard Right Half'
        },
        {
          stepIndex: 2,
          leftIndex: 5,
          rightIndex: 6,
          midIndex: 5,
          annotation: 'Search range [5..6]. Mid index = 5 (val 23). Mid value 23 == Target 23! Target found at index 5.',
          stateSummary: 'Mid val 23 == Target 23 → TARGET FOUND at index 5!'
        }
      ],
      coreIntuition: 'Binary search isn\'t just for sorted arrays—it works on ANY problem with a monotonic boolean predicate `F, F, F, T, T, T` (Search over Answer Space).',
      recipeSteps: [
        '1. Define search bounds `low` and `high`.',
        '2. Calculate midpoint safely using `mid = low + (high - low) // 2` to prevent integer overflow.',
        '3. Evaluate condition and eliminate half the search range (`low = mid + 1` or `high = mid - 1`).'
      ],
      pitfalls: [
        'Integer overflow bug: `(low + high) // 2` can overflow in standard 32-bit integers. Always write `low + (high - low) // 2`.',
        'Infinite loop on 2-element arrays: mismatch between `<` vs `<=` in while loop.'
      ],
      codeTemplate: `def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      complexityNote: 'Time: O(log n). Space: O(1).'
    }
  },

  // 4. Monotonic Stack Masterclass
  stack: {
    id: 'lesson_stack_core',
    title: 'Masterclass: Stack & Monotonic Stack',
    description: 'A **Monotonic Stack** maintains elements in strict increasing or decreasing order to find the *Next Greater Element* or *Previous Smaller Element* in $O(n)$ total time.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Stack / Queue',
    lessonPayload: {
      visualizerType: 'stack',
      arrayItems: [2, 1, 5, 6, 2, 3],
      target: 0,
      steps: [
        {
          stepIndex: 0,
          stackItems: ['2'],
          annotation: 'Push item "2" onto the stack. Stack now has 1 element [2].',
          stateSummary: 'Push(2) → Stack [2]'
        },
        {
          stepIndex: 1,
          stackItems: ['2', '1'],
          annotation: 'Push item "1" onto stack. Monotonic decreasing property holds (2 > 1).',
          stateSummary: 'Push(1) → Stack [2, 1]'
        },
        {
          stepIndex: 2,
          stackItems: ['2', '5'],
          annotation: 'Incoming "5" is greater than top "1"! Pop "1" (its next greater element is 5), then push "5".',
          stateSummary: 'Pop(1) because 5 > 1 → Push(5) → Stack [2, 5]'
        },
        {
          stepIndex: 3,
          stackItems: ['2', '5', '6'],
          annotation: 'Push item "6" onto stack. Stack now holds [2, 5, 6].',
          stateSummary: 'Push(6) → Stack [2, 5, 6]'
        }
      ],
      coreIntuition: 'Use a stack when you need to remember previous elements that are waiting for a future resolution event (matching brackets, next greater height, or daily temperatures).',
      recipeSteps: [
        '1. Initialize an empty stack (often storing array indices rather than values).',
        '2. For each element `nums[i]`, pop elements from stack while `nums[i] > nums[stack.top]` (for Next Greater).',
        '3. Record `nums[i]` as the answer for popped indices.',
        '4. Push current index `i` onto stack.'
      ],
      pitfalls: [
        'Storing raw values instead of indices: storing indices allows calculating both the next greater element AND the span/distance between them.'
      ],
      codeTemplate: `def next_greater_elements(nums):
    stack = []  # stores indices
    result = [-1] * len(nums)
    for i, num in enumerate(nums):
        while stack and num > nums[stack[-1]]:
            prev_idx = stack.pop()
            result[prev_idx] = num
        stack.append(i)
    return result`,
      complexityNote: 'Time: O(n) amortized (each index pushed and popped at most once). Space: O(n).'
    }
  },

  // 5. Tree Traversal Masterclass
  tree_traversal: {
    id: 'lesson_tree_traversal_core',
    title: 'Masterclass: Tree Traversal',
    description: 'Binary tree algorithms decompose into either **Breadth-First Search (BFS)** for level-by-level shortest paths, or **Depth-First Search (DFS)** for subtree aggregation.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Tree Traversal',
    lessonPayload: {
      visualizerType: 'tree_traversal',
      arrayItems: [4, 2, 7, 1, 3, 6, 9],
      steps: [
        {
          stepIndex: 0,
          treeActiveNode: 4,
          treeVisitedNodes: [4],
          annotation: 'Level 1: Root node 4 visited. Enqueue its children (2, 7).',
          stateSummary: 'Queue Level 1: [4]'
        },
        {
          stepIndex: 1,
          treeActiveNode: 2,
          treeVisitedNodes: [4, 2],
          annotation: 'Level 2: Dequeue 2, visit node 2. Enqueue its children (1, 3).',
          stateSummary: 'Queue Level 2: [2, 7]'
        },
        {
          stepIndex: 2,
          treeActiveNode: 7,
          treeVisitedNodes: [4, 2, 7],
          annotation: 'Level 2: Dequeue 7, visit node 7. Enqueue its children (6, 9).',
          stateSummary: 'Queue Level 2 finished: [4, 2, 7]'
        },
        {
          stepIndex: 3,
          treeActiveNode: 1,
          treeVisitedNodes: [4, 2, 7, 1],
          annotation: 'Level 3: Dequeue 1 (leaf node). No children to enqueue.',
          stateSummary: 'Traversing Level 3 leaves...'
        }
      ],
      coreIntuition: 'Use BFS with a queue when you need minimum depth, level averages, or shortest paths. Use DFS (recursion) for subtree properties like maximum depth or lowest common ancestor.',
      recipeSteps: [
        '1. Base case: `if not root: return base_value`',
        '2. Recursively solve for `left = dfs(root.left)` and `right = dfs(root.right)`.',
        '3. Combine results at root: `return 1 + max(left, right)`.'
      ],
      pitfalls: [
        'Forgetting the null/nil base case causes fatal recursion crashes.',
        'In BFS level-order, remember to capture `level_size = len(queue)` before the inner loop so newly added children don\'t corrupt current level bounds.'
      ],
      codeTemplate: `def level_order(root):
    if not root:
        return []
    queue = [root]
    result = []
    while queue:
        level_size = len(queue)
        current_level = []
        for _ in range(level_size):
            node = queue.pop(0)
            current_level.append(node.val)
            if node.left: queue.append(node.left)
            if node.right: queue.append(node.right)
        result.append(current_level)
    return result`,
      complexityNote: 'Time: O(n) (visits every node once). Space: O(w) for BFS where w is maximum width of tree.'
    }
  },

  // 6. Hash Map Masterclass
  hash_map: {
    id: 'lesson_hash_map_core',
    title: 'Masterclass: Hash Map Complement',
    description: 'The **Hash Map** pattern trades $O(n)$ auxiliary memory to achieve constant $O(1)$ expected lookup times, eliminating quadratic search loops.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Hash Map',
    lessonPayload: {
      visualizerType: 'two_pointers',
      arrayItems: [2, 7, 11, 15],
      target: 9,
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 0,
          annotation: 'Look at index 0 (val 2). Complement is 9 - 2 = 7. Map is empty. Store map[2] = 0.',
          stateSummary: 'Complement 7 not in map → Store {2: 0}'
        },
        {
          stepIndex: 1,
          leftIndex: 1,
          rightIndex: 1,
          annotation: 'Look at index 1 (val 7). Complement is 9 - 7 = 2. Key 2 exists in map at index 0! Return [0, 1].',
          stateSummary: 'Complement 2 FOUND in map! Return [0, 1]'
        }
      ],
      coreIntuition: 'Whenever a problem asks for "Find two elements that satisfy condition X", ask yourself: "If I am at element A, what exact complement B do I need? Have I seen B before?"',
      recipeSteps: [
        '1. Initialize `seen = {}` (val → index).',
        '2. For each `(i, num)`: compute `complement = target - num`.',
        '3. If `complement in seen`: solution found, return `[seen[complement], i]`.',
        '4. Else record `seen[num] = i`.'
      ],
      pitfalls: [
        'Inserting the current element into the map *before* checking the complement will allow an element to pair with itself.'
      ],
      codeTemplate: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
      complexityNote: 'Time: O(n). Space: O(n).'
    }
  },

  // 7. Dynamic Programming Masterclass
  dynamic_programming: {
    id: 'lesson_dp_core',
    title: 'Masterclass: Dynamic Programming',
    description: 'Dynamic Programming decomposes a problem into overlapping subproblems with optimal substructure, caching sub-results in a table to prevent exponential re-computation.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Dynamic Programming',
    lessonPayload: {
      visualizerType: 'two_pointers',
      arrayItems: [0, 1, 1, 2, 3, 5, 8],
      target: 8,
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 1,
          annotation: 'Base cases: dp[0] = 0, dp[1] = 1.',
          stateSummary: 'Base: dp[0]=0, dp[1]=1'
        },
        {
          stepIndex: 1,
          leftIndex: 1,
          rightIndex: 2,
          annotation: 'Compute dp[2] = dp[1] + dp[0] = 1 + 0 = 1.',
          stateSummary: 'Transition: dp[2] = 1'
        },
        {
          stepIndex: 2,
          leftIndex: 2,
          rightIndex: 3,
          annotation: 'Compute dp[3] = dp[2] + dp[1] = 1 + 1 = 2.',
          stateSummary: 'Transition: dp[3] = 2'
        },
        {
          stepIndex: 3,
          leftIndex: 5,
          rightIndex: 6,
          annotation: 'Subproblems build upon prior states without recalculating, reaching dp[6] = 8 in linear time!',
          stateSummary: 'Target dp[6] = 8 solved in O(n)!'
        }
      ],
      coreIntuition: 'The 3 Keys to DP: 1) State definition (what does dp[i] represent?), 2) Transition equation (how does dp[i] relate to earlier states?), 3) Base cases.',
      recipeSteps: [
        '1. State: `dp[i]` = optimal answer for prefix of length `i`.',
        '2. Base cases: Initialize `dp[0]` and `dp[1]`.',
        '3. Loop `i` from 2 to `n`: `dp[i] = transition(dp[i-1], dp[i-2], ...)`',
        '4. Optimize space: If `dp[i]` only depends on previous 2 states, use 2 rolling variables.'
      ],
      pitfalls: [
        'Unbounded loop bounds: iterating in the wrong direction for 0/1 knapsack.'
      ],
      codeTemplate: `def climb_stairs(n):
    if n <= 1:
        return 1
    prev2, prev1 = 1, 1
    for _ in range(2, n + 1):
        curr = prev1 + prev2
        prev2, prev1 = prev1, curr
    return prev1`,
      complexityNote: 'Time: O(n). Space: O(1) with rolling variables.'
    }
  },

  // 8. Linked List Masterclass
  linked_list: {
    id: 'lesson_linked_list_core',
    title: 'Masterclass: Linked List Pointer Rewiring',
    description: 'Linked list algorithms modify node `next` pointers in-place using temporary variables (`prev`, `curr`, `nextTemp`) with $O(1)$ extra space.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Linked List',
    lessonPayload: {
      visualizerType: 'two_pointers',
      arrayItems: [1, 2, 3, 4, 5],
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 1,
          annotation: 'Initialize prev = None, curr = Node(1). Save nextTemp = curr.next (Node 2).',
          stateSummary: 'prev = None, curr = 1, next = 2'
        },
        {
          stepIndex: 1,
          leftIndex: 0,
          rightIndex: 0,
          annotation: 'Rewire: curr.next = prev (1 -> None). Advance prev = 1, curr = 2.',
          stateSummary: 'Reversed link: 1 -> None'
        },
        {
          stepIndex: 2,
          leftIndex: 1,
          rightIndex: 2,
          annotation: 'Rewire: curr.next = prev (2 -> 1). Advance prev = 2, curr = 3.',
          stateSummary: 'Reversed link: 2 -> 1 -> None'
        }
      ],
      coreIntuition: 'Never overwrite a pointer without first saving its target in a temporary variable (`next_temp = curr.next`), otherwise the rest of the list is severed in memory.',
      recipeSteps: [
        '1. `prev = None`',
        '2. `curr = head`',
        '3. `while curr: next_temp = curr.next; curr.next = prev; prev = curr; curr = next_temp`',
        '4. `return prev`'
      ],
      pitfalls: [
        'Losing reference to the rest of the list before flipping pointers.',
        'Creating cycles by not setting the original head\'s next pointer to null.'
      ],
      codeTemplate: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev`,
      complexityNote: 'Time: O(n). Space: O(1).'
    }
  },

  // 9. Graph BFS / DFS Masterclass
  graph: {
    id: 'lesson_graph_core',
    title: 'Masterclass: Graph Traversal & Cycle Detection',
    description: 'Graphs differ from trees because they can contain **cycles**. Tracking a `visited` set is mandatory to prevent infinite loops and stack overflow.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Graph BFS / DFS',
    lessonPayload: {
      visualizerType: 'tree_traversal',
      arrayItems: [0, 1, 2, 3, 4],
      steps: [
        {
          stepIndex: 0,
          treeActiveNode: 0,
          treeVisitedNodes: [0],
          annotation: 'Start at source node 0. Add 0 to `visited` set. Enqueue neighbors [1, 2].',
          stateSummary: 'Visited = {0}, Queue = [1, 2]'
        },
        {
          stepIndex: 1,
          treeActiveNode: 1,
          treeVisitedNodes: [0, 1],
          annotation: 'Dequeue 1. Check visited: 1 is unseen. Add 1 to `visited`. Enqueue unvisited neighbors of 1.',
          stateSummary: 'Visited = {0, 1}'
        },
        {
          stepIndex: 2,
          treeActiveNode: 2,
          treeVisitedNodes: [0, 1, 2],
          annotation: 'Dequeue 2. All connected nodes reached in shortest BFS hop order.',
          stateSummary: 'Visited = {0, 1, 2} (Exploration complete)'
        }
      ],
      coreIntuition: 'Use BFS for shortest path in unweighted graphs (first time a node is reached is guaranteed to be minimum distance). Use DFS for topological sort or connected component coloring.',
      recipeSteps: [
        '1. Build adjacency list: `adj = collections.defaultdict(list)`.',
        '2. Maintain `visited = set()`.',
        '3. Enqueue start node and mark visited immediately upon enqueueing to avoid duplicate queue entries.'
      ],
      pitfalls: [
        'Marking visited upon dequeue instead of enqueue: allows the same neighbor to be added to the queue multiple times, causing exponential memory blowup.'
      ],
      codeTemplate: `def bfs(graph, start):
    visited = {start}
    queue = [start]
    while queue:
        node = queue.pop(0)
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return visited`,
      complexityNote: 'Time: O(V + E). Space: O(V).'
    }
  },

  // 10. Greedy & Intervals Masterclass
  intervals: {
    id: 'lesson_greedy_core',
    title: 'Masterclass: Intervals & Greedy Decisions',
    description: 'Interval problems almost always reduce to **sorting by start time (or end time)** and greedily merging or selecting non-overlapping segments.',
    type: 'lesson',
    difficulty: 'core',
    pattern: 'Intervals',
    lessonPayload: {
      visualizerType: 'two_pointers',
      arrayItems: [1, 3, 2, 6, 8, 10],
      steps: [
        {
          stepIndex: 0,
          leftIndex: 0,
          rightIndex: 1,
          annotation: 'Sort intervals by start time: [[1,3], [2,6], [8,10]]. Take first interval [1, 3] as current.',
          stateSummary: 'Current = [1, 3]'
        },
        {
          stepIndex: 1,
          leftIndex: 2,
          rightIndex: 3,
          annotation: 'Next interval is [2, 6]. Since start (2) <= current.end (3), they overlap! Merge: end = max(3, 6) = 6 → [1, 6].',
          stateSummary: 'Overlap! Merged to [1, 6]'
        },
        {
          stepIndex: 2,
          leftIndex: 4,
          rightIndex: 5,
          annotation: 'Next interval is [8, 10]. Since start (8) > current.end (6), no overlap. Append [1, 6] to result and start new interval [8, 10].',
          stateSummary: 'No overlap → Push [1, 6], New = [8, 10]'
        }
      ],
      coreIntuition: 'Greedy choice property: Sorting standardizes the timeline so you only have to compare each interval against the single most recently merged interval.',
      recipeSteps: [
        '1. Sort intervals by start time: `intervals.sort(key=lambda x: x[0])`.',
        '2. Add first interval to `merged = [intervals[0]]`.',
        '3. Loop through remaining: if `curr[0] <= merged[-1][1]`, merge by `merged[-1][1] = max(merged[-1][1], curr[1])`. Otherwise append.'
      ],
      pitfalls: [
        'Forgetting `max(merged[-1][1], curr[1])`: interval 2 could be entirely contained inside interval 1 (`[1, 5]` and `[2, 3]`).'
      ],
      codeTemplate: `def merge_intervals(intervals):
    if not intervals:
        return []
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for current in intervals[1:]:
        if current[0] <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], current[1])
        else:
            merged.append(current)
    return merged`,
      complexityNote: 'Time: O(n log n) due to sorting. Space: O(n).'
    }
  }
};

/**
 * Find the closest curated masterclass lesson for a given pattern string.
 * @param {string} patternName
 * @returns {Object} Masterclass Challenge Object
 */
export function getLessonForPattern(patternName = '') {
  const clean = (patternName || '').toLowerCase().trim();

  if (clean.includes('sliding') || clean.includes('window')) {
    return LESSON_BANK.sliding_window;
  } else if (clean.includes('two pointer') || clean.includes('pointers') || clean.includes('pointer')) {
    return LESSON_BANK.two_pointers;
  } else if (clean.includes('binary search') || clean.includes('search')) {
    return LESSON_BANK.binary_search;
  } else if (clean.includes('stack') || clean.includes('queue')) {
    return LESSON_BANK.stack;
  } else if (clean.includes('tree') || clean.includes('trie')) {
    return LESSON_BANK.tree_traversal;
  } else if (clean.includes('linked list') || clean.includes('list')) {
    return LESSON_BANK.linked_list;
  } else if (clean.includes('dynamic') || clean.includes('dp')) {
    return LESSON_BANK.dynamic_programming;
  } else if (clean.includes('graph') || clean.includes('bfs') || clean.includes('dfs') || clean.includes('topological') || clean.includes('union')) {
    return LESSON_BANK.graph;
  } else if (clean.includes('hash') || clean.includes('map') || clean.includes('set')) {
    return LESSON_BANK.hash_map;
  } else if (clean.includes('greedy') || clean.includes('interval')) {
    return LESSON_BANK.intervals;
  }

  return LESSON_BANK.two_pointers;
}
