# last-line-deduper-e7a1

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/amjoice/last-line-deduper-e7a1/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/amjoice/last-line-deduper-e7a1/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Entry for the make.fun bounty [Last-Line Deduper: fastest Node 22 dedup](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133):
keep each distinct line of a UTF-8 text file at its last occurrence, in order,
byte-exactly, with as little CPU time as possible.

`main.ts` makes one backward pass over the raw bytes: walking from the end,
the first time a line is met is its last occurrence. Two independent 32-bit
polynomial hashes of the line's bytes are accumulated during the scan itself
and looked up in an interleaved open-addressing table; kept lines are
compacted in place into the tail of the input buffer, so the answer is a
single subarray with no decoding, no second pass, and no output allocation.
