# Algebraic manipulation and proof — Higher

At Higher, algebra can describe a whole class of numbers. A numerical check can find an error or a counterexample. It cannot by itself prove a statement for every value.

## Expand more than two brackets

Expand a pair of brackets first. Multiply every term in the result by every term in the next bracket, then collect like terms. For (x + 1)(x − 2)(x + 3), the first pair gives x² − x − 2. Multiply this by x + 3 to get x³ + 3x² − x² − 3x − 2x − 6. The result is **x³ + 2x² − 5x − 6**. Substitute a small value to check the result against the original.

## Factorise a non-monic quadratic

A non-monic quadratic ax² + bx + c has a leading coefficient other than one. To factorise 6x² + 7x − 3, find two integers with product ac = −18 and sum b = 7. Use 9 and −2. Split the middle term and group:

1. 6x² + 9x − 2x − 3 = 3x(2x + 3) − 1(2x + 3).
2. Take out the common bracket: **(3x − 1)(2x + 3)**.

Check by expanding. Always remove a common factor first if there is one. Some quadratics do not factorise into linear terms with integer coefficients.

## Work with algebraic fractions

The original denominator cannot be zero. Record excluded values before you simplify. Factor first and cancel a common factor of the entire numerator and denominator, never a term. For example:

(x² − 9)/(x − 3) = (x − 3)(x + 3)/(x − 3) = **x + 3**, for x ≠ 3.

For addition or subtraction, use a common denominator. For **2/(x − 1) − 1/(x + 1)**, multiply the numerator of the first fraction by x + 1 and the second by x − 1. The numerator is 2(x + 1) − (x − 1) = x + 3. The result is **(x + 3)/(x² − 1)**, for x ≠ 1 and x ≠ −1. The minus sign applies to the entire second numerator.

For multiplication, multiply the numerators and the denominators. You may cancel common factors across a product. For division by a nonzero fraction, multiply by its reciprocal. For example, x/3 ÷ (2/(x + 1)) = **x(x + 1)/6**, for x ≠ −1.

## Complete the square

For x² + bx, halving b gives the middle term when you expand (x + b/2)². This expansion adds a constant (b/2)², so subtract it to preserve the original expression. For example, x² + 8x + 5 = (x + 4)² − 16 + 5 = **(x + 4)² − 11**.

If the coefficient of x² is not one, factor it out of the x² and x terms first. For 2x² − 12x + 7:

1. Write 2(x² − 6x) + 7.
2. Replace the bracket by (x − 3)² − 9.
3. The result is **2(x − 3)² − 11**. The factor 2 multiplies the compensating −9 as well as the square.

## Change a repeated or powered subject

If the subject occurs in two terms, collect them on the same side before you isolate it. For ax + 4 = bx + 7, first get ax − bx = 3. Take out x to get x(a − b) = 3. Divide by a − b, provided a ≠ b. Thus **x = 3/(a − b)**. If a = b, the original equation cannot be true because 4 and 7 differ.

To remove a power, isolate the power first and then apply its inverse. For V = 2πr³/3, multiply by 3/(2π) to get r³ = 3V/(2π), then take the cube root. If a formula contains a square root, isolate that root before squaring. Check the possible values against the original formula because squaring can introduce extra solutions.

## Construct and check a proof

Use n for an arbitrary integer. An even integer is 2n, an odd integer is 2n + 1, and the next integer after n is n + 1. For example, to prove that the sum of any two odd integers is even, use two independent integers a and b. The sum is (2a + 1) + (2b + 1) = 2(a + b + 1). The expression in brackets is an integer, so the sum is divisible by 2.

To disprove a universal claim, a single valid counterexample is enough. The claim “n² + n + 3 is prime for every positive integer n” fails at n = 3, when the value is 15. An example that agrees with the claim does not prove it.
