import type { AddFamily } from './family.ts';

export function addAlgebra(add: AddFamily): void {
  const pairs = Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5) + 2, i % 5 + 1] as const);
  const make = (fn: (a: number, b: number, key: number) => { prompt: string; answer: string; distractors: string[]; steps: string[] }) =>
    pairs.map(([a, b], i) => ({ key: i + 1, ...fn(a, b, i + 1) }));
  const number = (n: number) => String(n);
  const options = (n: number) => [n + 1, n - 1, n + 2].map(number);
  const root = (a: number, b: number) => `x = ${a} or x = ${-b}`;

  add('algebra', 'substitute', ['4MA1-F-2.2A'], make((a, b) => ({
    prompt: `Find ${a}x + ${b} when x = ${b + 1}.`, answer: number(a * (b + 1) + b), distractors: options(a * (b + 1) + b),
    steps: [`Substitute x = ${b + 1}: ${a} × ${b + 1} + ${b} = ${a * (b + 1) + b}.`],
  })));
  add('algebra', 'signed-substitution', ['4MA1-F-2.3C'], make((a, b) => ({
    prompt: `Evaluate ${a}x² + 2y when x = −${b+1} and y = 1/2.`,
    answer: number(a*(b+1)**2 + 1),
    distractors: [1-a*(b+1)**2, a*(b+1)**2, a*(b+1)**2 + 2].map(number),
    steps: [`Replace x with (−${b+1}) and square it: (−${b+1})² = ${(b+1)**2}.`, `Then ${a} × ${(b+1)**2} + 2 × 1/2 = ${a*(b+1)**2 + 1}.`],
  })));
  add('algebra', 'interpret', ['4MA1-F-2.1B'], make((a, b) => ({
    prompt: `A ticket costs £x. A booking has ${a} tickets and a £${b} fee. Which expression gives its total cost in pounds?`, answer: `${a}x + ${b}`,
    distractors: [`${a}x - ${b}`, `${a + 1}x + ${b}`, `${a}(x + ${b})`], steps: [`The tickets cost ${a}x pounds. Add the fixed fee to get ${a}x + ${b}.`],
  })));
  add('algebra', 'reverse-substitution', ['4MA1-F-2.4A'], make((a, b) => ({
    prompt: `The expression ${a}x + ${b} has value ${a * (b + 2) + b}. Find x.`, answer: number(b + 2), distractors: options(b + 2),
    steps: [`Subtract ${b}: ${a}x = ${a * (b + 2)}.`, `Divide by ${a}: x = ${b + 2}.`],
  })));
  add('algebra', 'formula', ['4MA1-F-2.3D'], make((a, b) => ({
    prompt: `A taxi fare is £${a} plus £${b} per mile. What is the fare for ${a + 2} miles?`, answer: `£${a + b * (a + 2)}`, distractors: options(a + b * (a + 2)).map(x => `£${x}`),
    steps: [`Fare = ${a} + ${b} × ${a + 2} = £${a + b * (a + 2)}.`],
  })));

  add('higher-algebra', 'complete-square', ['4MA1-H-2.2D'], make((a, b) => ({
    prompt: `Complete the square: x² + ${2 * a}x + ${a * a + b}.`, answer: `(x + ${a})² + ${b}`,
    distractors: [`(x + ${a})² - ${b}`, `(x + ${2 * a})² + ${b}`, `(x - ${a})² + ${b}`],
    steps: [`(x + ${a})² = x² + ${2 * a}x + ${a * a}.`, `The remaining constant is ${b}.`],
  })));
  add('higher-algebra', 'algebraic-fractions', ['4MA1-H-2.2C'], make((a, b) => ({
    prompt: `Simplify (${a}x + ${a * b})/${a}, where x is any real number.`, answer: `x + ${b}`,
    distractors: [`x + ${a * b}`, `${a}x + ${b}`, `x - ${b}`], steps: [`Divide each term in the numerator by ${a} to get x + ${b}.`],
  })));
  add('higher-algebra', 'change-subject', ['4MA1-H-2.3A'], make((a, b) => ({
    prompt: `Make x the subject of y = ${a}/(x + ${b}).`, answer: `x = ${a}/y - ${b}`,
    distractors: [`x = ${a}/y + ${b}`, `x = y/${a} - ${b}`, `x = ${a}y - ${b}`], steps: [`Multiply by x + ${b}, then divide by y: x + ${b} = ${a}/y.`, `Subtract ${b}.`],
  })));
  add('higher-algebra', 'expand-three', ['4MA1-H-2.2A'], make((a, b) => ({
    prompt: `Expand and simplify (x + ${a})(x - ${a})(x + ${b}).`, answer: `x³ + ${b}x² - ${a * a}x - ${a * a * b}`,
    distractors: [`x³ + ${b}x² + ${a * a}x + ${a * a * b}`, `x³ - ${b}x² - ${a * a}x + ${a * a * b}`, `x³ + ${b}x² - ${a * a}x + ${a * a * b}`],
    steps: [`First use the difference of squares: (x + ${a})(x - ${a}) = x² - ${a * a}.`, `Multiply by x + ${b}.`],
  })));
  add('higher-algebra', 'expand-three-linear-factors', ['4MA1-H-2.2A'], make((a, b) => {
    const c = a+b, sum = a+c, product = a*c, linear = product-sum;
    return {prompt:`Expand and simplify (x + ${a})(x + ${c})(x − 1).`,
      answer:`x³ + ${sum-1}x² + ${linear === 1 ? '' : linear}x − ${product}`,
      distractors:[`x³ + ${sum+1}x² + ${product+sum}x + ${product}`,`x³ + ${sum-1}x² + ${product+sum}x − ${product}`,`x³ + ${sum}x² + ${product}x − ${product}`],
      steps:[`The first two brackets give x² + ${sum}x + ${product}.`, `Multiply each term by x and by −1, then collect like terms.`]};
  }));
  add('higher-algebra', 'repeated-subject', ['4MA1-H-2.3A'], make((a, b) => ({
    prompt: `Make x the subject of ${a}x + y = ${a+b}x − z.`,
    answer: `x = (y + z)/${b}`,
    distractors: [`x = (y − z)/${b}`, `x = (y + z)/${a+b}`, `x = ${b+1}(y + z)`],
    steps: [`Subtract ${a}x from both sides and add z: y + z = ${b}x.`, `Divide by ${b} to isolate x.`],
  })));
  add('higher-algebra', 'factorise-leading-coefficient', ['4MA1-H-2.2B'], make((a, b) => ({
    prompt: `Factorise ${a}x² + ${a*b+1}x + ${b} fully.`,
    answer: `(${a}x + 1)(x + ${b})`,
    distractors: [`(${a}x − 1)(x − ${b})`, `(${a}x + 1)(x − ${b})`, `(${a}x + 1)(x + ${b+1})`],
    steps: [`Split the middle term: ${a}x² + ${a*b}x + x + ${b} = ${a}x(x + ${b}) + (x + ${b}).`, `Take out the common bracket (x + ${b}).`],
  })));
  add('higher-algebra', 'add-variable-fractions', ['4MA1-H-2.2C'], make((a, b) => ({
    prompt: `Write ${a}/x + ${b}/(x + 1) as a single fraction, for x ≠ 0 and x ≠ −1.`,
    answer: `(${a+b}x + ${a})/[x(x + 1)]`,
    distractors: [`(${a+b}x + ${a})/(x + 1)`, `(${a+b})/(2x + 1)`, `(${a+b}x − ${a})/[x(x + 1)]`],
    steps: [`Use denominator x(x + 1).`, `The numerator becomes ${a}(x + 1) + ${b}x = ${a+b}x + ${a}.`],
  })));
  add('higher-algebra', 'divide-variable-fractions', ['4MA1-H-2.2C'], make((a, b) => ({
    prompt: `Simplify x/${a} ÷ ((x + ${b})/${a}), for x ≠ −${b}.`,
    answer: `x/(x + ${b})`,
    distractors: [`(x + ${b})/x`, `x(x + ${b})/${a*a}`, `x/(x − ${b})`],
    steps: [`Multiply the first fraction by the reciprocal of the second: x/${a} × ${a}/(x + ${b}).`, `Cancel the common factor ${a}. The original divisor excludes x = −${b}.`],
  })));

  add('sequences', 'nth-term-value', ['4MA1-F-3.1C'], make((a, b) => ({
    prompt: `A sequence has nth term ${a}n + ${b}. Find term ${b + 4}.`, answer: number(a * (b + 4) + b), distractors: options(a * (b + 4) + b),
    steps: [`Put n = ${b + 4}: ${a} × ${b + 4} + ${b} = ${a * (b + 4) + b}.`],
  })));
  add('sequences', 'nth-term-rule', ['4MA1-F-3.1B'], make((a, b) => ({
    prompt: `Find the nth term of ${a + b}, ${2 * a + b}, ${3 * a + b}, ${4 * a + b}, …`, answer: `${a}n + ${b}`,
    distractors: [`${a}n - ${b}`, `${a + b}n + ${b}`, `${a}n + ${a + b}`], steps: [`The common difference is ${a}, so start with ${a}n.`, `Add ${b} to obtain the first term ${a + b}.`],
  })));
  add('sequences', 'term-position', ['4MA1-F-3.1C'], make((a, b) => ({
    prompt: `The nth term is ${a}n + ${b}. Which term equals ${a * (b + 6) + b}?`, answer: number(b + 6), distractors: options(b + 6),
    steps: [`Solve ${a}n + ${b} = ${a * (b + 6) + b}.`, `Then n = ${b + 6}.`],
  })));
  add('sequences', 'term-to-term', ['4MA1-F-3.1A'], make((a, b) => ({
    prompt: `A sequence starts at ${b} and increases by ${a} each time. What is its fifth term?`, answer: number(b + 4 * a), distractors: options(b + 4 * a),
    steps: [`There are four increases from the first to the fifth term.`, `${b} + 4 × ${a} = ${b + 4 * a}.`],
  })));

  add('functions', 'evaluate', ['4MA1-H-3.2B'], make((a, b) => ({
    prompt: `f(x) = ${a}x + ${b}. Find f(${b + 2}).`, answer: number(a * (b + 2) + b), distractors: options(a * (b + 2) + b),
    steps: [`f(${b + 2}) = ${a} × ${b + 2} + ${b} = ${a * (b + 2) + b}.`],
  })));
  add('functions', 'inverse-input', ['4MA1-H-3.2D'], make((a, b) => ({
    prompt: `f(x) = ${a}x + ${b}. Find f⁻¹(${a * (b + 3) + b}).`, answer: number(b + 3), distractors: options(b + 3),
    steps: [`Solve ${a}x + ${b} = ${a * (b + 3) + b}.`, `The input is ${b + 3}.`],
  })));
  add('functions', 'composition', ['4MA1-H-3.2D'], make((a, b) => ({
    prompt: `f(x) = ${a}x and g(x) = x + ${b}. Find f(g(${a + 1})).`, answer: number(a * (a + 1 + b)), distractors: options(a * (a + 1 + b)),
    steps: [`g(${a + 1}) = ${a + 1 + b}.`, `f(${a + 1 + b}) = ${a * (a + 1 + b)}.`],
  })));
  add('functions', 'range', ['4MA1-H-3.2C'], make((a, b) => ({
    prompt: `f(x) = ${a}x + ${b}, for real x with 0 ≤ x ≤ ${b + 1}. What is the range?`, answer: `${b} ≤ f(x) ≤ ${a * (b + 1) + b}`,
    distractors: [`0 ≤ f(x) ≤ ${a * (b + 1) + b}`, `${b} ≤ f(x) ≤ ${a * (b + 1) + b + 1}`, `${b + 1} ≤ f(x) ≤ ${a * (b + 1) + b}`],
    steps: [`The positive gradient makes f increasing.`, `The endpoint outputs are f(0) = ${b} and f(${b + 1}) = ${a * (b + 1) + b}.`],
  })));

  add('inequalities', 'solve-add', ['4MA1-F-2.8C'], make((a, b) => ({
    prompt: `Solve ${a}x + ${b} < ${a * (b + 2) + b}.`, answer: `x < ${b + 2}`, distractors: [`x > ${b + 2}`, `x ≤ ${b + 2}`, `x < ${b + 3}`],
    steps: [`Subtract ${b} and divide by positive ${a}: x < ${b + 2}.`],
  })));
  add('inequalities', 'solve-negative', ['4MA1-F-2.8C'], make((a, b) => ({
    prompt: `Solve −${a}x + ${b} ≥ ${b - a * (b + 2)}.`, answer: `x ≤ ${b + 2}`, distractors: [`x ≥ ${b + 2}`, `x < ${b + 2}`, `x ≤ ${b + 3}`],
    steps: [`Subtract ${b}.`, `Divide by −${a} and reverse the inequality: x ≤ ${b + 2}.`],
  })));
  add('inequalities', 'integer-count', ['4MA1-F-2.8A'], make((a, b) => ({
    prompt: `How many integers x satisfy ${b} < x ≤ ${b + a + 1}?`, answer: number(a + 1), distractors: options(a + 1),
    steps: [`The integers run from ${b + 1} to ${b + a + 1}, inclusive.`, `There are ${a + 1} integers.`],
  })));
  add('inequalities', 'endpoint', ['4MA1-F-2.8B'], make((a, b) => ({
    prompt: `A number line has a closed circle at ${b}, an open circle at ${b + a}, and the segment between them shaded. Which inequality describes x?`, answer: `${b} ≤ x < ${b + a}`,
    distractors: [`${b} < x ≤ ${b + a}`, `${b} < x < ${b + a}`, `${b} ≤ x ≤ ${b + a}`], steps: [`The closed endpoint ${b} is included; the open endpoint ${b + a} is excluded.`],
  })));

  for (const topic of ['quadratics', 'revision-h-quadratics']) {
    add(topic, 'solve-roots', ['4MA1-F-2.7A'], make((a, b) => ({
      prompt: `Solve x² + ${b - a}x - ${a * b} = 0.`, answer: root(a, b),
      distractors: [root(-a, b), root(a, -b), root(a + 1, b)], steps: [`Factorise: (x - ${a})(x + ${b}) = 0.`, `Set each factor to zero: x = ${a} or x = ${-b}.`],
    })));
    if (topic === 'quadratics') add(topic, 'expand-factors', ['4MA1-F-2.2E'], make((a, b) => ({
      prompt: `Expand (x + ${a})(x + ${b + 7}).`, answer: `x² + ${a + b + 7}x + ${a * (b + 7)}`,
      distractors: [`x² + ${a * (b + 7)}x + ${a + b + 7}`, `x² + ${a + b + 7}x + ${a * (b + 7) + 1}`, `x² + ${a * (b + 7)}`],
      steps: [`Multiply each term in the first bracket by each term in the second.`, `Collect the two x-terms: ${a}x + ${b + 7}x = ${a + b + 7}x.`],
    })));
    else add(topic, 'factorise', ['4MA1-F-2.2F'], make((a, b) => ({
      prompt: `Factorise x² + ${a + b + 7}x + ${a * (b + 7)}.`, answer: `(x + ${a})(x + ${b + 7})`,
      distractors: [`(x - ${a})(x - ${b + 7})`, `(x + ${a})(x - ${b + 7})`, `(x + ${a + 1})(x + ${b + 7})`],
      steps: [`${a} + ${b + 7} = ${a + b + 7} and ${a} × ${b + 7} = ${a * (b + 7)}.`, `Use these numbers in the two factors.`],
    })));
    add(topic, 'reverse-roots', ['4MA1-F-2.7A'], make((a, b) => ({
      prompt: `A monic quadratic equation has roots ${a} and ${-b}. Which equation is it?`, answer: `x² + ${b - a}x - ${a * b} = 0`,
      distractors: [`x² + ${a + b}x + ${a * b} = 0`, `x² + ${b - a + 1}x - ${a * b} = 0`, `x² + ${b - a}x + ${a * b} = 0`],
      steps: [`The factors are x - ${a} and x + ${b}.`, `Expand to obtain x² + ${b - a}x - ${a * b} = 0.`],
    })));
    add(topic, 'missing-constant', ['4MA1-F-2.7A'], make((a, b) => ({
      prompt: `One root of x² + ${b - a}x + c = 0 is ${a}. Find c.`, answer: number(-a * b), distractors: options(-a * b),
      steps: [`Substitute x = ${a}: ${a * a} + (${b - a}) × ${a} + c = 0.`, `Hence c = ${-a * b}.`],
    })));
  }
  add('quadratics', 'expand-square', ['4MA1-F-2.2E'], make((_a, _b, key) => {
    const a = key + 1;
    return {prompt:`Expand and simplify (x − ${a})².`,
      answer:`x² − ${2*a}x + ${a*a}`,distractors:[`x² + ${a*a}`,`x² − ${a}x + ${a*a}`,`x² − ${2*a}x − ${a*a}`],
      steps:[`Write the square as (x − ${a})(x − ${a}).`, `The two cross terms add to −${2*a}x. The constant is (−${a}) × (−${a}) = ${a*a}.`]};
  }));

  add('calculus', 'differentiate', ['4MA1-H-3.4B'], make((a, b) => ({
    prompt: `Differentiate y = ${a}x³ + ${b}x² with respect to x.`, answer: `${3 * a}x² + ${2 * b}x`,
    distractors: [`${a}x² + ${b}x`, `${3 * a}x² + ${b}x`, `${3 * a}x³ + ${2 * b}x²`], steps: [`Apply d(xⁿ)/dx = nxⁿ⁻¹ to each term.`, `dy/dx = ${3 * a}x² + ${2 * b}x.`],
  })));
  add('calculus', 'gradient', ['4MA1-H-3.4C'], make((a, b) => ({
    prompt: `Find the gradient of y = ${a}x² + ${b}x at x = ${b + 1}.`, answer: number(2 * a * (b + 1) + b), distractors: options(2 * a * (b + 1) + b),
    steps: [`dy/dx = ${2 * a}x + ${b}.`, `At x = ${b + 1}, the gradient is ${2 * a * (b + 1) + b}.`],
  })));
  add('calculus', 'stationary-point', ['4MA1-H-3.4D'], make((a, b) => ({
    prompt: `The curve y = (x - ${a})² + ${b} has a stationary point. What is it?`, answer: `minimum at (${a}, ${b})`,
    distractors: [`maximum at (${a}, ${b})`, `minimum at (${-a}, ${b})`, `minimum at (${a}, ${-b})`],
    steps: [`The square is at least zero, with equality at x = ${a}.`, `Therefore the minimum value is ${b}.`],
  })));
  add('calculus', 'velocity', ['4MA1-H-3.4E'], make((a, b) => ({
    prompt: `A particle has displacement s = ${a}t² + ${b}t metres after t seconds. Find its velocity at t = ${b + 1}.`, answer: `${2 * a * (b + 1) + b} m/s`, distractors: options(2 * a * (b + 1) + b).map(x => `${x} m/s`),
    steps: [`Velocity is ds/dt = ${2 * a}t + ${b}.`, `At t = ${b + 1}, v = ${2 * a * (b + 1) + b} m/s.`],
  })));

  add('revision-f-algebra', 'collect', ['4MA1-F-2.2B'], make((a, b) => ({
    prompt: `Simplify ${a}x + ${b} + ${b}x + ${2 * a}.`, answer: `${a + b}x + ${b + 2 * a}`,
    distractors: [`${a + b + 1}x + ${b + 2 * a}`, `${a + b}x + ${b + 2 * a + 1}`, `${a + b}x - ${b + 2 * a}`], steps: [`Collect the x terms and the constants separately: (${a} + ${b})x + (${b} + ${2 * a}).`],
  })));
  add('revision-f-algebra', 'expand', ['4MA1-F-2.2C'], make((a, b) => ({
    prompt: `Expand ${a}(x + ${b}).`, answer: `${a}x + ${a * b}`,
    distractors: [`${a}x + ${a * b + 1}`, `${a}x - ${a * b}`, `x + ${a * b}`], steps: [`Multiply both terms by ${a}: ${a}x + ${a * b}.`],
  })));
  add('revision-f-algebra', 'factor-common', ['4MA1-F-2.2D'], make((a, b) => ({
    prompt: `Factorise ${a}x + ${a * b} fully.`, answer: `${a}(x + ${b})`,
    distractors: [`${a}(x - ${b})`, `${a}(x + ${a * b})`, `${a}(x + ${b + a * b})`], steps: [`Both terms have common factor ${a}.`, `Divide each by ${a} to get ${a}(x + ${b}).`],
  })));
  add('revision-f-algebra', 'subject', ['4MA1-F-2.3F'], make((a, b) => ({
    prompt: `Make x the subject of y = ${a}x + ${b}.`, answer: `x = (y - ${b})/${a}`,
    distractors: [`x = (y + ${b})/${a}`, `x = ${a}(y - ${b})`, `x = y/${a} - ${b}`], steps: [`Subtract ${b}: y - ${b} = ${a}x.`, `Divide by ${a}.`],
  })));
  add('revision-f-algebra', 'expand-and-collect', ['4MA1-F-2.2C','4MA1-F-2.2B'], make((a, b) => ({
    prompt: `Expand and simplify ${a}(x + ${b}) − (x − ${b+1}).`,
    answer: `${a === 2 ? '' : a-1}x + ${a*b+b+1}`,
    distractors: [`${a-1}x + ${a*b-b-1}`, `${a+1}x + ${a*b+b+1}`, `${a-1}x + ${a*b}`],
    steps: [`Expand to ${a}x + ${a*b} − x + ${b+1}. The subtraction changes the sign of both terms in the second bracket.`, `Collect the x terms and then the constants.`],
  })));

  add('revision-g-equations', 'two-step', ['4MA1-F-2.4A'], make((a, b) => ({
    prompt: `Solve ${a}x + ${b} = ${a * (b + 3) + b}.`, answer: `x = ${b + 3}`, distractors: [`x = ${b + 2}`, `x = ${b + 4}`, `x = ${b + 5}`],
    steps: [`Subtract ${b}: ${a}x = ${a * (b + 3)}.`, `Divide by ${a}: x = ${b + 3}.`],
  })));
  add('revision-g-equations', 'both-sides', ['4MA1-F-2.4A'], make((a, b) => ({
    prompt: `Solve ${a + 1}x + ${b} = x + ${a * (b + 2) + b}.`, answer: `x = ${b + 2}`, distractors: [`x = ${b + 1}`, `x = ${b + 3}`, `x = ${b + 4}`],
    steps: [`Subtract x and ${b} from both sides: ${a}x = ${a * (b + 2)}.`, `So x = ${b + 2}.`],
  })));
  add('revision-g-equations', 'word-problem', ['4MA1-F-2.4B'], make((a, b) => ({
    prompt: `${a} identical pens and a £${b} notebook cost £${a * (b + 2) + b}. How many pounds does one pen cost?`, answer: `£${b + 2}`, distractors: [`£${b + 1}`, `£${b + 3}`, `£${b + 4}`],
    steps: [`If one pen costs x pounds, ${a}x + ${b} = ${a * (b + 2) + b}.`, `Solving gives x = ${b + 2}.`],
  })));
  add('revision-g-equations', 'brackets', ['4MA1-F-2.4A'], make((a, b) => ({
    prompt: `Solve ${a}(x + ${b}) = ${a * (2 * b + 3)}.`, answer: `x = ${b + 3}`, distractors: [`x = ${b + 2}`, `x = ${b + 4}`, `x = ${b + 5}`],
    steps: [`Divide by ${a}: x + ${b} = ${2 * b + 3}.`, `Subtract ${b}: x = ${b + 3}.`],
  })));

  add('revision-s-simultaneous-equations', 'sum-difference', ['4MA1-F-2.6A'], make((a, b) => ({
    prompt: `Solve x + y = ${a + b} and x - y = ${a - b}.`, answer: `x = ${a}, y = ${b}`,
    distractors: [`x = ${a + 1}, y = ${b}`, `x = ${a}, y = ${b + 1}`, `x = ${-a}, y = ${b}`], steps: [`Add the equations: 2x = ${2 * a}, so x = ${a}.`, `Substitute into x + y = ${a + b} to get y = ${b}.`],
  })));
  add('revision-s-simultaneous-equations', 'elimination', ['4MA1-F-2.6A'], make((a, b) => ({
    prompt: `Solve 2x + y = ${2 * a + b} and x + y = ${a + b}.`, answer: `x = ${a}, y = ${b}`,
    distractors: [`x = ${a + 1}, y = ${b}`, `x = ${a}, y = ${b + 1}`, `x = ${-a}, y = ${b}`], steps: [`Subtract the second equation from the first: x = ${a}.`, `Substitute to get y = ${b}.`],
  })));
  add('revision-s-simultaneous-equations', 'substitution', ['4MA1-F-2.6A'], make((a, b) => ({
    prompt: `Solve y = x + ${b} and 2x + y = ${3 * a + b}.`, answer: `x = ${a}, y = ${a + b}`,
    distractors: [`x = ${a + 1}, y = ${a + b}`, `x = ${a}, y = ${a + b + 1}`, `x = ${-a}, y = ${a + b}`], steps: [`Substitute y = x + ${b}: 3x + ${b} = ${3 * a + b}.`, `Thus x = ${a} and y = ${a + b}.`],
  })));
  add('revision-s-simultaneous-equations', 'interpret', ['4MA1-F-2.6A'], make((a, b) => ({
    prompt: `Two notebooks and one pen cost £${2 * a + b}. One notebook and one pen cost £${a + b}. Find the cost of each.`, answer: `Notebook £${a}, pen £${b}`,
    distractors: [`Notebook £${a + 1}, pen £${b}`, `Notebook £${a}, pen £${b + 1}`, `Notebook £${a + 2}, pen £${b}`], steps: [`Subtract the second cost from the first: one notebook costs £${a}.`, `Subtract this from £${a + b}: one pen costs £${b}.`],
  })));
}
