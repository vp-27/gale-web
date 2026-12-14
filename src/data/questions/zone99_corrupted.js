/**
 * Zone 99 — Corrupted Sector (Hidden Zone)
 * Assembly, bit-shifting, raw memory, corrupted pointers, reverse engineering
 * Difficulty mix: 100% hard
 */
export const ZONE_99_QUESTIONS = {
  'Bit Manipulation': {
    hard: [
      {
        id: 'z99_bm_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A corrupted pointer flips the `k`-th bit of an address. Given the original address `addr`, which bitwise operation recovers the original from the corrupted value?',
        options: ['addr & ~(1 << k) — clear the bit', 'addr | (1 << k) — set the bit', 'addr ^ (1 << k) — XOR toggles the flipped bit back', 'addr >> k — shift right to remove the corruption'],
        correct_index: 2,
        explanation: 'XOR is self-inverse: if bit k was flipped by XOR, applying XOR again with the same mask restores the original. corrupt ^ (1 << k) = original. This works regardless of whether the bit was 0 or 1.',
        pro_tip: 'XOR properties: a ^ a = 0, a ^ 0 = a, a ^ b ^ b = a. XOR is used for: swap without temp, find missing number, find single non-duplicate, and simple encryption.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z99_bm_h2', type: 'bug_hunt', difficulty: 'hard',
        narrative: 'This function should count the number of set bits (1s) in a 32-bit integer using Brian Kernighan\'s algorithm. Find the bug:',
        code_snippet: 'def countBits(n):\\n    count = 0\\n    while n != 0:\\n        n = n & (n + 1)\\n        count += 1\\n    return count',
        correct_line_index: 3,
        options: ['Line 3 should be `n > 0` to handle negative numbers', 'Line 4 should be `n & (n - 1)` — this clears the lowest set bit', 'Line 4 should be `n >> 1` to shift right each iteration', 'Line 2 should start at 1, not 0'],
        correct_index: 1,
        explanation: 'Brian Kernighan\'s trick: `n & (n - 1)` clears the lowest set bit. Using `n & (n + 1)` is wrong — it clears trailing 1s but doesn\'t count individual bits. The correct operation removes exactly one set bit per iteration.',
        pro_tip: 'n & (n-1) removes the lowest set bit. n & (-n) isolates the lowest set bit. These two bit tricks are the foundation of many bit manipulation algorithms.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(set bits)', space: 'O(1)' }
      },
      {
        id: 'z99_bm_h3', type: 'short_answer', difficulty: 'hard',
        narrative: 'You are receiving a 32-bit integer over a network from a Big-Endian system, but your local architecture is Little-Endian. You must reverse the byte order. What sequence of bitwise operations is required?',
        correct_answer: 'You must use bitwise shifts and OR operations to swap the bytes: (x >> 24) | ((x >> 8) & 0xff00) | ((x << 8) & 0xff0000) | (x << 24).',
        explanation: 'To reverse endianness (ntohl/htonl), you isolate each of the 4 bytes using bitwise AND masks, shift them to their mirrored positions, and bitwise OR them back together.',
        pro_tip: 'Many CPUs have a single instruction for this (bswap in x86), but knowing the bitwise math is a classic C/C++ interview question.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z99_bm_h4', type: 'complexity', difficulty: 'hard',
        narrative: 'What is the time complexity to find the single odd-occurring element in an array of size $N$ using bitwise XOR?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)', 'O(N^2)'],
        correct_index: 2,
        explanation: 'We XOR all elements of the array in a single linear pass. Since XOR is commutative and associative, all double-occurring elements cancel out, leaving the odd element in O(N) time and O(1) space.',
        pro_tip: 'XOR is self-inverse (x ^ x = 0). XORing the entire array cancels all pairs.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z99_bm_h5', type: 'ordering', difficulty: 'hard',
        narrative: 'Sort the operations of reversing a 32-bit integer\'s bit order using divide-and-conquer masks:',
        options: [
          'Swap adjacent 16-bit blocks using mask 0x0000FFFF',
          'Swap adjacent 8-bit blocks using mask 0x00FF00FF',
          'Swap adjacent 4-bit blocks using mask 0x0F0F0F0F',
          'Swap adjacent 2-bit and 1-bit blocks using masks 0x33333333 and 0x55555555'
        ],
        explanation: 'Reversing bits recursively: swap 16-bit halves, swap adjacent 8-bit blocks, swap adjacent 4-bit nibbles, then swap adjacent 2-bit/1-bit pairs.',
        pro_tip: 'Parallel bit-reversal uses logarithmic steps by repeatedly masks-and-shifting.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(log W)', space: 'O(1)' }
      }
    ],
  },
  'Stack/Queue': {
    hard: [
      {
        id: 'z99_sq_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A buffer overflow attack overwrites the return address on the call stack. Modern CPUs protect against this with stack canaries. Algorithmically, the canary check is equivalent to which data integrity pattern?',
        options: ['Hash table lookup for valid return addresses — O(1)', 'Sentinel value comparison — write a known value before return address, verify before returning — O(1)', 'Linked list of valid stack frames — O(n) traversal', 'Binary search through a sorted list of valid code addresses — O(log n)'],
        correct_index: 1,
        explanation: 'A stack canary is a sentinel value placed between local variables and the return address. Before returning, the canary is checked. If overwritten (by overflow), the program aborts. O(1) check.',
        pro_tip: 'Security primitives often reduce to simple algorithm concepts: canaries = sentinel values, ASLR = randomization, checksums = hash verification, certificates = graph trust chains.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z99_sq_h2', type: 'bug_hunt', difficulty: 'hard',
        narrative: 'This C program implements a simple stack to evaluate instruction payloads. In systems programming, failing to validate limits causes memory vulnerabilities. Find the stack overflow bug:',
        code_snippet: '#define MAX_SIZE 8\nint stack[MAX_SIZE];\nint top = 0;\n\nvoid push(int val) {\n    stack[top++] = val;\n}\n\nint pop() {\n    if (top == 0) return -1;\n    return stack[--top];\n}',
        correct_line_index: 4,
        options: ['Line 5 is missing a boundary check `if (top >= MAX_SIZE)`', 'Line 10 should check `if (top < 0)`', 'Line 6 should increment top after assignment', 'Line 3 should initialize top to -1'],
        correct_index: 0,
        explanation: 'The `push` function does not verify if the stack is full before accessing the array (`stack[top++] = val`). If `top` reaches `MAX_SIZE`, this causes an out-of-bounds array write (stack buffer overflow), overwriting adjacent memory.',
        pro_tip: 'Always validate bounds before memory writes. Stack overflows are a primary vector for arbitrary code execution attacks.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(MAX_SIZE)' }
      }
    ],
  },
  'Linked List': {
    hard: [
      {
        id: 'z99_ll_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A custom heap allocator maintains free memory blocks as a doubly linked list. On `free(ptr)`, adjacent free blocks should be coalesced (merged). What\'s the key operation for O(1) coalescing?',
        options: ['Sort the free list by address and merge adjacent entries — O(n log n)', 'Store block size in both the header AND footer of each block — O(1) neighbor detection', 'Use a hash map from address → block metadata — O(1) lookup', 'Binary search the free list for the correct insertion point — O(log n)'],
        correct_index: 1,
        explanation: 'Boundary tags: store block size in both header and footer. To coalesce: check the word before `ptr` (previous block\'s footer) and the word after the block (next block\'s header). If free, merge. All O(1).',
        pro_tip: 'The boundary tag technique (Knuth) enables O(1) coalescing in memory allocators. This is how glibc\'s malloc works. The space overhead is 8-16 bytes per block for the tags.',
        pattern: 'Linked List', complexity: { time: 'O(1) per free', space: 'O(1) overhead per block' }
      },
      {
        id: 'z99_ll_h2', type: 'cloze', difficulty: 'hard',
        narrative: 'A classic reverse-engineering anti-debugging technique involves making pointers point to themselves. If a linked list points to itself, a simple loop iterating over the list will hang forever unless we apply ___ cycle detection algorithm.',
        options: ['Floyd\'s', 'Kruskal\'s', 'Dijkstra\'s', 'Kahn\'s'],
        correct_index: 0,
        explanation: 'Floyd\'s tortoise-and-hare cycle detection uses two pointers moving at different speeds to guarantee cycle detection in O(N) time with O(1) space.',
        pro_tip: 'Any time you traverse external or untrusted structures (like parsed file formats or network payloads), you must assume cycles exist and use Floyd\'s to prevent infinite loops.',
        pattern: 'Linked List', complexity: { time: 'O(N)', space: 'O(1)' }
      }
    ],
  },
  'Hash Map': {
    hard: [
      {
        id: 'z99_hm_h1', type: 'cloze', difficulty: 'hard',
        narrative: 'A reverse engineering tool maps memory addresses to function names by building a ___ from the binary\'s symbol table. This allows O(1) lookup when analyzing crash dumps or setting breakpoints by function name.',
        options: ['linked list', 'hash map', 'balanced BST', 'trie'],
        correct_index: 1,
        explanation: 'A hash map from symbol name → address (and reverse: address → name) provides O(1) bidirectional lookup. Tools like gdb, IDA Pro, and objdump build these symbol tables from ELF/PE metadata.',
        pro_tip: 'Symbol tables in compilers, linkers, and debuggers are all hash maps. The key insight: most symbol operations are lookups, so O(1) average-case matters more than worst-case guarantees.',
        pattern: 'Hash Map', complexity: { time: 'O(1) lookup', space: 'O(n symbols)' }
      },
      {
        id: 'z99_hm_h2', type: 'mcq', difficulty: 'hard',
        narrative: 'An adversary targets a compiler symbol table that resolves variable names using a hash map with chaining. By crafting inputs where all symbol strings hash to the same bucket index, the lookup time degrades from O(1) to O(N), locking up the compiler in a Denial of Service. What is this security vulnerability called?',
        options: ['Hash Collision Denial of Service (Algorithmic Complexity Attack)', 'Buffer Overflow', 'Race Condition', 'SQL Injection'],
        correct_index: 0,
        explanation: 'A Hash Collision DoS occurs when an attacker forces collisions to degrade hash map operations to O(N) worst-case time, consuming massive CPU resources. Modern languages prevent this using randomized hash seeds.',
        pro_tip: 'Secure hashing for structures exposed to user input must use randomized seeds (like SipHash) to avoid predictable collision attacks.',
        pattern: 'Hash Map', complexity: { time: 'O(N) worst case', space: 'O(N)' }
      }
    ],
  },
  'Dynamic Programming': {
    hard: [
      {
        id: 'z99_dp_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A binary blob of `n` bytes needs to be decoded into instructions. Each instruction can be 1-4 bytes long. A recursive parser tries all possible decodings. Without memoization, the time is exponential. With DP, what\'s the complexity?',
        options: ['O(n!) — factorial combinations', 'O(n) — each byte position has a constant number of choices (max 4)', 'O(4^n) — 4 choices at each position', 'O(n × log n) — divide and conquer approach'],
        correct_index: 1,
        explanation: 'With memoization, there are only n unique subproblems (one per byte offset). Each subproblem tries at most 4 instruction lengths. Total: O(4n) = O(n). The memoization table prevents re-exploring the same offset.',
        pro_tip: 'Exponential recursion → linear DP when subproblems overlap. Count the unique states (here: byte offset 0..n-1). If the number of states is polynomial and each state takes constant work, the DP is polynomial.',
        pattern: 'Dynamic Programming', complexity: { time: 'O(n)', space: 'O(n)' }
      },
    ],
  },
  'Heap/Priority Queue': {
    hard: [
      {
        id: 'z99_hp_h1', type: 'bug_hunt', difficulty: 'hard',
        narrative: 'A malicious program hooks into the OS scheduler, placing a high-priority infinite loop to starve all other processes. The OS tries to mitigate this by aging priorities in its Max-Heap task scheduler. Find the bug:',
        code_snippet: 'def schedule_tasks(heap):\n    while heap:\n        task = extract_max(heap)\n        run_quantum(task)\n        for other_task in heap:\n            other_task.priority += 1  # Age priority to prevent starvation\n        if not task.done:\n            insert(heap, task)',
        correct_line_index: 6,
        options: ['Line 4 should run the task until completion, not just a quantum', 'Line 5 and 6 break the heap property by modifying values without heapifying', 'Line 8 should insert the task with lower priority', 'Line 6 should multiply the priority instead of adding'],
        correct_index: 1,
        explanation: 'Modifying the priority (the sort key) of elements while they are inside a Heap destroys the structural invariants of the Heap. The next `extract_max` will likely return the wrong element. You must remove elements, update them, and re-insert them, or rebuild the heap.',
        pro_tip: 'Never modify the sort-key of an element while it lives inside a Heap or a BST.',
        pattern: 'Heap/Priority Queue', complexity: { time: 'O(N) to rebuild', space: 'O(1)' }
      }
    ]
  },
  'Backtracking': {
    hard: [
      {
        id: 'z99_bt_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'You are reverse engineering a heavily obfuscated binary. A function validates a 16-byte license key. If a byte is wrong, it immediately returns false without checking the rest. How can you use Backtracking/DFS to find the valid key?',
        options: ['Use a debugger to trace the execution and Backtrack whenever the function returns false', 'You cannot use Backtracking because the validation is purely mathematical', 'Brute force all 256^16 combinations', 'Generate a rainbow table of all possible keys'],
        correct_index: 0,
        explanation: 'This is a side-channel / dynamic analysis attack. Because the function fails fast, you can try byte 1. If it doesn\'t return immediately, byte 1 is correct. You then proceed to byte 2. If it fails, you backtrack and try the next value for byte 1. This turns a 256^16 brute force into 256 * 16 operations.',
        pro_tip: 'Algorithmic backtracking maps perfectly to dynamic analysis in reverse engineering. "Fail-fast" logic is a huge vulnerability.',
        pattern: 'Backtracking', complexity: { time: 'O(Alphabet * Length)', space: 'O(Length)' }
      }
    ]
  }
};
