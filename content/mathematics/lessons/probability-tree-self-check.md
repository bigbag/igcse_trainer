## Task

A bag starts with three red and two blue counters. Draw two counters one at a time, without replacement. On paper, draw a tree with red and blue branches from each decision point. Label every branch with its probability. Calculate the exact probability of getting exactly one red counter. Allow 8 minutes.

## Model

The first branches have probabilities R = 3/5 and B = 2/5. After R there are two of each colour, so both second branches have probability 2/4. After B there are three red and one blue, so the second probabilities are 3/4 and 1/4. The total on branches leaving any decision point is 1.

![The two-draw tree first branches into R with 3/5 and B with 2/5. The next stage branches from R as 2/4 and 2/4, and from B as 3/4 and 1/4.](assets/conditional-tree-counters.svg)

Exactly one red can occur along RB or BR. The first path gives (3/5)(2/4) = 3/10. The second gives (2/5)(3/4) = 3/10. The cases cannot happen together, so add them. The result is **3/5**.

## Criteria

- Draw two outcomes from the first point and a fresh pair of outcomes after each of them.
- Use a denominator of 4 at the second stage and change the colour counts according to the previous draw.
- Multiply along each relevant path. Add the two disjoint paths, not the two branch labels of a single path.
- Include both RB and BR. Do not include RR or BB in exactly one red.
