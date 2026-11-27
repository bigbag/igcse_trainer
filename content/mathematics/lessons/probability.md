# Probability and expected frequency

Foundation material unless a section is marked Higher.

## Outcomes, events and the probability scale

An **outcome** is one possible result of a trial. A **sample space** lists all possible outcomes. An **event** is a set of outcomes. For a fair six-sided die, the sample space is {1, 2, 3, 4, 5, 6}, and the even event is {2, 4, 6}. The six single outcomes are equally likely, but events with different numbers of outcomes need not be equally likely.

Probability lies from 0 to 1, inclusive. Zero means impossible and one means certain. A probability close to zero is unlikely, not necessarily impossible. For equally likely outcomes, divide the number in the event by the number in the sample space. An even result on the die has probability 3/6 = **1/2**. Do not count equally if the model says some outcomes are more likely than others.

## List one or more results in order

Use a fixed order to list outcomes, so none repeats or disappears. The multiples of 3 among the numbers 1 to 8 are 3 and 6. For two coin tosses, hold the first result fixed as H while listing the two second results, then hold it fixed as T. The complete ordered list is HH, HT, TH and TT. HT and TH are different outcomes. For fair independent tosses each of these has probability 1/4; the event of exactly one head has probability **2/4 = 1/2**.

## Estimates, complements and exclusive events

The **relative frequency** is the count of an event divided by the number of observed trials. If 18 of 60 spins give green, its estimated probability is **0.30** to two decimal places. More comparable trials can make an estimate more stable, but a previous frequency is not a guarantee.

The complement A′ contains outcomes outside event A. Its probability is 1 − P(A). If a late delivery has probability 0.18, a delivery that is not late has probability **0.82**. If two events are **mutually exclusive**, they cannot occur together on one trial. Add their probabilities to find the chance of either. A red event of 1/5 and a disjoint blue event of 3/10 give red or blue of probability **1/2**. For overlapping events, adding directly would double-count the shared outcomes.

Expected frequency is probability × number of trials. For probability 3/10 over 200 similar trials, the expected count is 60. Actual counts can differ. Use the probability in decimal or fraction form, not its percentage number without division by 100.

## Worked example

A bag contains 3 red and 5 blue counters. One counter is chosen at random. Find the probability of red.

1. There are 3 + 5 = 8 equally likely counters.
2. The probability of red is 3/8.

**Answer:** 3/8.

## Higher: independent events and branching trees

Two events are independent if the result of the first does not change the probability of the second. For a fair coin toss and an independent fair die roll, P(head and 6) = (1/2)(1/6) = **1/12**. Repeat this multiplication for more independent events. Independence is different from mutual exclusivity. Two events with positive probabilities that cannot happen together are not independent.

In a tree, draw one branch for each possible result from each stage. Label each branch with its conditional probability, as determined by all earlier results on that path. Probabilities leaving one point add to 1. Multiply along a path and add disjoint paths that match the required event. For a draw **with replacement**, the original counts return for the next draw. Without replacement, decrement both the total count and the count of the colour drawn.

![Tree for two counter draws. After red there are two red and two blue counters. After blue there are three red and one blue remaining.](assets/conditional-tree-counters.svg)

From three red and two blue counters, P(red then blue) = (3/5)(2/4) = 3/10. P(blue then red) = (2/5)(3/4) = 3/10. So exactly one red has probability **3/5**. Do not count only one order. For a different example, at least one six in two fair die rolls is the complement of no six on either roll. Its probability is 1 − (5/6)² = **11/36**.

To find an unknown count, let T be the total. Suppose 4 counters are white and the other n counters are black. If two are drawn without replacement and P(both white) = 2/15, then (4/T)(3/(T − 1)) = 2/15. Thus T(T − 1) = 90. The positive solution is T = 10, so **n = 6**. Reject T = −9 because a count cannot be negative.

## Common mistake

Do not confuse an expected frequency with a probability or a guaranteed result.

## Exam use

This trainer checks final answers and awards no method marks. In a written exam, show your working and give mathematical reasons where required. A final-answer mock is not a full official paper or a grade prediction.

[Pearson Edexcel Mathematics A 4MA1 specification](https://qualifications.pearson.com/content/dam/pdf/International%20GCSE/Mathematics%20A/2016/Specification%20and%20sample%20assessments/international-gcse-in-mathematics-spec-a.pdf)
