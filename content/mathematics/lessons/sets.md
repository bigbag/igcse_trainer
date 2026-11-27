# Sets and Venn diagrams

Foundation material unless a section is marked Higher.

## Sets, membership and operations

A **set** is a collection of distinct objects with a clear rule for membership. For example, {2, 4, 6} is the set of even positive integers below 8. A set does not depend on the order in which you write its members. Use ∈ to mean “is an element of” and ∉ to mean “is not an element of”. For this set A, 4 ∈ A and 7 ∉ A.

The **universal set**, written E, contains all the objects under discussion. The **empty set**, written ∅, has no members. It is not {0}, which contains one member. In E = {1, 2, 3, 4, 5, 6}, the set of multiples of 7 is ∅.

The union A ∪ B includes elements in either set or both. The intersection A ∩ B includes only elements in both. The complement A′ contains the elements of E that are not in A. For A = {1, 3, 5} and B = {3, 5, 6} in E = {1, 2, 3, 4, 5, 6}, A ∪ B = {1, 3, 5, 6}, A ∩ B = {3, 5} and A′ = {2, 4, 6}.

## Represent sets in a Venn diagram

Draw a rectangle for E and an outline for each set. Sets with common elements overlap. Each object goes in one region only. If given set totals, fill the overlap first. Subtract the overlap from each set total to find its exclusive region. Add the regions inside one or both circles and subtract from the universal total to find those in neither set.

## Worked example

Of 30 students, 18 study art, 14 study music, and 6 study both. How many study art only?

1. The art total includes the overlap.
2. Art only = 18 − 6 = 12.

**Answer:** 12.

In the diagram, A is the art set and B is the music set. The overlap is 6, the music-only region is 14 − 6 = 8, and the number studying neither is 30 − (12 + 6 + 8) = 4.

![A Venn diagram has 12 in A only, 6 inside both A and B, 8 in B only and 4 outside both circles but inside E.](assets/venn-two-sets.svg)

## Higher: algebraic rules, subsets and counts

In set-builder notation, write the rule after a colon. For example, {x ∈ E : 2x < 9} means the members of E whose doubles are below 9. If E is the positive integers, the set is {1, 2, 3, 4}.

A is a **subset** of B if every element of A is also in B. For example, the positive multiples of 4 are a proper subset of the positive even integers. B contains every element of A and some more, so A ⊂ B. For two sets with the same members, neither is a proper subset of the other.

Use n(A) for the number of distinct elements of A. In the diagram n(A) = 12 + 6 = 18. Exactly one set contains 12 + 8 = 20 students. At least one set contains 12 + 6 + 8 = 26 students. The formula n(A ∪ B) = n(A) + n(B) − n(A ∩ B) removes the double count.

**Worked example:** Of 40 pupils, 19 swim, 17 cycle and 31 do at least one. The overlap is 19 + 17 − 31 = **5**. Swim only is 14 and cycle only is 12. The remaining 40 − 31 = 9 do neither. The four disjoint counts add to 40.

For three sets, add the individual totals, subtract the three pair intersections, then add the triple intersection once. Each pair intersection includes any members in all three sets. For example, if the totals are 14, 16 and 18, the pair intersections are 7, 6 and 5, and the triple intersection is 3, the union has 14 + 16 + 18 − 7 − 6 − 5 + 3 = **33** members.

To find a constrained subset, first remove forbidden members. If A = {1, 2, 3, 4, 5} and B = {1, 3, 5}, only 2 and 4 remain. No three-member subset of A is disjoint from B.

## Common mistake

Do not count the overlap twice when you calculate a union.

## Exam use

This trainer checks final answers and awards no method marks. In a written exam, show your working and give mathematical reasons where required. A final-answer mock is not a full official paper or a grade prediction.

[Pearson Edexcel Mathematics A 4MA1 specification](https://qualifications.pearson.com/content/dam/pdf/International%20GCSE/Mathematics%20A/2016/Specification%20and%20sample%20assessments/international-gcse-in-mathematics-spec-a.pdf)
