# Algorithm design and problem-solving

Analysis identifies the problem and requirements, removes irrelevant detail by abstraction and decomposes a system into smaller subsystems. Design sets out inputs, processes, outputs and storage using structure diagrams, flowcharts or pseudocode. Coding implements the design with iterative testing. Testing compares actual results with expected results using suitable data.

A flowchart uses a terminator for start or stop, a parallelogram for input or output, a rectangle for a process, a diamond for a decision and arrows for control flow. A decision has labelled branches. A subroutine symbol represents a call to a separate process.

![Range-check flowchart: start, read an integer, return to input if it is outside 1 to 10, otherwise output it and stop.](assets/cs-flowchart-range-check.svg)

With inputs `12` and then `4`, the decision first follows **No** back to input. The second input follows **Yes** to the output, so the program displays `4` once.

## Trace, search and sort

Trace this fragment with inputs 2, 4, 3:

```text
Total ← 0
FOR Index ← 1 TO 3
    INPUT Value
    Total ← Total + Value
    OUTPUT Total
NEXT Index
```

| Index | Value | Total | Output |
| --- | --- | --- | --- |
| 1 | 2 | 2 | 2 |
| 2 | 4 | 6 | 6 |
| 3 | 3 | 9 | 9 |

Linear search compares successive items until it finds the target or reaches the end. Bubble sort compares adjacent pairs and swaps out-of-order values, repeating passes until sorted. For 7, 3, 5, 2, a first left-to-right ascending pass gives 3, 5, 2, 7. A counter increments once per matching item; a total adds the item value. Initialise a maximum with the first item, not zero, when all values might be negative. Divide a total by its count to get an average, but check that the count is not zero.

## Testing and correction

Validation checks that input follows rules. A range check accepts quantities from 1 to 10 but rejects 11. A length check requires exactly eight characters in a membership code. A type check accepts an integer for a count but rejects text. A presence check rejects an empty required field. A format check requires a pattern, for example two letters followed by three digits. A check-digit validation recalculates the final digit of an identifier from the preceding digits and compares the result with the entered digit. Verification instead checks that data was copied accurately, for example by visual checking or double entry. Neither guarantees the original value is true.

For integers 1–10 inclusive, 5 is normal, 11 abnormal, 1 and 10 extreme; boundary pairs are 0 and 1, or 10 and 11. A condition `Value > 1 AND Value < 10` wrongly rejects both valid extremes. Correct it to `Value >= 1 AND Value <= 10`. Test both the accepted and rejected sides. A trace records prompts and outputs as well as variable changes. Check loop termination and initialise accumulators before use.
