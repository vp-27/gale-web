/**
 * Zone 0 — Product
 * General software engineering, product creation, UI state, user sessions, shopping carts
 * Difficulty mix: 100% easy
 */
export const ZONE_0_QUESTIONS = {
  'Hash Map': {
    easy: [
      {
        id: 'z0_hm_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A user adds `n` items to their cart. Before checkout, the system needs to verify if a promo code has already been applied. The promo codes are stored in an unsorted list. What\'s the most efficient way to check?',
        options: ['Scan the entire list each time — O(n)', 'Sort the list, then binary search — O(n log n) setup', 'Store promo codes in a hash set for O(1) lookups', 'Use a trie to prefix-match promo codes — O(m)'],
        correct_index: 2,
        explanation: 'A hash set provides O(1) average-case lookup. Insert all promo codes into the set once (O(n)), then each check is O(1). Perfect for membership testing.',
        pro_tip: 'Whenever you need fast "does this exist?" checks, hash set is your first thought. It trades O(n) space for O(1) lookup time.',
        pattern: 'Hash Map', complexity: { time: 'O(1) lookup', space: 'O(n)' },
        followUp: {
          id: 'z0_hm_e1_f',
          narrative: 'What if memory is severely constrained and you have billions of promo codes, but a small chance of false positives is acceptable?',
          correct_answer: 'Use a Bloom Filter instead of a Hash Set.',
          explanation: 'A Bloom Filter uses significantly less memory by hashing items into a bit array. It guarantees no false negatives, but allows some false positives.',
          pro_tip: 'When you hear "memory bottleneck", "membership check", and "false positives are OK", the answer is always Bloom Filter.'
        }
      },
      {
        id: 'z0_hm_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A product catalog needs to count how many times each item was viewed today. For every page view event, we increment a counter per item ID. The optimal data structure to maintain these counters is a ___ because it allows O(1) increment by key.',
        options: ['sorted array', 'hash map', 'binary search tree', 'linked list'],
        correct_index: 1,
        explanation: 'A hash map (dictionary) maps each item ID to its view count. Lookups and increments are O(1) average. This is the classic frequency counting pattern.',
        pro_tip: 'Frequency counting = hash map. This is one of the most common patterns in coding interviews. defaultdict(int) in Python, Map in JS.',
        pattern: 'Hash Map', complexity: { time: 'O(1) per update', space: 'O(n)' },
        followUp: {
          id: 'z0_hm_e2_f',
          narrative: 'What if we also need to efficiently retrieve the item with the highest view count at any given moment?',
          correct_answer: 'We could pair the hash map with a max-heap, or maintain a variable tracking the max view count and item ID during increments.',
          explanation: 'Tracking the max on the fly as we increment takes O(1) extra time. If we need the top K items, a heap or balanced BST would be required.',
          pro_tip: 'Always consider if you can maintain the answer on the fly (streaming) vs computing it at the end.'
        }
      },
      {
        id: 'z0_hm_e3', type: 'bug_hunt', difficulty: 'easy',
        narrative: 'This function should return `true` if any value appears at least twice in the array. Find the bug:',
        code_snippet: 'def hasDuplicate(nums):\n    seen = set()\n    for num in nums:\n        if num in seen:\n            return True\n        seen.add(num)\n    return True',
        correct_line_index: 6,
        options: ['Line 6 should be `seen.remove(num)` instead of `seen.add(num)`', 'Line 7 should return `False`, not `True` — no duplicates found', 'Line 2 should use a dict instead of a set', 'Line 4 should be `if num not in seen:`'],
        correct_index: 1,
        explanation: 'The function returns `True` even when no duplicates exist. After the loop completes without finding any duplicate, line 7 should return `False`.',
        pro_tip: 'Always verify your function\'s default return path. A common bug is returning the wrong value when the "not found" case is reached.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z0_hm_e3_f',
          narrative: 'If the array is already sorted, how could you optimize the space complexity?',
          correct_answer: 'Use two pointers to compare adjacent elements, reducing space complexity to O(1).',
          explanation: 'In a sorted array, duplicates are adjacent. A simple iteration comparing nums[i] and nums[i-1] takes O(n) time and O(1) space.',
          pro_tip: 'Sorting brings duplicates together. Always use this property if the input is already sorted.'
        }
      },
      {
        id: 'z0_hm_e4', type: 'short_answer', difficulty: 'easy',
        narrative: 'You have a list of user IDs and their corresponding profile objects. You frequently need to fetch a profile by ID. What data structure should you load this data into to ensure lookups happen in constant time?',
        correct_answer: 'You should load the data into a Hash Map (or Dictionary / Object) with the user ID as the key and the profile as the value.',
        explanation: 'Hash maps allow for O(1) retrieval by key. Using an array would require an O(n) linear scan to find a specific ID.',
        pro_tip: 'When you hear "fetch by ID", immediately think Hash Map.',
        pattern: 'Hash Map', complexity: { time: 'O(1)', space: 'O(n)' }
      },
      {
        id: 'z0_hm_e5', type: 'mcq', difficulty: 'easy',
        narrative: 'You need to find two prices in an array that add up exactly to a target gift card value. How can you solve this in O(n) time?',
        options: ['Use nested loops to check every pair', 'Sort the array and use binary search', 'Use a hash map to store seen prices and check for the complement', 'Use a queue to process prices one by one'],
        correct_index: 2,
        explanation: 'By storing each price in a hash map as you iterate, you can check if (target - current_price) exists in O(1) time. This completes the search in a single O(n) pass.',
        pro_tip: 'This is the classic Two Sum pattern. Hash map for the complement is the golden rule.',
        pattern: 'Hash Map', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z0_hm_e5_f',
          narrative: 'What if you are told to return all unique pairs that sum to the target, and the array contains duplicates?',
          correct_answer: 'Sort the array and use two pointers, skipping duplicate values to avoid redundant pairs.',
          explanation: 'A hash map can get messy with duplicate pair deduplication. Sorting the array (O(n log n)) and using two pointers inward naturally skips duplicates.',
          pro_tip: 'Two pointers on a sorted array is superior for avoiding duplicate triplets or pairs (like in 3Sum).'
        }
      },
      {
        id: 'z0_hm_e6', type: 'cloze', difficulty: 'easy',
        narrative: 'A chat application wants to display the first unique (non-repeating) character in a message string. The optimal approach uses a ___ to store the frequency of each character in the first pass, then a second pass finds the first character with a frequency of 1.',
        options: ['priority queue', 'hash map', 'binary search tree', 'stack'],
        correct_index: 1,
        explanation: 'A hash map (or fixed-size array if ASCII) counts frequencies in O(N). The second O(N) pass over the string checks the hash map to find the first character with count == 1.',
        pro_tip: 'Two passes + frequency map = standard string parsing pattern.',
        pattern: 'Hash Map', complexity: { time: 'O(N)', space: 'O(1) (bounded character set)' }
      },
      {
        id: 'z0_hm_e7', type: 'short_answer', difficulty: 'easy',
        narrative: 'You have two arrays of user IDs representing active users on Monday and active users on Tuesday. You want to find the exact set of users who were active on BOTH days. What is the most optimal approach?',
        correct_answer: 'Convert one array into a Hash Set, then iterate through the second array and check if each ID exists in the set.',
        explanation: 'Converting the first array to a Hash Set takes O(N) time. Iterating through the second array and checking the set takes O(M) time. Overall time is O(N + M).',
        pro_tip: 'Intersection of two collections = Hash Set.',
        pattern: 'Hash Map', complexity: { time: 'O(N + M)', space: 'O(min(N, M))' }
      },
      {
        id: 'z0_hm_e8', type: 'complexity', difficulty: 'easy',
        narrative: 'What is the average time complexity of looking up an item by ID in a Hash Map containing $N$ products?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
        correct_index: 0,
        explanation: 'Hash map uses a hash function to map keys to bucket indices, yielding constant time O(1) average lookup.',
        pro_tip: 'Average is O(1), but worst-case is O(N) if all keys collide in the same bucket.',
        pattern: 'Hash Map', complexity: { time: 'O(1)', space: 'O(N)' }
      },
      {
        id: 'z0_hm_e9', type: 'predict_output', difficulty: 'easy',
        narrative: 'Trace the output of this frequency counting code:',
        code_snippet: 'def run():\n    freq = {}\n    for char in "banana":\n        freq[char] = freq.get(char, 0) + 1\n    return freq["a"]',
        options: ['1', '2', '3', 'KeyError'],
        correct_index: 2,
        explanation: 'The string "banana" has three "a" characters. The frequency map correctly counts them, so `freq["a"]` is 3.',
        pro_tip: 'Using `.get(key, default)` is the Pythonic way to count frequencies without checking if the key exists first.',
        pattern: 'Hash Map', complexity: { time: 'O(N)', space: 'O(1)' }
      }
    ],
  },
  'Two Pointers': {
    easy: [
      {
        id: 'z0_tp_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A form input field needs to check if a username reads the same forwards and backwards, ignoring case. Given a string of `n` characters, what\'s the most space-efficient approach?',
        options: ['Reverse the string and compare — O(n) space', 'Use two pointers from both ends moving inward — O(1) space', 'Use a stack to push then pop characters — O(n) space', 'Convert to an array, sort, and compare — O(n log n)'],
        correct_index: 1,
        explanation: 'Two pointers: one at the start, one at the end. Compare characters (lowercased), move inward. If all pairs match, it\'s a palindrome. O(n) time, O(1) extra space.',
        pro_tip: 'Two pointers moving inward = palindrome checking and in-place array reversal. Always ask: "Can I solve this by working from both ends?"',
        pattern: 'Two Pointers', complexity: { time: 'O(n)', space: 'O(1)' },
        followUp: {
          id: 'z0_tp_e1_f',
          narrative: 'What if you are allowed to delete exactly one character to make it a palindrome? How does your approach change?',
          correct_answer: 'When a mismatch occurs, branch into two paths: skip the left character or skip the right character. If either remainder is a palindrome, return true.',
          explanation: 'This is "Valid Palindrome II". Since you can only delete one character, the first mismatch forces you to try dropping the left or the right character, taking O(n) overall.',
          pro_tip: 'For "at most k" problems, think about branching or backtracking when the condition breaks.'
        }
      },
      {
        id: 'z0_tp_e2', type: 'approach_review', difficulty: 'easy',
        narrative: 'Given a sorted array of user IDs and a target sum, find two IDs that add up to the target. A developer proposes: "For each element, iterate through the rest of the array to find its complement." This is O(n²). What\'s the bottleneck and the better approach?',
        options: ['Use binary search for each complement — O(n log n)', 'Use two pointers from both ends of the sorted array — O(n)', 'Use a hash map to store complements — O(n) but O(n) space', 'Sort the array first, then brute force — still O(n²)'],
        correct_index: 1,
        explanation: 'Since the array is already sorted, use two pointers: left at start, right at end. If sum < target, move left right. If sum > target, move right left. O(n) time, O(1) space.',
        pro_tip: 'For pair-sum on sorted arrays, two pointers beats hash map because it uses O(1) space. The sorted order is your free advantage — don\'t waste it.',
        pattern: 'Two Pointers', complexity: { time: 'O(n)', space: 'O(1)' },
        followUp: {
          id: 'z0_tp_e2_f',
          narrative: 'If the array was NOT sorted, would you sort it first to use two pointers, or use a hash map?',
          correct_answer: 'Use a hash map. Sorting takes O(n log n) time, while a hash map takes O(n) time and space.',
          explanation: 'Hash map achieves O(n) time, which is faster than O(n log n) sorting. However, if space is strictly O(1), sorting is the only option.',
          pro_tip: 'Time/space trade-offs are the crux of interviews. Hash map = fast but O(n) space. Sort = slower but O(1) space.'
        }
      },
      {
        id: 'z0_tp_e3', type: 'bug_hunt', difficulty: 'easy',
        narrative: 'This function removes all occurrences of a specific value from an array in-place. Find the bug:',
        code_snippet: 'def removeElement(nums, val):\n    k = 0\n    for i in range(len(nums)):\n        if nums[i] == val:\n            nums[k] = nums[i]\n            k += 1\n    return k',
        correct_line_index: 3,
        options: ['Line 5 should be `nums[i] = nums[k]`', 'Line 4 should be `if nums[i] != val:`', 'Line 6 should be `k -= 1`', 'The loop should run backwards'],
        correct_index: 1,
        explanation: 'We want to KEEP the elements that are NOT equal to `val`. The condition `if nums[i] == val:` keeps only the elements we want to remove.',
        pro_tip: 'In-place removal uses a slow pointer (k) for the next valid position and a fast pointer (i) to scan. Only write when the element is valid.',
        pattern: 'Two Pointers', complexity: { time: 'O(n)', space: 'O(1)' }
      },
      {
        id: 'z0_tp_e4', type: 'cloze', difficulty: 'easy',
        narrative: 'To reverse an array of elements in-place, the standard algorithm is to use ___, swapping elements and moving inward until they meet in the middle.',
        options: ['a hash map', 'two pointers', 'a stack', 'binary search'],
        correct_index: 1,
        explanation: 'Initialize a left pointer at 0 and a right pointer at the end. Swap the elements at these pointers, increment left, and decrement right until left >= right.',
        pro_tip: 'Reversing an array is the "Hello World" of two pointer problems.',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z0_tp_e5', type: 'ordering', difficulty: 'easy',
        narrative: 'Sort the steps of reversing an array in-place using Two Pointers:',
        options: [
          'Initialize left pointer at 0 and right pointer at N-1',
          'While left < right, swap elements at left and right',
          'Increment left and decrement right',
          'Terminate when left >= right'
        ],
        explanation: 'To reverse an array, place pointers at the ends, swap inward, and stop when they meet in the middle.',
        pro_tip: 'This is a classic O(N) time and O(1) space in-place manipulation.',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z0_tp_e6', type: 'predict_output', difficulty: 'easy',
        narrative: 'What will this Two Pointers code return?',
        code_snippet: 'def run():\n    arr = [1, 2, 3, 4, 5]\n    l, r = 0, len(arr) - 1\n    while l < r:\n        arr[l], arr[r] = arr[r], arr[l]\n        l += 1\n        r -= 1\n    return arr[2]',
        options: ['1', '2', '3', '5'],
        correct_index: 2,
        explanation: 'The code reverses the array in-place. The middle element (at index 2) is "3" and it remains exactly in the middle after the reversal.',
        pro_tip: 'When reversing an array with an odd length, the middle element never moves!',
        pattern: 'Two Pointers', complexity: { time: 'O(N)', space: 'O(1)' }
      }
    ],
  },
  'Sliding Window': {
    easy: [
      {
        id: 'z0_sw_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A website logs user activity timestamps. An analyst wants to find the maximum number of page views in any 5-minute window across `n` timestamps. What\'s the most efficient approach?',
        options: ['Check every possible 5-minute window with nested loops — O(n²)', 'Sort timestamps, use a sliding window with two pointers — O(n log n)', 'Use a sliding window over sorted timestamps — O(n)', 'Build a frequency histogram for each minute — O(max_time)'],
        correct_index: 2,
        explanation: 'With sorted timestamps, maintain a sliding window: expand the right boundary, and shrink the left when the window exceeds 5 minutes. Track the max window size. O(n) after sorting.',
        pro_tip: '"Max/min in any window of size K" → sliding window. The window slides once across the data, making it O(n) rather than checking every possible window.',
        pattern: 'Sliding Window', complexity: { time: 'O(n)', space: 'O(1)' },
        followUp: {
          id: 'z0_sw_e1_f',
          narrative: 'What if the timestamps arrive in real-time (streaming), and we only want to keep the last 5 minutes of data?',
          correct_answer: 'Use a Queue. Push new timestamps to the back, and pop old timestamps from the front if they are older than 5 minutes.',
          explanation: 'A queue perfectly models a sliding window over time. Popping expired elements ensures we only store the relevant window.',
          pro_tip: 'Streaming sliding window = Queue.'
        }
      },
      {
        id: 'z0_sw_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A product dashboard displays a "7-day rolling average" of daily sales. As each new day\'s data arrives, the oldest day is dropped and the newest is added. This is a classic ___ pattern where the window of size 7 slides across the time series.',
        options: ['divide and conquer', 'sliding window', 'dynamic programming', 'binary search'],
        correct_index: 1,
        explanation: 'A sliding window of fixed size 7 — add the new element, remove the oldest, recompute the average. Each step is O(1), making the entire operation O(n) for n days.',
        pro_tip: 'Rolling averages, moving sums, and windowed aggregations are all sliding window problems. If the window size is fixed, you can maintain a running sum for O(1) updates.',
        pattern: 'Sliding Window', complexity: { time: 'O(n)', space: 'O(1)' }
      },
      {
        id: 'z0_sw_e3', type: 'short_answer', difficulty: 'easy',
        narrative: 'You want to find the longest substring without repeating characters. What two data structures do you combine to solve this efficiently?',
        correct_answer: 'A Sliding Window (using two pointers) and a Hash Set (or Hash Map) to track character frequencies.',
        explanation: 'Expand the window by moving the right pointer. If a duplicate is found in the set, shrink the window from the left until the duplicate is removed.',
        pro_tip: 'Longest substring problems almost always use a sliding window with a hash map/set to track state inside the window.',
        pattern: 'Sliding Window', complexity: { time: 'O(n)', space: 'O(min(n, a))' },
        followUp: {
          id: 'z0_sw_e3_f',
          narrative: 'If the string only contains ASCII characters, can you optimize the hash set?',
          correct_answer: 'Yes, you can use a boolean array of size 128 or 256 instead of a hash set.',
          explanation: 'An array provides strictly O(1) lookup with zero hashing overhead, making it much faster in practice for known character sets.',
          pro_tip: 'Fixed character sets (like ASCII) usually imply array-based frequency maps.'
        }
      },
      {
        id: 'z0_sw_e4', type: 'bug_hunt', difficulty: 'easy',
        narrative: 'This function should find the maximum average of a contiguous subarray of size `k`. Find the bug:',
        code_snippet: 'def findMaxAverage(nums, k):\n    window_sum = sum(nums[:k])\n    max_avg = window_sum / k\n    for i in range(k, len(nums)):\n        window_sum += nums[i] - nums[i - k]\n        max_avg = max(max_avg, window_sum)\n    return max_avg',
        correct_line_index: 5,
        options: ['Line 2 should be `sum(nums[:k-1])`', 'Line 4 should iterate `range(1, len(nums) - k)`', 'Line 6 compares `max_avg` with `window_sum` instead of `window_sum / k`', 'The `window_sum` calculation on line 5 has an off-by-one error'],
        correct_index: 2,
        explanation: 'On line 6, the code updates `max_avg` using `window_sum` directly instead of dividing it by `k`. Since `window_sum` is K times larger than the average, this mathematically breaks the result.',
        pro_tip: 'When tracking averages, track the MAX SUM during the loop, and only divide by `k` at the very end to avoid floating-point inaccuracies and division overhead inside the loop.',
        pattern: 'Sliding Window', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z0_sw_e5', type: 'predict_output', difficulty: 'easy',
        narrative: 'Trace this sliding window function. What is the final value of `res`?',
        code_snippet: 'def run():\n    nums = [1, 1, 0, 1, 1, 1]\n    res, count = 0, 0\n    for num in nums:\n        if num == 1:\n            count += 1\n            res = max(res, count)\n        else:\n            count = 0\n    return res',
        options: ['2', '3', '4', '6'],
        correct_index: 1,
        explanation: 'This code finds the maximum consecutive 1s in the array. The longest sequence of 1s is at the end of the array, and its length is 3.',
        pro_tip: 'Sliding window sizes can be dynamic. Here, the "window" is the current sequence of 1s, which resets to 0 when it encounters a 0.',
        pattern: 'Sliding Window', complexity: { time: 'O(N)', space: 'O(1)' }
      }
    ],
  },
  'Binary Search': {
    easy: [
      {
        id: 'z0_bs_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A software release has `n` versions numbered 1 to n. Starting from some version, a breaking bug was introduced. You have an API `isBuggy(version)` that returns true/false. Find the first buggy version with minimum API calls.',
        options: ['Check each version from 1 to n — O(n) calls', 'Binary search: check the midpoint, narrow the range — O(log n) calls', 'Check from version n backwards — O(n) worst case', 'Random sampling of √n versions — O(√n) calls'],
        correct_index: 1,
        explanation: 'Binary search on a monotonic predicate: once a version is buggy, all subsequent versions are buggy. Check the midpoint — if buggy, search left; if not, search right. O(log n) calls.',
        pro_tip: 'Binary search works on any monotonic predicate (false, false, ..., true, true). You don\'t need a sorted array — just a boolean condition that "flips" at some point.',
        pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' },
        followUp: {
          id: 'z0_bs_e1_f',
          narrative: 'How would you find the buggy version if the number of versions is unknown (e.g. an infinite stream)?',
          correct_answer: 'Use exponential search: test versions 1, 2, 4, 8, 16... until finding a buggy one, then binary search between the last two bounds.',
          explanation: 'Exponential search finds an upper bound in O(log n) time. Once bounded, standard binary search applies. Very useful for unbounded arrays.',
          pro_tip: 'Unbounded binary search = Exponential backoff to find the window.'
        }
      },
      {
        id: 'z0_bs_e2', type: 'bug_hunt', difficulty: 'easy',
        narrative: 'This binary search should return the index of `target` in a sorted array, or -1 if not found. Find the bug:',
        code_snippet: 'def binarySearch(arr, target):\n    lo, hi = 0, len(arr)\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1',
        correct_line_index: 1,
        options: ['Line 5 should check if `arr[mid] is None` before comparison', 'Line 2 should be `hi = len(arr) - 1` to avoid out-of-bounds access', 'Line 4 should be `lo + (hi - lo) // 2` to avoid integer overflow', 'Line 3 should be `lo < hi` instead of `lo <= hi`'],
        correct_index: 1,
        explanation: 'With `hi = len(arr)`, the initial `mid` can equal `len(arr)`, accessing out-of-bounds and causing an IndexError. Using `hi = len(arr) - 1` keeps all indices valid. With `lo <= hi`, both endpoints are inclusive.',
        pro_tip: 'Binary search boundary bugs are the #1 source of errors. Always be explicit: is your range [lo, hi] or [lo, hi)? Match your initialization, comparison, and update logic to your choice.',
        pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' }
      },
      {
        id: 'z0_bs_e3', type: 'short_answer', difficulty: 'easy',
        narrative: 'A game leaderboard maintains scores in a strictly sorted array. A new player gets a score, and you need to find the exact index to insert this score to maintain the sorted order. What algorithmic pattern should you use to find the insertion index in O(log n) time?',
        correct_answer: 'Binary Search.',
        explanation: 'Binary search can easily be modified to return the insertion point if the target is not found (often the `low` or `left` pointer after the loop finishes).',
        pro_tip: 'Binary search isn\'t just for finding existing elements; it\'s perfectly suited for finding insertion boundaries in sorted collections.',
        pattern: 'Binary Search', complexity: { time: 'O(log n)', space: 'O(1)' }
      },
      {
        id: 'z0_bs_e4', type: 'cloze', difficulty: 'easy',
        narrative: 'To find the first occurrence of a specific item in a sorted product catalog list, we can use ___ to reduce the search space by half at each step.',
        options: ['linear search', 'binary search', 'hashing', 'bubble sort'],
        correct_index: 1,
        explanation: 'Binary search cuts the search space in half at each step by comparing the target with the middle element. On sorted arrays, this achieves logarithmic complexity O(log N).',
        pro_tip: 'Binary search is only applicable when the dataset is sorted and random-access is O(1).',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      },
      {
        id: 'z0_bs_e5', type: 'mcq', difficulty: 'easy',
        narrative: 'A user is scrolling through an infinitely long list of items. We want to find the boundary index where the items change from "cached" to "needs network fetch". If checking an index is cheap, how can we find this boundary index efficiently?',
        options: ['Linear scan from index 0', 'Exponential search to find bounds, then binary search', 'Randomly probe indices', 'Always check the last index of the array'],
        correct_index: 1,
        explanation: 'When the size of a sorted space is unknown or infinite, Exponential Search first finds an upper bound by testing index 1, 2, 4, 8, 16... until it exceeds the boundary. It then does standard binary search in that range. Total time is O(log P) where P is the boundary index.',
        pro_tip: 'Exponential search is the standard pattern when finding boundaries in unbounded search spaces.',
        pattern: 'Binary Search', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ],
  },
  'Stack/Queue': {
    easy: [
      {
        id: 'z0_sq_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A text editor needs to support undo (go back) and redo (go forward) operations efficiently. What data structure combination best supports O(1) undo and redo?',
        options: ['A single array with an index pointer', 'Two stacks: one for undo history, one for redo history', 'A queue for undo and a stack for redo', 'A doubly linked list of states'],
        correct_index: 1,
        explanation: 'Two stacks: on edit → push to undo stack, clear redo stack. On undo → pop from undo, push to redo. On redo → pop from redo, push to undo. All O(1) operations.',
        pro_tip: 'The two-stack pattern is universal: undo/redo, browser back/forward, and even implementing a queue. If you need to reverse the flow of LIFO, add a second stack.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1) per operation', space: 'O(n)' },
        followUp: {
          id: 'z0_sq_e1_f',
          narrative: 'What if you want to implement a custom queue using only stacks? How many stacks do you need?',
          correct_answer: 'Two stacks. One for pushing (inbox) and one for popping (outbox).',
          explanation: 'Push to the inbox. For pop/peek, if outbox is empty, transfer everything from inbox to outbox. This reverses the LIFO order to FIFO.',
          pro_tip: 'Amortized O(1) operations make the two-stack queue a classic interview trick.'
        }
      },
      {
        id: 'z0_sq_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A code linter checks if every opening bracket `(`, `{`, `[` has a matching closing bracket in the correct nesting order. The natural data structure for this is a ___ because it enforces Last-In-First-Out (LIFO) order matching the nesting structure.',
        options: ['queue', 'stack', 'hash map', 'priority queue'],
        correct_index: 1,
        explanation: 'A stack: push opening brackets, pop on closing brackets and verify the match. If the stack is empty at the end, all brackets are balanced. LIFO matches nesting.',
        pro_tip: 'Stack = nested structure. Brackets, HTML tags, function calls, expression parsing — anything with nesting uses a stack.',
        pattern: 'Stack/Queue', complexity: { time: 'O(n)', space: 'O(n)' }
      },
      {
        id: 'z0_sq_e3', type: 'short_answer', difficulty: 'easy',
        narrative: 'A customer support ticketing system receives requests throughout the day. They want to resolve requests in the exact order they arrived (First-In, First-Out). Which data structure is best for holding pending tickets?',
        correct_answer: 'A Queue.',
        explanation: 'A Queue enforces FIFO (First-In, First-Out) ordering, ensuring tickets are processed exactly in the order they arrived.',
        pro_tip: 'Queue = fair ordering (first come, first served). Stack = most recent first.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1) enqueue/dequeue', space: 'O(n)' }
      },
      {
        id: 'z0_sq_e4', type: 'mcq', difficulty: 'easy',
        narrative: 'In a web browser, the "Back" button functionality is typically implemented using which of the following data structures to keep track of visited URLs?',
        options: ['A Queue', 'A Stack', 'A Hash Map', 'A Singly Linked List'],
        correct_index: 1,
        explanation: 'A browser back stack works on a Last-In, First-Out (LIFO) basis. When you visit a new page, it is pushed onto the stack. When you click back, the most recently visited page is popped off.',
        pro_tip: 'Stacks are the go-to structure for tracking history, backtracking, and nested context execution.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1) push/pop', space: 'O(N)' }
      },
      {
        id: 'z0_sq_e5', type: 'cloze', difficulty: 'easy',
        narrative: 'In a real-time multiplayer lobby, new players join a queue to match with others. The lobby server processes player join requests in a ___ fashion to ensure fairness.',
        options: ['LIFO (Last-In-First-Out)', 'FIFO (First-In-First-Out)', 'Random', 'Priority-based'],
        correct_index: 1,
        explanation: 'Lobbies match players in the order they arrive (FIFO), which is modeled perfectly by a Queue data structure.',
        pro_tip: 'Queues represent "first come, first served" scenarios. Stacks represent "newest first" scenarios.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(N)' }
      }
    ],
  },
  'Tree Traversal': {
    easy: [
      {
        id: 'z0_tt_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A file system is represented as a tree where folders are internal nodes and files are leaves. To display all files, visiting the deepest files first before returning to parent folders, which traversal do you use?',
        options: ['Breadth-First Search (level by level)', 'Depth-First Search (go deep first)', 'Binary Search on filenames', 'Topological Sort on the folder tree'],
        correct_index: 1,
        explanation: 'DFS explores as deep as possible along each branch before backtracking. This matches "visit deepest files first, then backtrack to parent." Implemented with recursion or an explicit stack.',
        pro_tip: 'DFS = stack-based (recursion IS a stack). BFS = queue-based. DFS for "go deep" problems; BFS for "level-by-level" or shortest path.',
        pattern: 'Tree Traversal', complexity: { time: 'O(n)', space: 'O(h)' },
        followUp: {
          id: 'z0_tt_e1_f',
          narrative: 'If the directory tree is extremely deep and you hit a Stack Overflow Error, how would you fix the DFS implementation?',
          correct_answer: 'Convert the recursive DFS into an iterative DFS using an explicit stack data structure.',
          explanation: 'Recursion uses the call stack, which has a limited depth. An explicit stack uses the heap memory, allowing traversal of arbitrarily deep trees.',
          pro_tip: 'Iterative DFS is identical to BFS, just swap the Queue for a Stack.'
        }
      },
      {
        id: 'z0_tt_e2', type: 'bug_hunt', difficulty: 'easy',
        narrative: 'This recursive function calculates the maximum depth of a binary tree representing a DOM hierarchy. Find the bug:',
        code_snippet: 'def maxDepth(root):\n    if not root:\n        return 0\n    left_depth = maxDepth(root.left)\n    right_depth = maxDepth(root.right)\n    return left_depth + right_depth + 1',
        correct_line_index: 5,
        options: ['Line 2 should check `if root is None` explicitly', 'The return statement should be `return max(left_depth, right_depth) + 1`', 'The return statement should not add 1', 'The base case should return 1 instead of 0'],
        correct_index: 1,
        explanation: 'The depth of a tree is the MAXIMUM of its left and right subtrees, plus 1 for the current node. Adding `left_depth + right_depth` calculates the total number of nodes in the longest paths, which is incorrect.',
        pro_tip: 'Tree depth relies on `max()`. Tree size relies on `+`.',
        pattern: 'Tree Traversal', complexity: { time: 'O(N)', space: 'O(H)' }
      },
      {
        id: 'z0_tt_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'You want to search a nested directory structure as deep as possible down each folder branch before backtracking to explore sibling folders. Which traversal style does this describe?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'In-order Traversal', 'Binary Search'],
        correct_index: 0,
        explanation: 'A file directory is naturally structured as a tree. Depth-First Search (DFS) explores as deep as possible along each branch before backtracking, which is ideal for traversing nested subdirectories sequentially.',
        pro_tip: 'DFS is perfect for exhaustive branch searches, like directory size calculations or path finding.',
        pattern: 'Tree Traversal', complexity: { time: 'O(N)', space: 'O(H)' }
      },
      {
        id: 'z0_tt_e4', type: 'cloze', difficulty: 'easy',
        narrative: 'When querying a DOM tree in the browser using `document.getElementById`, the browser typically performs a ___ traversal to search for the element with the matching ID.',
        options: ['depth-first search', 'breadth-first search', 'binary search', 'in-order traversal'],
        correct_index: 0,
        explanation: 'DOM lookup APIs typically search the tree structure in a pre-order Depth-First Search (DFS) sequence (visiting parent, then left-to-right children recursively).',
        pro_tip: 'Most HTML document structure traversals use pre-order DFS.',
        pattern: 'Tree Traversal', complexity: { time: 'O(N)', space: 'O(H)' }
      }
    ],
  },
  'Dynamic Programming': {
    easy: [
      {
        id: 'z0_dp_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A user climbs a staircase of `n` steps, taking either 1 or 2 steps at a time. How many distinct ways can they reach the top? What\'s the correct approach?',
        options: ['Try all combinations recursively — O(2^n)', 'DP: ways(i) = ways(i-1) + ways(i-2), bottom-up — O(n)', 'Greedy: always take 2 steps when possible — O(n)', 'BFS treating each step as a node — O(n)'],
        correct_index: 1,
        explanation: 'This is the Fibonacci sequence. ways(0)=1, ways(1)=1, ways(i)=ways(i-1)+ways(i-2). Bottom-up DP fills an array in O(n). Can optimize to O(1) space with two variables.',
        pro_tip: 'When a DP recurrence only looks back a constant number of steps (1, 2, or k), you can reduce O(n) space to O(1) by keeping only the needed previous values. This is called "rolling array" optimization.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n)', space: 'O(1) optimized' },
        followUp: {
          id: 'z0_dp_e1_f',
          narrative: 'What if instead of returning the NUMBER of ways, you need to return all the ACTUAL paths?',
          correct_answer: 'Use backtracking (DFS) to explore and record all paths, since generating all paths fundamentally takes exponential time.',
          explanation: 'Dynamic programming only optimizes counting/optimization problems. If you must output all combinations, you cannot escape exponential time.',
          pro_tip: '"Count ways" = DP. "List all ways" = Backtracking.'
        }
      },
      {
        id: 'z0_dp_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'An app calculates checkout discounts. There are overlapping subproblems when computing the optimal discount combination. To avoid recalculating the same subproblem, we can store computed results in a cache. This optimization technique is called ___.',
        options: ['tabulation', 'memoization', 'greedy choice', 'sliding window'],
        correct_index: 1,
        explanation: 'Memoization is a top-down caching approach that stores the results of expensive function calls and returns the cached result when the same inputs occur again.',
        pro_tip: 'Memoization = Cache + Recursion. Tabulation = Iterative table filling.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(N)', space: 'O(N)' }
      },
      {
        id: 'z0_dp_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'You are designing a feature that calculates the minimum number of coins needed to make a specific change amount. If the coin denominations can be arbitrary, which algorithmic pattern guarantees the correct minimum?',
        options: ['Greedy Algorithm', 'Dynamic Programming', 'Binary Search', 'Sliding Window'],
        correct_index: 1,
        explanation: 'For arbitrary coin systems, a greedy approach can fail (e.g. coin values [1, 3, 4] for amount 6: greedy picks 4 + 1 + 1 (3 coins) while optimal is 3 + 3 (2 coins)). Dynamic programming explores all options and yields the absolute minimum.',
        pro_tip: 'Arbitrary denominations = DP. Canonical denominations (like US coins) = Greedy.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(Amount * N)', space: 'O(Amount)' }
      }
    ],
  },
  'Greedy': {
    easy: [
      {
        id: 'z0_gr_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A vending machine uses standard US denominations (25¢, 10¢, 5¢, 1¢) to make change for `n` cents. What\'s the greedy strategy to minimize coins?',
        options: ['Always use the largest denomination that fits — O(n)', 'Try all combinations with DP — O(n × denominations)', 'Sort coins by value and use each once — O(d log d)', 'Use BFS to find shortest path to target — O(n)'],
        correct_index: 0,
        explanation: 'For canonical coin systems (like US currency), greedy works: always pick the largest coin that fits. This doesn\'t work for arbitrary denominations (e.g., {1, 3, 4} making 6).',
        pro_tip: 'Greedy works for coin change ONLY with canonical denominations. For arbitrary coins, you MUST use DP. Always verify the greedy choice property before assuming greedy works.',
        pattern: 'Greedy', complexity: { time: 'O(n)', space: 'O(1)' },
        followUp: {
          id: 'z0_gr_e1_f',
          narrative: 'If the coin denominations were {1, 3, 4} and the target was 6, why would greedy fail, and what algorithm is required?',
          correct_answer: 'Greedy would pick 4, then two 1s (3 coins). DP explores all choices and picks two 3s (2 coins).',
          explanation: 'Non-canonical denominations break the greedy choice property. Dynamic programming (specifically bounded knapsack) is required to find the true minimum.',
          pro_tip: 'The classic "Coin Change" problem expects DP. Only use greedy if explicitly told the coins are canonical.'
        }
      },
      {
        id: 'z0_gr_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A courier needs to deliver packages. At each step, they choose to deliver to the closest remaining address. This "choose the local optimum at each step" strategy is the hallmark of a ___ algorithm.',
        options: ['dynamic programming', 'greedy', 'backtracking', 'divide and conquer'],
        correct_index: 1,
        explanation: 'A greedy algorithm makes the locally optimal choice at each stage in the hope of finding a global optimum. However, for many problems (like the Traveling Salesperson Problem), this does not guarantee the global optimum.',
        pro_tip: 'Greedy is fast but fragile. Always verify if the greedy choice property holds mathematically.',
        pattern: 'Greedy', complexity: { time: 'O(N^2) or O(N log N)', space: 'O(1)' }
      },
      {
        id: 'z0_gr_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'You are scheduling events in a single conference room. You want to maximize the number of non-overlapping events. Which greedy heuristic is mathematically guaranteed to find the optimal schedule?',
        options: ['Select the event that starts earliest', 'Select the event with the shortest duration', 'Select the event that ends earliest', 'Select the event with the fewest overlaps'],
        correct_index: 2,
        explanation: 'Selecting the interval/event that ends earliest leaves the maximum room/time for subsequent events. This greedy strategy is proven to be optimal (Interval Scheduling Profit maximization).',
        pro_tip: 'Earliest Deadline First or Earliest Finish Time is a very common greedy heuristic in scheduling.',
        pattern: 'Greedy', complexity: { time: 'O(N log N)', space: 'O(1) auxiliary' }
      }
    ],
  },
  'Sorting': {
    easy: [
      {
        id: 'z0_so_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A game needs to display the top 10 players from a list of `n` scores. What\'s more efficient than sorting the entire list?',
        options: ['Sort all n scores and take the top 10 — O(n log n)', 'Use a min-heap of size 10, scan all scores — O(n log 10) = O(n)', 'Use quickselect to find the 10th largest — O(n) average', 'Linear scan keeping 10 max variables — O(n) but messy'],
        correct_index: 1,
        explanation: 'A min-heap of size k=10: for each score, push to heap. If heap size > 10, pop the minimum. After scanning all scores, the heap contains the top 10. O(n log k) time.',
        pro_tip: 'For "top K" problems, a min-heap of size K is the standard approach. It\'s O(n log K) which beats O(n log n) sorting when K << n.',
        pattern: 'Sorting', complexity: { time: 'O(n log k)', space: 'O(k)' },
        followUp: {
          id: 'z0_so_e1_f',
          narrative: 'If the scores are integers bounded between 0 and 100, what is an even faster O(n) approach?',
          correct_answer: 'Bucket Sort or Counting Sort. Create an array of size 101 to count frequencies, then scan backwards.',
          explanation: 'When data has a small, known range, non-comparison sorts like Counting Sort run in strict O(n) time, bypassing the O(N log K) heap requirement.',
          pro_tip: 'Bounded integers? Counting sort is the ultimate cheat code.'
        }
      },
      {
        id: 'z0_so_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A SaaS dashboard displays the latest 5 transactions out of a user\'s thousands of history logs. A quick way to get the latest 5 without doing a full array sort is using a ___, which will maintain only the K most recent items.',
        options: ['bloom filter', 'min-heap', 'trie', 'hash map'],
        correct_index: 1,
        explanation: 'A min-heap of size K keeps the top K elements. When a new item comes, you push it and pop the smallest element if the size exceeds K.',
        pro_tip: 'Always associate "Top K" or "Latest K" with a Heap or Priority Queue.',
        pattern: 'Sorting', complexity: { time: 'O(n log K)', space: 'O(K)' }
      },
      {
        id: 'z0_so_e3', type: 'complexity', difficulty: 'easy',
        narrative: 'What is the worst-case time complexity of Selection Sort on an array of size $N$?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)', 'O(N^2)', 'O(2^N)'],
        correct_index: 4,
        explanation: 'Selection sort always performs $N \\times (N - 1) / 2$ comparisons, regardless of the input array order. Thus, its time complexity is always O(N^2).',
        pro_tip: 'Use selection sort only for small arrays or when swapping memory is extremely expensive.',
        pattern: 'Sorting', complexity: { time: 'O(N^2)', space: 'O(1)' }
      },
      {
        id: 'z0_so_e4', type: 'ordering', difficulty: 'easy',
        narrative: 'Sort the steps of Bubble Sort in correct order for one pass:',
        options: [
          'Initialize swap flag as false',
          'Loop from index 0 to N-2',
          'Compare element i and i+1',
          'If element i > i+1, swap them and set swap flag as true'
        ],
        explanation: 'During a pass of Bubble Sort, we initialize a swap flag, iterate adjacent pairs, compare, and swap if out of order, setting the swap flag to true.',
        pro_tip: 'Bubble Sort relies on adjacent elements comparisons to bubble the largest element to the end.',
        pattern: 'Sorting', complexity: { time: 'O(N^2)', space: 'O(1)' }
      }
    ],
  },
  'Heap/Priority Queue': {
    easy: [
      {
        id: 'z0_hp_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'Customer support tickets arrive with priority levels (1=critical, 5=low). The next ticket handled should always be the highest priority (lowest number), regardless of arrival order. Which data structure?',
        options: ['Queue (FIFO) — process in arrival order', 'Stack (LIFO) — most recent first', 'Min-heap / priority queue — always extract minimum priority', 'Sorted array — insert in order each time'],
        correct_index: 2,
        explanation: 'A min-heap always gives you the element with the highest priority (lowest number) in O(log n) time. Both insert and extract-min are O(log n).',
        pro_tip: 'Priority queue = heap. Use it when processing order differs from arrival order. Common in: task scheduling, Dijkstra\'s, K-way merge, median finding.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log n) per op', space: 'O(n)' },
        followUp: {
          id: 'z0_hp_e1_f',
          narrative: 'What happens if two tickets have the identical priority level? How does a min-heap decide which one to pop first?',
          correct_answer: 'A standard heap doesn\'t guarantee stable ordering. You must store an insertion timestamp alongside the priority to enforce FIFO on ties.',
          explanation: 'To make a heap "stable" (like a stable sort), you insert tuples like (priority, timestamp, item). The heap breaks priority ties using the timestamp.',
          pro_tip: 'Heaps are unstable. Remember the timestamp trick for real-world priority queues.'
        }
      },
      {
        id: 'z0_hp_e2', type: 'cloze', difficulty: 'easy',
        narrative: 'A notification service needs to dispatch user alerts. High-severity alerts must be processed before low-severity alerts, regardless of when they arrived. The ideal data structure to manage this queue is a ___.',
        options: ['standard queue', 'stack', 'priority queue', 'hash set'],
        correct_index: 2,
        explanation: 'A priority queue allows inserting items with associated priorities and extracting the element with the highest/lowest priority in O(log N) time.',
        pro_tip: 'Priority queues are internally backed by binary heaps in most standard libraries.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log N) insert/delete', space: 'O(N)' }
      },
      {
        id: 'z0_hp_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'You are implementing a "Top 10 Trending Products" widget on an e-commerce home page. Which data structure helps you maintain the top 10 products with the lowest overhead as new view counts stream in?',
        options: ['A sorted array of size 10', 'A min-heap of size 10', 'A max-heap of size N', 'A singly linked list'],
        correct_index: 1,
        explanation: 'A min-heap of size 10 keeps the 10 largest elements. The smallest of these 10 is at the root. When a new product view comes, if it is larger than the root, we pop the root and push the new product. This takes O(log 10) = O(1) per update.',
        pro_tip: 'Finding Top K items is a classic min-heap application.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(log K) per update', space: 'O(K)' }
      }
    ],
  },
  'Graph BFS/DFS': {
    easy: [
      {
        id: 'z0_gbd_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A social network has `n` users and `m` friendships. You want to find if a path of friendships connects User A to User B. What\'s the right approach?',
        options: ['Sort users by number of friends and check top ones', 'BFS from User A — if User B is visited, path exists', 'Binary search on the user list', 'Check if they share a mutual friend — O(m)'],
        correct_index: 1,
        explanation: 'Model users as graph nodes, friendships as edges. BFS from User A explores all reachable nodes level by level. If User B is found, a connection exists. O(n + m) time.',
        pro_tip: 'BFS gives shortest path in unweighted graphs. DFS also finds reachability but doesn\'t guarantee shortest path. For "is there a connection?" either works.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(n + m)', space: 'O(n)' },
        followUp: {
          id: 'z0_gbd_e1_f',
          narrative: 'If you use DFS instead of BFS, how could that impact performance if the graph is extremely large but the connection is just a friend of a friend?',
          correct_answer: 'DFS could go down an infinitely deep rabbit hole in another direction, while BFS finds shallow connections quickly.',
          explanation: 'BFS searches strictly layer by layer. DFS will traverse the deepest parts of a graph before checking neighbors. For close targets, BFS is far better.',
          pro_tip: 'Always use BFS for shortest paths or when you suspect the target is shallow.'
        }
      },
      {
        id: 'z0_gbd_e2', type: 'short_answer', difficulty: 'easy',
        narrative: 'In a social network graph where edges represent friendships, you want to find the degree of separation (shortest path) between two users. Which traversal algorithm must you use?',
        correct_answer: 'Breadth-First Search (BFS)',
        explanation: 'BFS explores the graph layer by layer, guaranteeing that the first time you reach the target node, you have found the shortest path (in an unweighted graph).',
        pro_tip: 'DFS is for exploring all possibilities or finding reachability. BFS is strictly required when you need the "shortest path" in unweighted graphs.',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(V + E)', space: 'O(V)' }
      },
      {
        id: 'z0_gbd_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'This function uses BFS to find if a path exists between startNode and endNode. Find the bug:',
        code_snippet: 'def hasPath(graph, startNode, endNode):\n    queue = [startNode]\n    while queue:\n        node = queue.pop(0)\n        if node == endNode:\n            return True\n        for neighbor in graph[node]:\n            queue.append(neighbor)\n    return False',
        options: ['Line 4 should check if `node` is None', 'Line 7 should be `queue.insert(0, neighbor)`', 'The code is missing a `visited` set to prevent infinite loops', 'Line 3 should be `queue.pop()` instead of `queue.pop(0)`'],
        correct_index: 2,
        explanation: 'Without a `visited` set to track which nodes have already been added to the queue, a graph with cycles will cause the BFS to run infinitely.',
        pro_tip: 'Always use a visited set in graph traversal unless you are absolutely certain the graph is a tree (acyclic).',
        pattern: 'Graph BFS/DFS', complexity: { time: 'O(V + E)', space: 'O(V)' }
      }
    ],
  },
  'Linked List': {
    easy: [
      {
        id: 'z0_ll_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A browser tracks page visits in a linked list. To detect if the user has entered a navigation loop (a page links back to a previously visited page), which algorithm is standard?',
        options: ['Store all visited pages in a hash set — O(n) space', 'Floyd\'s cycle detection (slow/fast pointers) — O(1) space', 'Reverse the list and check if it matches — O(n)', 'Sort the pages and check for duplicates — O(n log n)'],
        correct_index: 1,
        explanation: 'Floyd\'s algorithm uses two pointers: slow moves 1 step, fast moves 2 steps. If there\'s a cycle, they\'ll meet. O(n) time, O(1) space. The hash set approach also works but uses O(n) space.',
        pro_tip: 'Floyd\'s tortoise-and-hare algorithm is THE cycle detection method for linked lists. Bonus: after finding the cycle, you can find the cycle start by resetting one pointer to head.',
        pattern: 'Linked List', complexity: { time: 'O(n)', space: 'O(1)' },
        followUp: {
          id: 'z0_ll_e1_f',
          narrative: 'Once the slow and fast pointers meet, how do you locate the EXACT node where the cycle begins?',
          correct_answer: 'Reset the slow pointer to the head of the list, keep the fast pointer where they met, and move both one step at a time. They will meet at the cycle start.',
          explanation: 'This is the mathematical beauty of Floyd\'s algorithm. The distance from head to cycle start is equal to the distance from their meeting point to the cycle start.',
          pro_tip: 'Cycle start = move one pointer to head, step both by 1.'
        }
      },
      {
        id: 'z0_ll_e2', type: 'short_answer', difficulty: 'easy',
        narrative: 'A feature allows users to undo their previous navigation steps. To optimize memory, you store the history as a singly linked list. A new requirement asks you to reverse the entire history list in-place. What is the fundamental approach?',
        correct_answer: 'Iterate through the list using three pointers (prev, current, next) to reverse the `next` links one by one.',
        explanation: 'By keeping track of the previous node, you can update the current node\'s next pointer to point backwards. You need a temporary pointer to hold the next node before overwriting the link.',
        pro_tip: 'Reversing a linked list in-place with `prev`, `curr`, and `next` is a fundamental interview operation. O(n) time, O(1) space.',
        pattern: 'Linked List', complexity: { time: 'O(n)', space: 'O(1)' }
      },
      {
        id: 'z0_ll_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'A music player playlist is implemented as a singly linked list. When the user clicks "Next", the player moves to the next node. What is the main advantage of using a linked list over an array for representing this playlist?',
        options: ['Faster access to random songs in the playlist', 'O(1) insertion and deletion of songs anywhere in the playlist', 'Lower overall memory overhead per song', 'Automatic sorting of song titles'],
        correct_index: 1,
        explanation: 'Linked lists allow O(1) addition and deletion of nodes given a pointer to that location. Arrays require shifting elements, which takes O(N) time.',
        pro_tip: 'Linked lists trade random access capability (O(N) search) for fast insertions and deletions (O(1)).',
        pattern: 'Linked List', complexity: { time: 'O(1) insertion/deletion', space: 'O(N)' }
      }
    ],
  },
  'Intervals': {
    easy: [
      {
        id: 'z0_int_e1', type: 'mcq', difficulty: 'easy',
        narrative: 'A scheduling app needs to check if a new meeting overlaps with any existing meetings for a user. The meetings are stored as an array of `[start_time, end_time]` intervals. What is the most efficient way to detect an overlap?',
        options: ['Check every pair of meetings for overlap — O(n²)', 'Sort the meetings by start time, then check adjacent meetings — O(n log n)', 'Store the meetings in a hash set — O(1)', 'Use a queue to process meetings in order — O(n)'],
        correct_index: 1,
        explanation: 'By sorting the meetings by their start times, any overlapping meetings will be adjacent in the sorted array. You can then detect overlaps in a single O(n) pass.',
        pro_tip: 'For any interval scheduling or merging problem, step 1 is almost always: sort by start time.',
        pattern: 'Intervals', complexity: { time: 'O(n log n)', space: 'O(1) auxiliary' },
        followUp: {
          id: 'z0_int_e1_f',
          narrative: 'What if you need to repeatedly check for overlaps in a highly dynamic system where meetings are constantly added and removed?',
          correct_answer: 'Use a Segment Tree, Interval Tree, or a balanced BST (like a TreeMap).',
          explanation: 'Sorting the entire array on every insertion is O(n log n). An Interval Tree allows checking for overlaps and inserting new intervals in O(log n) time.',
          pro_tip: 'Dynamic intervals = Interval Tree or TreeMap.'
        }
      },
      {
        id: 'z0_int_e2', type: 'mcq', difficulty: 'easy',
        narrative: 'A calendar application needs to check if a user is busy during a requested meeting time `[start, end]`. The user\'s calendar has a list of non-overlapping, sorted meeting intervals. How fast can you check for conflicts?',
        options: ['O(N) by checking every meeting', 'O(log N) by binary searching the sorted intervals', 'O(1) using a hash map', 'O(N log N) by sorting the intervals first'],
        correct_index: 1,
        explanation: 'Since intervals are sorted and non-overlapping, we can use binary search (e.g. `bisect` or finding the index where target start fits) to locate the potential conflicting interval in O(log N) time.',
        pro_tip: 'Whenever intervals are already sorted, search queries can be optimized using Binary Search.',
        pattern: 'Intervals', complexity: { time: 'O(log N)', space: 'O(1)' }
      }
    ]
  },
  'Trie': {
    easy: [
      {
        id: 'z0_tri_e1', type: 'cloze', difficulty: 'easy',
        narrative: 'A search bar on an e-commerce site needs to provide real-time autocomplete suggestions as the user types. The most efficient data structure to store the dictionary of products for prefix matching is a ___.',
        options: ['hash map', 'binary search tree', 'trie', 'suffix array'],
        correct_index: 2,
        explanation: 'A Trie (prefix tree) is specifically designed for fast retrieval of strings sharing a common prefix. Finding all words starting with a prefix takes time proportional to the prefix length.',
        pro_tip: 'Autocomplete or "typeahead" = Trie. It is the undisputed king of prefix matching.',
        pattern: 'Trie', complexity: { time: 'O(prefix_length)', space: 'O(total_chars)' },
        followUp: {
          id: 'z0_tri_e1_f',
          narrative: 'A standard Trie uses a lot of memory because each node has many null pointers. How can you compress it?',
          correct_answer: 'Use a Radix Tree (or Patricia Trie) which merges nodes that have only one child.',
          explanation: 'A Radix Tree compresses paths where there are no branches, drastically reducing the number of nodes and pointers in memory.',
          pro_tip: 'Memory-optimized Trie = Radix Tree.'
        }
      },
      {
        id: 'z0_tri_e2', type: 'approach_review', difficulty: 'easy',
        narrative: 'A mobile keyboard wants to suggest the next possible letter based on what the user has typed so far. A developer suggests storing all valid words in a Hash Set and iterating over them to find prefix matches. What is the bottleneck?',
        options: ['Hash Set lookups are O(N) where N is the number of words', 'Hash Sets do not support prefix matching efficiently — you must iterate over all entries', 'Hash Sets use too much CPU cache', 'Hash Sets require binary search which is O(log N)'],
        correct_index: 1,
        explanation: 'Hash Sets are great for exact matches (O(1)), but they hash the entire string. To find all words starting with "app", you have to scan the entire set, completely defeating the O(1) benefit. A Trie allows you to navigate directly to the "app" node in O(length) time.',
        pro_tip: 'Never use Hash Maps or Sets for prefix matching or range queries. They destroy order and structure.',
        pattern: 'Trie', complexity: { time: 'O(prefix_length)', space: 'O(total_chars)' }
      },
      {
        id: 'z0_tri_e3', type: 'mcq', difficulty: 'easy',
        narrative: 'You are building a contact list search feature that lists suggestions as the user types letters. Why is a Trie more suitable than a Hash Map for this feature?',
        options: ['A Trie has faster exact lookups than a Hash Map', 'A Trie natively supports prefix matching, whereas a Hash Map only supports exact key lookups', 'A Trie uses significantly less memory than a Hash Map', 'A Trie keeps keys sorted alphabetically automatically'],
        correct_index: 1,
        explanation: 'A Trie organizes characters in a tree structure where nodes share common prefixes. Finding keys matching a prefix is done by traversing matching character paths (taking time proportional to prefix length), whereas a Hash Map requires scanning all keys.',
        pro_tip: 'Prefix matching = Trie. Do not use Hash Maps for prefix/range checks.',
        pattern: 'Trie', complexity: { time: 'O(L) where L is prefix length', space: 'O(total characters)' }
      }
    ]
  },
  'Bit Manipulation': {
    easy: [
      {
        id: 'z0_bit_e1', type: 'short_answer', difficulty: 'easy',
        narrative: 'A feature flag system stores the enabled status of 32 different beta features for a user. To be incredibly memory efficient, you store all 32 flags in a single integer. What operator do you use to check if the 3rd feature is enabled?',
        correct_answer: 'The Bitwise AND operator (&) combined with a bit shift.',
        explanation: 'You can check the i-th bit by doing `(flags & (1 << i)) != 0`. This uses 1 bit per feature instead of 1 byte (boolean).',
        pro_tip: 'Bitwise operations are the lowest-level optimization for state tracking. AND (&) checks bits, OR (|) sets bits, XOR (^) toggles bits.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z0_bit_e2', type: 'mcq', difficulty: 'easy',
        narrative: 'A user profile stores settings as bitwise flags in a single integer: `theme_dark = 1`, `notifications_enabled = 2`, `email_digest = 4`. Which operation enables the `notifications_enabled` setting without changing the other settings?',
        options: ['flags = flags & 2', 'flags = flags | 2', 'flags = flags ^ 2', 'flags = flags >> 2'],
        correct_index: 1,
        explanation: 'The bitwise OR operator (|) is used to set/enable specific bits. Doing `flags | 2` sets the second bit to 1, leaving the other bits unchanged.',
        pro_tip: 'Use bitwise OR (|) to set flags, AND (&) to clear/mask flags, and XOR (^) to toggle flags.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ]
  }
};
