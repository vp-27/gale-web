/**
 * FAANG-Level Interview Twists
 * These questions are longer (up to 5 sentences) and feature classic Blind 75 / NeetCode problems
 * but with a specific realistic or tricky constraint thrown in, mirroring real top-tier interviews.
 */

export const FAANG_TWISTS = {
  0: { // Zone 0 - Product
    'Hash Map': {
      easy: [
        {
          id: 'faang_z0_hm_1', type: 'mcq', difficulty: 'easy',
          narrative: 'You are building a real-time analytics dashboard that tracks unique visitors. You receive a massive, continuous stream of user IDs. To save memory, you cannot use a standard hash set because the number of unique users will eventually exceed RAM. You are asked to provide an approximate count of unique users with a 1% error margin. What data structure is designed exactly for this memory-constrained uniqueness problem?',
          options: ['A Hash Map with a rolling eviction policy', 'A Bloom Filter', 'HyperLogLog', 'A Trie with path compression'],
          correct_index: 2,
          explanation: 'HyperLogLog is a probabilistic data structure that estimates the cardinality (number of unique elements) of a massive dataset using a tiny, fixed amount of memory (often just a few kilobytes).',
          pro_tip: 'Bloom Filter = "Has this been seen?" (Membership). HyperLogLog = "How many unique things have been seen?" (Cardinality).',
          pattern: 'Hash Map', complexity: { time: 'O(1) per insert', space: 'O(1) fixed' }
        }
      ],
      medium: [
        {
          id: 'faang_z0_hm_2', type: 'approach_review', difficulty: 'medium',
          narrative: 'You need to implement a Least Recently Used (LRU) cache for a web server. The cache has a fixed capacity. When it gets full, the least recently accessed item must be evicted. A junior developer suggests using a Hash Map to store the data and an array to track access timestamps, scanning the array to find the oldest item on eviction. This makes eviction O(n). How do you optimize eviction to O(1)?',
          options: ['Use a Min-Heap based on timestamps instead of an array', 'Use a Hash Map combined with a Doubly Linked List', 'Use a Hash Map combined with a Queue', 'Use a Balanced Binary Search Tree sorted by timestamp'],
          correct_index: 1,
          explanation: 'A Hash Map gives O(1) key lookup, while a Doubly Linked List allows O(1) removal and insertion at the ends. When an item is accessed, move its node to the front of the list. When evicting, remove from the tail.',
          pro_tip: 'LRU Cache = Hash Map + Doubly Linked List. It is the most frequently asked design question in FAANG phone screens.',
          pattern: 'Hash Map', complexity: { time: 'O(1)', space: 'O(n)' }
        }
      ]
    },
    'Binary Search': {
      medium: [
        {
          id: 'faang_z0_bs_1', type: 'mcq', difficulty: 'medium',
          part: 1, totalParts: 2, partLabel: 'Pattern Recognition',
          diagramType: 'array_pointers',
          diagramData: { array: [4, 5, 6, 7, 0, 1, 2], left: 0, mid: 3, right: 6 },
          narrative: 'You are given a rotated sorted array of product prices. Look at the array pointers above. You need to find if target `0` exists in $O(\\log n)$ time. What is the fundamental insight to know which half to discard?',
          options: ['Find the pivot first using linear scan', 'At least one half of a split rotated array is strictly sorted', 'Use two pointers skipping the rotated portion', 'Binary search cannot be used'],
          correct_index: 1,
          explanation: 'When you pick a midpoint, either the left half [4..7] or right half [0..2] is guaranteed to be strictly sorted. Check if target falls within the sorted half; if not, search the other half.',
          pro_tip: 'Search in Rotated Sorted Array is a Blind 75 classic.',
          pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' }
        },
        {
          id: 'faang_z0_bs_2', type: 'cloze', difficulty: 'medium',
          part: 2, totalParts: 2, partLabel: 'Invariant Line',
          diagramType: 'array_pointers',
          diagramData: { array: [4, 5, 6, 7, 0, 1, 2], left: 4, mid: 5, right: 6 },
          narrative: 'The left half `[4, 5, 6, 7]` is sorted because `nums[left] <= nums[mid]`. To check if target `0` lies in the left half, what is the exact invariant condition?',
          code_snippet: 'if nums[left] <= target and target < nums[mid]:\n    right = ___',
          options: ['mid - 1', 'mid + 1', 'left + 1', 'right - 1'],
          correct_index: 0,
          explanation: 'If the target is within `[nums[left], nums[mid])`, we shrink the right pointer to `mid - 1`. Otherwise we search the right half by setting `left = mid + 1`.',
          pro_tip: 'Always set boundaries strictly based on whether target is contained in the sorted range.',
          pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' }
        }
      ]
    }
  },
  1: { // Zone 1 - Data
    'Two Pointers': {
      medium: [
        {
          id: 'faang_z1_tp_1', type: 'bug_hunt', difficulty: 'medium',
          narrative: 'You are building a water trap simulation (Container With Most Water). You are given an array of heights, and you want to find two lines that together with the x-axis form a container that holds the most water. Find the buggy line of code:',
          code_snippet: 'def maxArea(heights):\\n    max_area = 0\\n    left, right = 0, len(heights) - 1\\n    while left < right:\\n        width = right - left\\n        area = width * min(heights[left], heights[right])\\n        max_area = max(max_area, area)\\n        if heights[left] > heights[right]:\\n            left += 1\\n        else:\\n            right -= 1\\n    return max_area',
          correct_line_index: 7,
          options: ['Line 3 should initialize right to len(heights)', 'Line 6 should divide area by width', 'Line 8: the condition should be heights[left] < heights[right] to move the shorter pointer', 'Line 11 should return max_area / 2'],
          correct_index: 2,
          explanation: 'The area is limited by the shorter line. Changing Line 8 to heights[left] < heights[right] correctly moves the shorter pointer (left += 1) when left is shorter, and the taller pointer (right -= 1) otherwise. Modifying Line 9 or 11 alone cannot fix the code since both branches would still have swapped logic.',
          pro_tip: 'In Two Pointer problems involving boundaries or capacities, always move the limiting (bottleneck) pointer.',
          pattern: 'Two Pointers', complexity: { time: 'O(n)', space: 'O(1)' }
        }
      ]
    },
    'Graph BFS/DFS': {
      medium: [
        {
          id: 'faang_z1_gbd_1', type: 'short_answer', difficulty: 'medium',
          narrative: 'You are parsing a grid of islands (1s) and water (0s) from satellite data. You need to count the number of disconnected islands. You decide to iterate through the grid, and whenever you hit a 1, you increment your island count and trigger a traversal algorithm to mark all connected 1s as "visited". If you want to use the call stack to handle the traversal recursively, which algorithm are you implementing?',
          correct_answer: 'Depth-First Search (DFS).',
          explanation: 'Recursively exploring neighbors (up, down, left, right) relies on the call stack, which is a Depth-First Search approach. BFS would use an explicit Queue instead.',
          pro_tip: 'Number of Islands is the quintessential matrix traversal problem. DFS is usually written recursively, BFS iteratively with a queue.',
          pattern: 'Graph BFS/DFS', complexity: { time: 'O(m × n)', space: 'O(m × n)' }
        }
      ]
    }
  },
  2: { // Zone 2 - Cloud
    'Sliding Window': {
      medium: [
        {
          id: 'faang_z2_sw_1', type: 'mcq', difficulty: 'medium',
          narrative: 'A server logs a string of characters representing different types of requests. You want to find the longest continuous sequence of requests without any repeating character type (Longest Substring Without Repeating Characters). As you expand your sliding window to the right, you encounter a character that is already inside your window. What is the optimal O(N) way to adjust the window?',
          options: ['Clear the window completely and start over from the current character', 'Shrink the left side of the window one character at a time until the duplicate is gone', 'Instantly jump the left side of the window to the index right after the previous occurrence of the duplicate', 'Restart the window from the index where the duplicate was first seen'],
          correct_index: 2,
          explanation: 'By keeping a Hash Map of the most recent index of every character, when you hit a duplicate, you can instantly jump the `left` pointer to `map.get(char) + 1` (as long as it moves forward). This avoids the slow one-by-one shrinking.',
          pro_tip: 'Longest Substring Without Repeating Characters: Use a Map to store indices, and jump the left pointer. It turns an O(2N) sliding window into a strict O(N) one-pass solution.',
          pattern: 'Sliding Window', complexity: { time: 'O(N)', space: 'O(K)' }
        }
      ]
    }
  },
  3: { // Zone 3 - ML
    'Dynamic Programming': {
      hard: [
        {
          id: 'faang_z3_dp_1', type: 'approach_review', difficulty: 'hard',
          narrative: 'You are training a speech recognition model. You need to verify if an input string matches a specific regex pattern containing `.` (matches any single character) and `*` (matches zero or more of the preceding element). A greedy recursive approach checks all branches but causes catastrophic backtracking, resulting in O(2^N) time limit exceeded. How do you fix this?',
          options: ['Use a greedy queue to prioritize `*` expansions', 'Convert the strings to arrays and use two pointers', 'Use a 2D Dynamic Programming table where dp[i][j] represents if text up to i matches pattern up to j', 'Use the KMP (Knuth-Morris-Pratt) algorithm for pattern matching'],
          correct_index: 2,
          explanation: 'Regex matching with `*` is a classic 2D DP problem. At each step, if the pattern has a `*`, you look at the DP table to see if you can either skip the `*` (zero occurrences) or carry over a match from the previous text character (one or more occurrences).',
          pro_tip: 'Wildcard Matching / Regular Expression Matching are the hardest string DP problems. They always require a 2D table tracking the state of (text_index, pattern_index).',
          pattern: 'Dynamic Programming', complexity: { time: 'O(N × M)', space: 'O(N × M)' }
        }
      ]
    }
  },
  4: { // Zone 4 - Quant
    'Stack/Queue': {
      hard: [
        {
          id: 'faang_z4_sq_1', type: 'mcq', difficulty: 'hard',
          narrative: 'You are analyzing a histogram of stock volumes (an array of non-negative integers). You want to find the largest rectangular area that can be drawn entirely within the histogram bars. A brute-force check takes O(N²). You want to process this in a single pass O(N) using a Monotonic Stack. What exactly should the stack store?',
          options: ['The actual heights of the bars in strictly decreasing order', 'The indices of the bars in strictly increasing order of their heights', 'A running maximum of areas seen so far', 'The indices of the bars in strictly decreasing order of their heights'],
          correct_index: 1,
          explanation: 'The stack stores indices of bars in strictly increasing order of height. When you encounter a bar shorter than the top of the stack, you pop the stack. The popped bar is the "bottleneck height", and the new index and the new top of stack determine the "width".',
          pro_tip: '"Largest Rectangle in Histogram" is the ultimate Monotonic Stack problem. Whenever you need to find the "next smaller element" or "previous smaller element" to determine boundaries, use an increasing monotonic stack.',
          pattern: 'Stack/Queue', complexity: { time: 'O(N)', space: 'O(N)' }
        }
      ]
    }
  }
};
