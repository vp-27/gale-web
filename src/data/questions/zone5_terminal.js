/**
 * Zone 5 — Terminal
 * Low-level systems, C/C++, Rust, WebAssembly, bash scripting, OS kernels
 * Difficulty mix: 100% hard
 */
export const ZONE_5_QUESTIONS = {
  'Bit Manipulation': {
    hard: [
      {
        id: 'z5_bm_h1', type: 'mcq', difficulty: 'hard',
        narrative: 'A proof-of-work system requires finding a nonce `x` such that hash(data || x) has `k` leading zero bits. On average, how many nonces must be tried?',
        options: ['O(k) — linear in the number of required zeros', 'O(2^k) — each bit has 50% chance of being zero', 'O(k²) — quadratic in difficulty', 'O(k × log k) — birthday paradox applies'],
        correct_index: 1,
        explanation: 'Each bit is independently 0 with probability 1/2 (assuming ideal hash). Probability of k consecutive zeros = 1/2^k. Expected trials = 2^k. Doubling k squares the difficulty.',
        pro_tip: 'Proof-of-work difficulty scales exponentially: each additional zero bit doubles the expected computation. Bitcoin adjusts k to maintain ~10 minute block times as hashrate changes.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(2^k) expected', space: 'O(1)' },
        followUp: {
          id: 'z5_bm_h1_f',
          narrative: 'If you use multiple parallel threads/ASICs to find the nonce, how do you ensure they don\'t waste work checking the same nonces?',
          correct_answer: 'Partition the search space by giving each thread/worker a different starting prefix or range for the nonce.',
          explanation: 'Parallel hash searching requires disjoint subsets. If thread A searches nonces starting with 000, thread B searches 001, etc., no collisions occur.',
          pro_tip: 'Embarrassingly parallel tasks just need partitioned search spaces.'
        }
      },
      {
        id: 'z5_bm_h2', type: 'cloze', difficulty: 'hard',
        narrative: 'High-frequency trading algorithms often represent an order book\'s occupied price levels as bits in a 64-bit integer. To instantly find the next available price level, they use a ___ instruction (like __builtin_ctz) to find the number of trailing zero bits in O(1).',
        options: ['SIMD gather', 'count trailing zeros (CTZ)', 'population count', 'bitwise XOR'],
        correct_index: 1,
        explanation: 'Count Trailing Zeros (CTZ or ffs - find first set) maps directly to a single CPU instruction (like BSF/TZCNT on x86) allowing O(1) discovery of the lowest set bit.',
        pro_tip: 'Bitboards (in chess) and order books (in HFT) use CTZ/CLZ to scan arrays of bits in a single cycle.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' },
        followUp: {
          id: 'z5_bm_h2_f',
          narrative: 'Once you find the next available price level using CTZ, how do you toggle that bit off using a bitwise operation?',
          correct_answer: 'Use the `x & (x - 1)` trick.',
          explanation: 'The operation `x & (x - 1)` clears the lowest set bit in an integer in a single O(1) operation.',
          pro_tip: 'x & (x - 1) is the magic formula to drop the lowest set bit.'
        }
      },
      {
        id: 'z5_bm_h3', type: 'mcq', difficulty: 'hard',
        narrative: 'A Rust systems application spins up multiple OS threads using `std::thread::spawn`. Each thread needs read-only access to a large, heap-allocated configuration object. Sharing a raw reference `&Config` causes compiler errors due to lifetime issues. What is the standard wrapper pattern to share safe ownership across threads?',
        options: [
          'Wrap it in an Atomically Reference Counted pointer: `Arc::new(config)`',
          'Wrap it in a single-threaded reference counter: `Rc::new(config)`',
          'Use a raw reference wrapped in RefCell: `RefCell::new(&config)`',
          'Deep copy (clone) the Config struct for every thread'
        ],
        correct_index: 0,
        explanation: 'In Rust, `std::thread::spawn` requires that the closure has a static lifetime (\'static) because threads can outlive the spawning stack frame. Passing `Arc<T>` allows atomic sharing of reference-counted heap memory safely across threads, satisfying Send/Sync constraints.',
        pro_tip: 'Rc is not thread-safe because its reference counter operations are non-atomic. Arc uses CPU atomic instructions to update the ref-count across cores.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z5_bm_h4', type: 'cloze', difficulty: 'hard',
        narrative: 'In a low-level network driver, you check the status of a device register. To isolate and read only the value of the 3rd, 4th, and 5th bits, you perform a bitwise AND operation with a hexadecimal value of ___ (often called a bitmask) and shift right by 3.',
        options: ['0x07', '0x38', '0x1C', '0xF0'],
        correct_index: 1,
        explanation: 'Hexadecimal 0x38 is binary 00111000. It masks bits 3, 4, and 5 (assuming 0-indexed: 2^3 + 2^4 + 2^5 = 8 + 16 + 32 = 56 = 0x38). Shifting right by 3 moves these bits to positions 0, 1, and 2, yielding the numeric value of that 3-bit status field.',
        pro_tip: 'Bitwise masks (AND) isolate fields, and logical shifts align them to standard integer scales.',
        pattern: 'Bit Manipulation', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ],
  },
  'Stack/Queue': {
    hard: [
      {
        id: 'z5_sq_h1', type: 'bug_hunt', difficulty: 'hard',
        narrative: 'This function evaluates a reverse Polish notation (RPN) expression like `["2","3","+","4","*"]` = 20. Find the bug:',
        code_snippet: 'def evalRPN(tokens):\n    stack = []\n    ops = {\n        "+": lambda a, b: a + b, "-": lambda a, b: a - b,\n        "*": lambda a, b: a * b, "/": lambda a, b: int(a / b)\n    }\n    for t in tokens:\n        if t in ops:\n            a, b = stack.pop(), stack.pop()\n            stack.append(ops[t](a, b))\n        else:\n            stack.append(int(t))\n    return stack[0]',
        correct_line_index: 8,
        options: ['Line 7 should check `type(t) == int` instead', 'Line 9: operand order is swapped — should be `ops[t](b, a)` since `b` was pushed first', 'Line 12 should be `float(t)` instead of `int(t)`', 'Line 13 should return `stack.pop()` instead of `stack[0]`'],
        correct_index: 1,
        explanation: 'Stack is LIFO: `a = stack.pop()` gets the SECOND operand (pushed later), `b = stack.pop()` gets the FIRST (pushed earlier). For `3 - 2`, we push 3, push 2; pop gets 2 (a), then 3 (b). We need `b - a`, not `a - b`.',
        pro_tip: 'In RPN evaluation, the operand order trap is the #1 bug source. The second pop is the LEFT operand. For commutative ops (+, ×) it doesn\'t matter, but for (-, ÷) the order is critical.',
        pattern: 'Stack/Queue', complexity: { time: 'O(n)', space: 'O(n)' },
        followUp: {
          id: 'z5_sq_h1_f',
          narrative: 'If the expression contains a division by zero error, how should the function handle it gracefully without crashing?',
          correct_answer: 'Catch the ZeroDivisionError and return an error code, or explicitly check `if b == 0` before evaluating division.',
          explanation: 'In robust parsers, dividing by zero must be intercepted. Let it crash in scripts, but catch it in production engines.',
          pro_tip: 'Parsing untrusted input always requires boundary checks for math limits and division by zero.'
        }
      },
      {
        id: 'z5_sq_h2', type: 'mcq', difficulty: 'hard',
        narrative: 'A lock-free ring buffer (Queue) uses `volatile int head` and `volatile int tail` to coordinate a single reader and a single writer thread. Why is `volatile` insufficient to prevent race conditions on modern multicore x86/ARM CPUs?',
        options: [
          'volatile only prevents compiler optimization (reordering/caching in registers); it does not generate CPU-level memory barriers/fences needed for cache coherency',
          'volatile variables are allocated on the stack and cannot be shared between threads',
          'volatile forces the variable to be read-only for other threads',
          'volatile makes the queue O(N) instead of O(1) due to cache thrashing'
        ],
        correct_index: 0,
        explanation: 'In C/C++, `volatile` tells the compiler not to cache the variable in a register and not to optimize reads/writes. However, it does not guarantee atomicity or emit memory barriers (CPU instructions like MFENCE) to enforce cache coherency/ordering across CPU cores. For thread synchronization, `std::atomic` must be used.',
        pro_tip: 'Java\'s volatile provides memory visibility and reordering guarantees (happens-before), but C/C++\'s volatile does NOT. Use std::atomic for C++ multi-threading.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(1)' }
      },
      {
        id: 'z5_sq_h3', type: 'mcq', difficulty: 'hard',
        narrative: 'A Bash pipeline processes logs: `find /var/log -name "*.log" | xargs rm`. If a directory containing a space (e.g., "/var/log/app server/") is parsed, `xargs` treats the space as a delimiter, breaking the path and failing/crashing. How is this resolved using null-byte delimiters?',
        options: [
          'Use find\'s -print0 flag and xargs\'s -0 flag: `find /var/log -name "*.log" -print0 | xargs -0 rm`',
          'Enclose the pipe in quotes: `find /var/log -name "*.log" | "xargs rm"`',
          'Use the -delete flag of find directly without a pipe',
          'Use backticks to wrap find inside quotes: `rm "find /var/log -name *.log"`'
        ],
        correct_index: 0,
        explanation: 'Spaces are standard token boundaries in bash pipelines. Null-character (`\\0`) delimiters are safe because filenames cannot contain null bytes. Combining `-print0` and `xargs -0` streams and parses null-terminated strings, preventing path splitting on spaces.',
        pro_tip: 'Always use null-terminated delimiters (-print0, -0, -z) when piping filenames in unix scripts to prevent command injection or parsing bugs.',
        pattern: 'Stack/Queue', complexity: { time: 'O(N)', space: 'O(1)' }
      },
      {
        id: 'z5_sq_h4', type: 'short_answer', difficulty: 'hard',
        narrative: 'A Linux kernel driver implements a lock-free circular ring buffer to pass keyboard inputs to user space. If the buffer is full and a new key event arrives, it writes over the oldest unread event. How do we describe this overwriting state where new data is written before the reader has consumed the old data?',
        correct_answer: 'Buffer Overflow (or Buffer Overrun / Overwrite)',
        explanation: 'In circular buffers, writing into a full buffer without advancing the read pointer results in overwriting unread data. In system metrics and logs, this is an acceptable "lossy buffer overflow," whereas in critical data channels, it represents a queue overflow error.',
        pro_tip: 'Lossy ring buffers prevent thundering herd conditions by overwriting historical telemetry.',
        pattern: 'Stack/Queue', complexity: { time: 'O(1)', space: 'O(1)' }
      }
    ],
  },
};
