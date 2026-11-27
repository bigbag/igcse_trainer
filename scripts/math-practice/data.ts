import type { AddFamily } from './family.ts';

export function addData(add: AddFamily): void {
  const indices = Array.from({ length: 25 }, (_, i) => i + 1);
  const numeric = (key: number, prompt: string, answer: number, steps: string[]) => ({
    key, prompt, answer: String(answer),
    distractors: [answer + 1, answer + 2, answer + 3].map(String), steps,
  });
  const fraction = (key: number, prompt: string, numerator: number, denominator: number, steps: string[]) => ({
    key, prompt, answer: `${numerator}/${denominator}`,
    distractors: [numerator + 1, numerator + 2, numerator + 3].map(n => `${n}/${denominator}`), steps,
  });

  for (const topic of ['statistics', 'revision-m-averages']) {
    const obj = ['4MA1-F-6.2B'];
    add(topic, 'mean', obj, indices.map(i => {
      const a = i + 2;
      return numeric(i, `Find the mean of ${a}, ${a + 2}, ${a + 4}, ${a + 6}.`, a + 3,
        [`The total is ${4 * a + 12}.`, `Divide by 4: the mean is ${a + 3}.`]);
    }));
    add(topic, 'median', obj, indices.map(i => {
      const a = i + 1;
      return numeric(i, `Find the median of ${a + 7}, ${a}, ${a + 4}, ${a + 2}, ${a + 9}.`, a + 4,
        [`In order: ${a}, ${a + 2}, ${a + 4}, ${a + 7}, ${a + 9}.`, `The middle value is ${a + 4}.`]);
    }));
    add(topic, 'range', obj, indices.map(i => {
      const a = i + 2, b = 2 * i + 8;
      return numeric(i, `Find the range of ${a}, ${a + 2}, ${a + 4}, ${b}.`, b - a,
        [`Subtract the smallest value from the largest: ${b} − ${a} = ${b - a}.`]);
    }));
    add(topic, 'frequency-mean', obj, indices.map(i => {
      const a = i + 1;
      return numeric(i, `A frequency table has value ${a} with frequency 2 and value ${a + 3} with frequency 4. Find the mean.`, a + 2,
        [`The weighted total is 2 × ${a} + 4 × ${a + 3} = ${6 * a + 12}.`, `There are 6 values, so the mean is ${a + 2}.`]);
    }));
  }
  add('statistics', 'grouped-mean', ['4MA1-F-6.2C'], indices.map(i => {
    const a = i * 10;
    return numeric(i, `A grouped frequency table has ${a} ≤ x < ${a + 10}: 2, and ${a + 10} ≤ x < ${a + 20}: 2. Estimate the mean using class midpoints.`, a + 10,
      [`The midpoints are ${a + 5} and ${a + 15}.`, `The estimated mean is (2 × ${a + 5} + 2 × ${a + 15}) ÷ 4 = ${a + 10}.`]);
  }));

  add('data-presentation', 'frequency-total', ['4MA1-F-6.1B'], indices.map(i => {
    const a = i + 2;
    return numeric(i, `A frequency table lists red: ${a}, blue: ${a + 3}, green: ${a + 5}. How many observations are there?`, 3 * a + 8,
      [`Add the frequencies: ${a} + ${a + 3} + ${a + 5} = ${3 * a + 8}.`]);
  }));
  add('data-presentation', 'missing-frequency', ['4MA1-F-6.1B'], indices.map(i => {
    const a = i + 2, b = i + 5, missing = i + 8;
    return numeric(i, `A frequency table has ${a} red and ${b} blue items. There are ${a + b + missing} items in total and all remaining items are green. How many are green?`, missing,
      [`Subtract the known frequencies: ${a + b + missing} − ${a} − ${b} = ${missing}.`]);
  }));
  add('data-presentation', 'pie-angle', ['4MA1-F-6.1A'], indices.map(i => {
    const people = i + 3, angle = 5 * people;
    return numeric(i, `A pie chart represents 72 people. A category contains ${people} people. What is its sector angle in degrees?`, angle,
      [`Each person represents 360° ÷ 72 = 5°.`, `The sector angle is ${people} × 5° = ${angle}°.`]);
  }));
  add('data-presentation', 'pictogram', ['4MA1-F-6.1C'], indices.map(i => {
    const n = i + 1;
    return numeric(i, `A pictogram uses one symbol for ${n} books. The history row has 4 full symbols and the science row has 7 full symbols. How many more books are in the science row?`, 3 * n,
      [`The difference is 7 − 4 = 3 symbols.`, `This represents 3 × ${n} = ${3 * n} books.`]);
  }));

  const histogram = 'histograms', histObj = ['4MA1-H-6.1A'];
  add(histogram, 'density', histObj, indices.map(i => {
    const d = i + 1;
    return numeric(i, `A histogram class is 10 ≤ x < 15 and has frequency ${5 * d}. Find its frequency density.`, d,
      [`The class width is 15 − 10 = 5.`, `Frequency density = ${5 * d} ÷ 5 = ${d}.`]);
  }));
  add(histogram, 'frequency', histObj, indices.map(i => {
    const d = i + 1;
    return numeric(i, `A histogram bar covers 20 ≤ x < 24 and has frequency density ${d}. Find its frequency.`, 4 * d,
      [`The class width is 4.`, `Frequency = width × density = 4 × ${d} = ${4 * d}.`]);
  }));
  add(histogram, 'compare-bars', histObj, indices.map(i => {
    const d = i + 1;
    return numeric(i, `A histogram has a bar of width 2 and density ${d}, and a bar of width 5 and density ${d}. How many more observations are in the wider class?`, 3 * d,
      [`The frequencies are 2 × ${d} = ${2 * d} and 5 × ${d} = ${5 * d}.`, `The difference is ${3 * d}.`]);
  }));
  add(histogram, 'total-frequency', histObj, indices.map(i => {
    const d = i + 1;
    return numeric(i, `Two adjacent histogram classes have widths 3 and 7. Their frequency densities are ${d} and ${d + 1}, respectively. Find their combined frequency.`, 10 * d + 7,
      [`Their frequencies are 3 × ${d} = ${3 * d} and 7 × ${d + 1} = ${7 * (d + 1)}.`, `The total is ${10 * d + 7}.`]);
  }));

  const cf = 'cumulative-frequency';
  add(cf, 'running-total', ['4MA1-H-6.1B'], indices.map(i => {
    const a = i + 3;
    return numeric(i, `A grouped table has frequencies ${a}, ${a + 2}, and ${a + 4} for successive classes ending at 10, 20, and 30. What cumulative frequency is plotted at 20?`, 2 * a + 2,
      [`Add the first two frequencies: ${a} + ${a + 2} = ${2 * a + 2}.`]);
  }));
  add(cf, 'class-frequency', ['4MA1-H-6.1C'], indices.map(i => {
    const a = i + 4, b = 2 * i + 10;
    return numeric(i, `A cumulative frequency graph passes through (10, ${a}) and (20, ${b}). How many observations are above 10 and at most 20?`, b - a,
      [`Subtract the cumulative frequencies: ${b} − ${a} = ${b - a}.`]);
  }));
  add(cf, 'median', ['4MA1-H-6.2A'], indices.map(i => {
    const x = i + 10;
    return numeric(i, `A cumulative frequency graph represents 40 observations. The graph passes through (${x}, 20). Use the graph to estimate the median.`, x,
      [`The median is read at cumulative frequency 40 ÷ 2 = 20.`, `The corresponding horizontal value is ${x}.`]);
  }));
  add(cf, 'interquartile-range', ['4MA1-H-6.2D'], indices.map(i => {
    const q1 = i + 4, q3 = 2 * i + 14;
    return numeric(i, `A cumulative frequency graph represents 40 observations. It passes through (${q1}, 10) and (${q3}, 30). Estimate the interquartile range.`, q3 - q1,
      [`The quartiles are read at cumulative frequencies 10 and 30, giving ${q1} and ${q3}.`, `The estimated interquartile range is ${q3} − ${q1} = ${q3 - q1}.`]);
  }));

  add('probability', 'single-event', ['4MA1-F-6.3C'], indices.map(i => {
    const n = i + 2, total = n + 6;
    return fraction(i, `A bag contains ${n} red and 6 blue counters. One counter is chosen at random. What is the probability it is red?`, n, total,
      [`There are ${total} counters, of which ${n} are red.`, `The probability is ${n}/${total}.`]);
  }));
  add('probability', 'complement', ['4MA1-F-6.3H'], indices.map(i => {
    const n = i + 2, total = n + 6;
    return fraction(i, `The probability that a bus is late is 6/${total}. What is the probability it is not late?`, n, total,
      [`The two events are complements.`, `1 − 6/${total} = ${n}/${total}.`]);
  }));
  add('probability', 'relative-frequency', ['4MA1-F-6.3G'], indices.map(i => {
    const n = i + 2, total = n + 6;
    return fraction(i, `A spinner lands on red ${n} times in ${total} spins. Use relative frequency to estimate the probability of red.`, n, total,
      [`Divide the number of red results by the number of spins: ${n}/${total}.`]);
  }));
  add('probability', 'exclusive-events', ['4MA1-F-6.3I'], indices.map(i => {
    const n = i + 2, total = n + 9;
    return fraction(i, `A bag has ${n} red, 3 blue and 6 green counters. One counter is drawn at random. What is the probability of red or blue?`, n + 3, total,
      [`The red and blue events cannot both occur on one draw.`, `There are ${n + 3} favourable counters out of ${total}, so the probability is ${n + 3}/${total}.`]);
  }));

  add('sets', 'union-count', ['4MA1-F-1.5B'], indices.map(i => {
    const a = i + 2, b = i + 4, c = i + 1;
    return numeric(i, `A Venn diagram has ${a} in A only, ${b} in B only and ${c} in A ∩ B. Find n(A ∪ B).`, a + b + c,
      [`The union includes all three regions: ${a} + ${b} + ${c} = ${a + b + c}.`]);
  }));
  add('sets', 'intersection-count', ['4MA1-F-1.5B'], indices.map(i => {
    const a = i + 3, b = i + 5, both = i + 1;
    return numeric(i, `There are ${a + both} elements in A, ${b + both} in B and ${a + b + both} in A ∪ B. Find n(A ∩ B).`, both,
      [`The overlap is counted twice in n(A) + n(B).`, `Subtract the union: ${a + both} + ${b + both} − ${a + b + both} = ${both}.`]);
  }));
  add('sets', 'complement-count', ['4MA1-F-1.5D'], indices.map(i => {
    const a = i + 4, outside = i + 7;
    return numeric(i, `The universal set has ${a + outside} elements and A has ${a} elements. Find n(A′).`, outside,
      [`A′ contains everything outside A: ${a + outside} − ${a} = ${outside}.`]);
  }));
  add('sets', 'outside-union', ['4MA1-F-1.5D'], indices.map(i => {
    const a = i + 2, b = i + 3, both = i + 1, outside = i + 5;
    return numeric(i, `A Venn diagram has ${a} in A only, ${b} in B only, ${both} in both, and ${outside} outside both. Find n((A ∪ B)′).`, outside,
      [`The complement of A ∪ B is the region outside both sets.`, `That region contains ${outside} elements.`]);
  }));

  const venn = 'revision-o-venn', vennObj = ['4MA1-F-6.3D'];
  add(venn, 'both-probability', vennObj, indices.map(i => {
    const a = i + 2, b = i + 3, both = i + 1, out = 5, total = a + b + both + out;
    return fraction(i, `In a Venn diagram, ${a} people are in A only, ${b} in B only, ${both} in both and ${out} in neither. One person is selected at random. Find P(A ∩ B).`, both, total,
      [`There are ${total} people in total and ${both} in both sets.`, `The probability is ${both}/${total}.`]);
  }));
  add(venn, 'union-probability', vennObj, indices.map(i => {
    const a = i + 2, b = i + 3, both = i + 1, out = 5, inside = a + b + both, total = inside + out;
    return fraction(i, `In a Venn diagram, ${a} people are in A only, ${b} in B only, ${both} in both and ${out} in neither. One person is selected at random. Find P(A ∪ B).`, inside, total,
      [`The union has ${a} + ${b} + ${both} = ${inside} people.`, `There are ${total} people, so the probability is ${inside}/${total}.`]);
  }));
  add(venn, 'neither-probability', vennObj, indices.map(i => {
    const a = i + 2, b = i + 3, both = i + 1, out = 5, total = a + b + both + out;
    return fraction(i, `In a Venn diagram, ${a} people are in A only, ${b} in B only, ${both} in both and ${out} in neither. One person is selected at random. Find the probability that they are in neither set.`, out, total,
      [`There are ${total} people in total and ${out} in neither set.`, `The probability is ${out}/${total}.`]);
  }));
  add(venn, 'a-only-probability', vennObj, indices.map(i => {
    const a = i + 2, b = i + 3, both = i + 1, out = 5, total = a + b + both + out;
    return fraction(i, `In a Venn diagram, ${a} people are in A only, ${b} in B only, ${both} in both and ${out} in neither. One person is selected at random. Find P(A ∩ B′).`, a, total,
      [`A ∩ B′ is the A-only region, with ${a} people.`, `The probability is ${a}/${total}.`]);
  }));

  const mixed = 'revision-mixed';
  add(mixed, 'percentage-increase', ['4MA1-F-1.6E'], indices.map(i => {
    const n = 20 * i;
    return numeric(i, `Increase ${n} by 15%.`, n + 3 * n / 20,
      [`10% is ${n / 10} and 5% is ${n / 20}.`, `Add ${n / 10 + n / 20} to ${n} to obtain ${n + 3 * n / 20}.`]);
  }));
  add(mixed, 'percentage-decrease', ['4MA1-F-1.6E'], indices.map(i => {
    const n = 20 * i;
    return numeric(i, `Decrease ${n} by 25%.`, n * 0.75,
      [`25% is one quarter: ${n} ÷ 4 = ${n / 4}.`, `Subtract it: ${n} − ${n / 4} = ${n * 0.75}.`]);
  }));
  add(mixed, 'money-discount', ['4MA1-F-1.10A'], indices.map(i => {
    const price = 20 * i, delivery = 5;
    return numeric(i, `A coat costs £${price}. Its price is reduced by 10%, then £${delivery} delivery is added. What is the total cost in pounds?`, price - price / 10 + delivery,
      [`The discount is £${price / 10}, so the reduced price is £${price - price / 10}.`, `Add £${delivery} delivery: £${price - price / 10 + delivery}.`]);
  }));
  add(mixed, 'composite-area', ['4MA1-F-4.9C'], indices.map(i => {
    const a = i + 4, b = i + 2;
    return numeric(i, `An L-shape consists of a ${a} cm by 4 cm rectangle and a ${b} cm by 3 cm rectangle. The smaller rectangle sits above the larger one, with their left edges aligned and their interiors separate. Find the total area in cm².`, 4 * a + 3 * b,
      [`The rectangle areas are ${a} × 4 = ${4 * a} and ${b} × 3 = ${3 * b}.`, `The total area is ${4 * a} + ${3 * b} = ${4 * a + 3 * b} cm².`]);
  }));
}
