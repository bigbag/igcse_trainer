# Boolean logic

A logic gate receives binary inputs and produces a binary output. NOT has one input and reverses it. The other syllabus gates have two inputs. AND is 1 only when both inputs are 1; OR is 1 when at least one is 1; XOR is 1 when exactly one is 1. NAND is NOT AND and NOR is NOT OR.

![Three common gate symbols labelled P, Q and R. P has a flat left edge and rounded right edge; Q has a curved input edge and pointed output edge; R is a triangle with an output circle.](assets/cs-algo-gates.svg)

P is AND, Q is OR and R is NOT. Add an output circle to the AND or OR symbol to make NAND or NOR. Add a second curve on the input side of OR to make XOR.

| A | B | NOT A | A AND B | A OR B | A NAND B | A NOR B | A XOR B |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 1 | 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

For `(A OR B) AND NOT B`, calculate the OR and NOT intermediate columns before the final AND. The output is 0, 0, 1, 0 in the table's row order. To draw the unsimplified circuit, connect A and B to an OR gate; connect B to a NOT gate; connect both gate outputs to an AND gate. Use the standard Cambridge gate shapes, including the small inversion circle on NOT, NAND and NOR; XOR adds a curved line on the input side of the OR shape. Do not simplify the stated expression when a circuit is requested. Work systematically through all eight input combinations when a circuit has three inputs.
