## Task

A warning sounds when switch A is on and either B is on or C is off. Write the unsimplified expression and describe the connections needed to draw its circuit. Complete the output for A, B, C in this order: 000, 001, 010, 011, 100, 101, 110, 111.

## Model

The expression is `A AND (B OR NOT C)`. Connect C to NOT; connect that output and B to OR; connect the OR output and A to AND. Keep both branches of the original expression rather than simplifying it. Using standard gate symbols, draw the NOT inversion circle on its output. The output column is 0, 0, 0, 0, 1, 0, 1, 1.

![Circuit for A AND (B OR NOT C): C passes through NOT into OR with B; the OR output and A enter AND. Its output branches to two identical warning outputs Y1 and Y2.](assets/cs-boolean-warning-circuit.svg "wide")

The dot marks the output junction. Both branches carry the same signal, so `Y1 = Y2 = A AND (B OR NOT C)`. There are no crossing wires. To reproduce the wiring without the image: connect C to the NOT input; connect NOT's output and B to the two OR inputs; connect the OR output and A to the two AND inputs; split the AND output at one junction to Y1 and Y2.

| A | B | C | NOT C | B OR NOT C | Y1 and Y2 |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 1 | 1 | 0 |
| 0 | 0 | 1 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 |
| 1 | 0 | 1 | 0 | 0 | 0 |
| 1 | 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 0 | 1 | 1 |

The truth table can also specify a circuit: the output is 1 on rows 100, 110 and 111, so an unsimplified sum-of-products expression is `(A AND NOT B AND NOT C) OR (A AND B AND NOT C) OR (A AND B AND C)`. Build the required three-input terms from two-input gates. For a circuit, read each gate from input to output and write its intermediate expression before combining them.

## Criteria

Use one inversion on C before the OR, then AND the result with A. Check all eight truth-table rows, not only those where the output is 1. An expression made from the truth table must include exactly the three rows with output 1. Use standard gate symbols and no simplification when the question asks for the circuit for a given expression.
