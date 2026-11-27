import type { AddFamily } from './family.ts';

type Case = { key: number; prompt: string; answer: string; distractors: string[]; steps: string[] };
type Make = (n: number) => Omit<Case, 'key'>;

const numeric = (prompt: string, answer: number, wrong: number[], steps: string[]): Omit<Case, 'key'> => ({
  prompt, answer: String(answer), distractors: wrong.map(String), steps,
});
const fraction = (a: number, b: number) => `${a}/${b}`;
const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
const simplified = (a: number, b: number) => { const g = gcd(a, b); return fraction(a / g, b / g); };
const text = (prompt: string, answer: string, distractors: string[], steps: string[]): Omit<Case, 'key'> => ({ prompt, answer, distractors, steps });

export function addNumber(add: AddFamily): void {
  const family = (topic: string, name: string, objective: string, make: Make) => {
    add(topic, name, [objective], Array.from({ length: 25 }, (_, i) => ({ key: i + 1, ...make(i + 1) })));
  };
  const f = (topic: string, name: string, objective: string, make: Make) => family(topic, name, `4MA1-F-${objective}`, make);
  const h = (topic: string, name: string, objective: string, make: Make) => family(topic, name, `4MA1-H-${objective}`, make);
  const primes = [3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101];

  f('number', 'hcf', '1.4E', n => numeric(`Find the highest common factor of ${14*n} and ${21*n}.`, 7*n, [n, 14*n, 21*n], [`The numbers are ${7*n} × 2 and ${7*n} × 3. Since 2 and 3 have no common factor greater than 1, the HCF is ${7*n}.`]));
  f('number', 'lcm', '1.4E', n => numeric(`Find the lowest common multiple of ${7*n} and ${11*n}.`, 77*n, [n, 18*n, 154*n], [`The prime numbers 7 and 11 have LCM 77. Multiply this by the common scale factor ${n} to get ${77*n}.`]));
  f('number', 'factor', '1.1H', n => numeric(`Which number is a factor of ${5*(n+2)}?`, 5, [5*(n+2)+1, 5*(n+2)+2, 5*(n+2)+3], [`${5*(n+2)} = 5 × ${n+2}.`]));
  f('number', 'multiple', '1.1H', n => numeric(`What is the third positive multiple of ${n+3}?`, 3*(n+3), [2*(n+3), 4*(n+3), 5*(n+3)], [`Multiply ${n+3} by 3 to get ${3*(n+3)}.`]));
  f('number', 'equal-packs', '1.4E', n => numeric(`A club has ${6*n} red counters and ${8*n} blue counters. It uses them all to make identical packs. What is the greatest possible number of packs?`, 2*n, [n, 4*n, 24*n], [`Find the highest common factor of ${6*n} and ${8*n}: it is ${2*n}.`, 'Each pack contains three red counters and four blue counters.']));
  f('number', 'next-together', '1.4E', n => {
    const a = n + 4;
    return numeric(`Two lights flash together now. One flashes every ${2*a} seconds and the other every ${3*a} seconds. In how many seconds will they next flash together?`, 6*a, [a, 5*a, 9*a], [`Find the lowest common multiple of ${2*a} and ${3*a}. It is ${6*a}, the first positive time that is a multiple of both intervals.`]);
  });

  f('integers', 'negative-add', '1.1E', n => numeric(`Calculate −${n+3} + ${n+1}.`, -2, [2, -2*n-4, -1], [`The positive term is 2 less than the magnitude of the negative term, so the sum is −2.`]));
  f('integers', 'negative-subtract', '1.1E', n => numeric(`Calculate ${n+2} − (−${n+5}).`, 2*n+7, [-3, -2*n-7, 2*n+3], [`Subtracting a negative means adding: ${n+2} + ${n+5} = ${2*n+7}.`]));
  f('integers', 'operations', '1.1F', n => numeric(`Calculate ${n+2} + 3 × ${n+1}.`, 4*n+5, [4*n+9, 3*n+5, 4*n+6], [`Multiply first: 3 × ${n+1} = ${3*n+3}; then add ${n+2}.`]));
  f('integers', 'temperature', '1.1C', n => numeric(`The temperature is −${n+2}°C and rises by ${n+6}°C. What is the new temperature in °C?`, 4, [-4, -2*n-8, 2], [`−${n+2} + ${n+6} = 4.`]));
  f('integers', 'signed-powers', '1.1F', n => {
    const a = n + 2;
    return numeric(`Calculate (−${a})² − ${a}² ÷ ${a}.`, a*a-a, [0, -a*a-a, a*a+a], [`The squared terms both equal ${a*a}. Divide before subtracting: ${a*a} − ${a*a} ÷ ${a} = ${a*a} − ${a}.`]);
  });
  f('integers', 'prime-test', '1.1G', n => {
    const p = primes[n-1], choices = [3*p,5*p,7*p];
    const listed = [...choices];
    listed.splice(n%4,0,p);
    return numeric(`Which number is prime: ${listed.join(', ')}?`,p,choices,[`${p} is greater than 1 and has no prime divisor at or below its square root.`, `The other three numbers are multiples of ${p}.`]);
  });

  f('decimals', 'tenths', '1.3B', n => numeric(`What is the value of the tenths digit in ${n}.724?`, 0.7, [0.07, 0.007, 7], [`The first position after the decimal point is the tenths position. Seven tenths is 0.7.`]));
  f('decimals', 'hundredths', '1.3C', n => {
    const digits = n + 8, a = digits / 100, greatest = (digits + 5) / 100;
    return numeric(`Which decimal is greatest: ${a}, ${digits / 1000}, ${greatest} or ${digits / 10000}?`,greatest,[a,digits / 1000,digits / 10000],
      [`Both ${digits / 1000} and ${digits / 10000} are smaller than ${a}. Adding 5 hundredths gives ${greatest}, the greatest value.`]);
  });
  f('decimals', 'percent', '1.3D', n => text(`Write ${n/100} as a percentage.`,`${n}%`,[`${n*10}%`,`${n/10}%`,`${n+100}%`],[`Multiply the decimal by 100: ${n/100} × 100 = ${n}.`]));
  f('decimals', 'decimal-fraction', '1.3E', n => text(`Write ${n/100} as a fraction in its simplest form.`, simplified(n,100), [fraction(n,10), fraction(n+100,100), fraction(n+50,100)], [`${n/100} = ${n}/100; cancel the common factor ${gcd(n,100)}.`]));

  h('recurring-decimals', 'ninths', '1.3A', n => { const whole=Math.floor((n-1)/6)+1; const digit=[1,2,4,5,7,8][(n-1)%6]; const a=9*whole+digit; return text(`Write ${whole}.${digit} with the digit after the decimal point recurring as a fraction in its simplest form.`, simplified(a,9), [fraction(a+9,9), fraction(a+18,9), fraction(a+27,9)], [`A recurring digit d represents d/9; combine it with the integer part and simplify.`]); });
  h('recurring-decimals', 'two-digits', '1.3A', n => { const a=n+10; return text(`Write 0.${a}${a}${a}… as a fraction in its simplest form.`, simplified(a,99), [fraction(a,100), fraction(a+99,99), fraction(a+198,99)], [`Let x = 0.${a}${a}…; then 100x − x = ${a}, so x = ${a}/99.`]); });
  h('recurring-decimals', 'thirds', '1.3A', n => text(`Write ${n}.333… as a fraction in its simplest form.`, fraction(3*n+1,3), [fraction(3*n+2,3), fraction(3*n+3,3), fraction(3*n+4,3)], [`0.333… = 1/3, so ${n} + 1/3 = ${fraction(3*n+1,3)}.`]));
  h('recurring-decimals', 'mixed-tenths', '1.3A', n => {
    const whole = Math.floor((n-1)/9) + 1, digit = [0,1,2,3,4,5,6,8,9][(n-1)%9], a = 10 * whole + digit;
    return text(`Write ${whole}.${digit}777… (where only 7 recurs) as a fraction in its simplest form.`, simplified(9*a+7,90),
      [fraction(9*a+2,90),fraction(9*a+10,90),fraction(9*a+20,90)], [`The terminating prefix is ${a}/10 and the recurring tail is 7/90. Their sum is ${9*a+7}/90.`]);
  });
  f('standard-form', 'large', '1.9A', n => { const a=n+10; return numeric(`Write ${a/10} × 10³ as an ordinary number.`, a*100, [a*10, a*1000, a], [`${a/10} × 1000 = ${a*100}.`]); });
  f('standard-form', 'small', '1.9A', n => { const a=n+10; return text(`Write ${a/10} × 10⁻² as an ordinary decimal.`, String(a/1000), [String(a/100), String(a/10000), String(a/10)], [`Divide ${a/10} by 100 to get ${a/1000}.`]); });
  f('standard-form', 'express', '1.9A', n => { const a=n+10; return text(`Write ${a*100} in standard form.`, `${a/10} × 10³`, [`${a/10} × 10²`, `${a/10} × 10⁴`, `${a/10} × 10¹`], [`Move the decimal point three places left: ${a*100} = ${a/10} × 10³.`]); });
  f('standard-form', 'multiply', '1.9A', n => { const a=n+10; return text(`Calculate (${a/10} × 10³) × 10². Give your answer in standard form.`, `${a/10} × 10⁵`, [`${a/10} × 10⁶`, `${a/10} × 10¹`, `${a/10} × 10³`], [`Add the powers: 10³ × 10² = 10⁵.`]); });

  f('bounds', 'lower', '1.8C', n => numeric(`A length is ${n+10} cm to the nearest centimetre. What is its lower bound in cm?`, n+9.5, [n+10.5,n+9,n+10], [`Half of 1 cm is 0.5 cm; subtract it from ${n+10}.`]));
  f('bounds', 'upper', '1.8C', n => numeric(`A mass is ${n+10} kg to the nearest kilogram. What is its upper bound in kg?`, n+10.5, [n+9.5,n+11,n+10], [`Add half the rounding unit: ${n+10} + 0.5 = ${n+10.5}.`]));
  f('bounds', 'round-tens', '1.8A', n => numeric(`Round ${10*n+14} to the nearest ten.`, 10*n+10, [10*n+20,10*n,10*n+14], [`The units digit is 4, so round down to ${10*n+10}.`]));
  f('bounds', 'round-hundreds', '1.8A', n => numeric(`Round ${100*n+162} to the nearest hundred.`, 100*n+200, [100*n+100,100*n+300,100*n+160], [`The tens digit is 6, so round up to ${100*n+200}.`]));
  f('bounds', 'rounding-error', '1.8C', n => text(`A length is ${n+10} cm to the nearest centimetre. A student says its upper bound is ${n+11} cm. What is the error?`, 'They added a whole rounding unit instead of half a unit.', ['They should subtract a whole unit.', 'They should add 10 cm.', 'The upper bound equals the rounded value.'], [`The rounding unit is 1 cm, so the upper bound is ${n+10} + 0.5 = ${n+10.5} cm.`]));
  add('bounds','possible-lengths',['4MA1-F-1.8C'],Array.from({length:25},(_,i) => {
    const m = i + 11, lower = m - 0.5, upper = m + 0.5;
    return {key:i+1,prompt:`A length is ${m} cm to the nearest centimetre. Select all possible original lengths.`,
      answer:`${lower} cm`,alsoCorrect:[`${m + 0.49} cm`],distractors:[`${m - 0.51} cm`,`${upper} cm`],
      steps:[`The length must be at least ${lower} cm but less than ${upper} cm. The upper bound itself rounds to ${m + 1} cm.`]};
  }));

  for (const topic of ['percentages', 'revision-b-percentages']) {
    f(topic, 'increase', '1.6E', n => numeric(`Increase ${100*n} by 10%.`, 110*n, [90*n, 101*n, 120*n], [`10% of ${100*n} is ${10*n}; add it to get ${110*n}.`]));
    f(topic, 'decrease', '1.6E', n => numeric(`Decrease ${100*n} by 20%.`, 80*n, [120*n, 98*n, 70*n], [`20% of ${100*n} is ${20*n}; subtract it to get ${80*n}.`]));
    if (topic === 'revision-b-percentages') {
      f(topic, 'reverse-increase', '1.6F', n => numeric(`After a 25% increase a price is £${125*n}. What was the original price in pounds?`, 100*n, [125*n, 150*n, 75*n], [`The final price is 1.25 times the original, so ${125*n} ÷ 1.25 = ${100*n}.`]));
      f(topic, 'reverse-decrease', '1.6F', n => numeric(`After a 20% decrease a price is £${80*n}. What was the original price in pounds?`, 100*n, [60*n, 80*n, 120*n], [`The final price is 0.8 times the original, so ${80*n} ÷ 0.8 = ${100*n}.`]));
    } else {
      f(topic, 'percentage-of', '1.6B', n => numeric(`Find 25% of ${100*n}.`, 25*n, [50*n, 75*n, 100*n], [`25% is one quarter, and ${100*n} ÷ 4 = ${25*n}.`]));
      f(topic, 'percentage-comparison', '1.6B', n => {
        const base = 50 + n, part = base*n, whole = base*100;
        return text(`${part} is what percentage of ${whole}?`,`${n}%`,[`${n+2}%`,`${100-n}%`,`${n+30}%`],[`${part} ÷ ${whole} × 100 = ${n}%.`]);
      });
      add(topic,'equivalent-percentages',['4MA1-F-1.6D'],Array.from({length:25},(_,i) => {
        const part = i + 6, percent = 2 * part;
        return {key:i+1,prompt:`Select all ratios in which the first number is ${percent}% of the second.`,
          answer:`${part} : 50`,alsoCorrect:[`${percent} : 100`],distractors:[`${part + 1} : 50`,`${percent - 1} : 100`],
          steps:[`Divide each first number by its second number. Both ${part}/50 and ${percent}/100 equal ${percent}%.`]};
      }));
    }
    f(topic, 'find-percent-change', '1.6E', n => {
      const base = n + 10, rate = n + 4, signed = n % 2 ? rate : -rate;
      const old = base * 100, next = base * (100 + signed);
      return numeric(`A price changes from £${old} to £${next}. What is the percentage change? Use a negative sign for a decrease.`, signed, [-signed, 100 + signed, signed + 1], [`Subtract the original price from the new price: ${next} − ${old} = ${next-old}.`, `Divide by ${old} and multiply by 100 to get ${signed}%.`]);
    });
  }
  f('percentages', 'compound-balance', '1.6G', n => {
    const rate = n + 2, principal = 10000*n, total = n*(100 + rate)**2;
    return numeric(`An account pays ${rate}% compound interest each year. It starts with £${principal} and has no deposits or withdrawals. What is the balance in pounds after two years?`, total, [100*n*(100 + 2*rate), 100*n*(100 + rate), total - principal], [`One year's multiplier is ${(100 + rate)/100}.`, `Apply it to the growing balance twice: £${principal} × ${((100 + rate)/100).toFixed(2)}² = £${total}.`]);
  });
  add('percentages', 'successive-rates', ['4MA1-H-1.6A'], Array.from({length:25}, (_, i) => {
    const rate = i + 11, multiplier = (100 + rate) / 100;
    const change = (100 + rate) * 8 - 1000;
    const percent = (tenths: number) => `${(tenths / 10).toFixed(2)}%`;
    return {key:i+1,prompt:`A price rises by ${rate}% and then falls by 20% of the new price. Find the net percentage change to two decimal places. Use a negative sign for a decrease.`,
      answer:percent(change),distractors:[percent((rate - 20)*10),percent(change + 200),percent(change - 200)],
      steps:[`Multiply the factors: ${multiplier} × 0.80 = ${((change + 1000) / 1000).toFixed(3)}.`, `Subtract 1 and multiply by 100 to get ${percent(change)}.`]};
  }), ['higher']);

  for (const topic of ['ratio', 'revision-e-ratio-scale']) {
    f(topic, 'share-first', '1.7B', n => numeric(`Share ${5*n} in the ratio 2:3. What is the first share?`, 2*n, [3*n, 5*n, n], [`There are 5 parts; each part is ${n}, so the first share is ${2*n}.`]));
    f(topic, 'share-second', '1.7B', n => numeric(`Share ${7*n} in the ratio 3:4. What is the second share?`, 4*n, [3*n, 7*n, n], [`There are 7 parts; each part is ${n}, so the second share is ${4*n}.`]));
    const obj = topic === 'ratio' ? '1.7E' : '4.11B';
    f(topic, 'map-distance', obj, n => numeric(`A map scale is 1 cm to 5 km. Two places are ${n} cm apart on the map. How many kilometres apart are they?`, 5*n, [n, 10*n, 15*n], [`Multiply ${n} by 5 to get ${5*n} km.`]));
    f(topic, 'map-length', obj, n => numeric(`A map scale is 1 cm to 4 km. Two places are ${4*n} km apart. How many centimetres apart are they on the map?`, n, [4*n, 8*n, 16*n], [`Divide ${4*n} by 4 to get ${n} cm.`]));
  }
  f('proportion', 'direct-double', '1.7D', n => numeric(`${n+2} items cost £${3*(n+2)}. At the same unit price, what do ${2*(n+2)} items cost in pounds?`, 6*(n+2), [3*(n+2), 9*(n+2), 12*(n+2)], [`The number of items doubles, so the cost doubles to £${6*(n+2)}.`]));
  f('proportion', 'direct-triple', '1.7D', n => numeric(`${n+1} metres of fabric cost £${4*(n+1)}. At the same rate, what do ${3*(n+1)} metres cost in pounds?`, 12*(n+1), [4*(n+1),8*(n+1),16*(n+1)], [`The length is tripled, so multiply the cost by 3.`]));
  f('proportion', 'unit-price', '1.7C', n => numeric(`${n+2} identical pens cost ${5*(n+2)} pence. What is the cost of ${n+3} pens in pence?`, 5*(n+3), [5*(n+2),5*(n+4),5*(n+5)], [`Each pen costs 5 pence, so ${n+3} cost ${5*(n+3)} pence.`]));
  f('proportion', 'recipe', '1.7C', n => numeric(`A recipe for ${n+2} people uses ${2*(n+2)} eggs. How many eggs are needed for ${n+4} people at the same rate?`, 2*(n+4), [2*(n+2),2*(n+3),2*(n+5)], [`The recipe uses 2 eggs per person; multiply ${n+4} by 2.`]));

  f('rates', 'speed', '4.4F', n => numeric(`A car travels ${3*(n+10)} km in 3 hours. What is its average speed in km/h?`, n+10, [3*(n+10), 9*(n+10), n+11], [`Average speed = distance ÷ time = ${3*(n+10)} ÷ 3 = ${n+10}.`]));
  f('rates', 'distance', '4.4F', n => numeric(`A car travels at ${n+20} km/h for 4 hours. How far does it travel in km?`, 4*(n+20), [n+20, 2*(n+20), 5*(n+20)], [`Distance = speed × time = ${n+20} × 4 = ${4*(n+20)} km.`]));
  f('rates', 'density', '4.4G', n => numeric(`A block has mass ${3*(n+5)} g and volume 3 cm³. What is its density in g/cm³?`, n+5, [3*(n+5),9*(n+5),n+6], [`Density = mass ÷ volume = ${3*(n+5)} ÷ 3 = ${n+5}.`]));
  f('rates', 'pressure', '4.4G', n => numeric(`A force of ${4*(n+5)} N acts on an area of 4 m². What is the pressure in N/m²?`, n+5, [4*(n+5),16*(n+5),n+6], [`Pressure = force ÷ area = ${4*(n+5)} ÷ 4 = ${n+5}.`]));

  f('finance', 'currency', '1.10C', n => numeric(`The exchange rate is £1 = $2. How many dollars are given for £${n+5}?`, 2*(n+5), [n+5,3*(n+5),4*(n+5)], [`Multiply ${n+5} by 2 to get $${2*(n+5)}.`]));
  f('finance', 'currency-back', '1.10C', n => numeric(`The exchange rate is £1 = $3. How many pounds are given for $${3*(n+5)}?`, n+5, [3*(n+5),6*(n+5),9*(n+5)], [`Divide ${3*(n+5)} by 3 to get £${n+5}.`]));
  f('finance', 'reverse', '1.6F', n => numeric(`A price after a 20% discount is £${80*n}. Find the original price in pounds.`, 100*n, [60*n,80*n,120*n], [`The sale price is 80% of the original: ${80*n} ÷ 0.8 = ${100*n}.`]));
  f('finance', 'time', '4.4B', n => numeric(`A journey takes ${n+2} hours and 30 minutes. How many minutes is that?`, 60*(n+2)+30, [60*(n+2),60*(n+2)+3,60*(n+3)], [`Convert hours to minutes and add 30: ${n+2} × 60 + 30 = ${60*(n+2)+30}.`]));

  f('revision-a-fractions', 'simplify', '1.2A', n => text(`Simplify ${2*(n+1)}/${3*(n+1)}.`, '2/3', ['1/3','3/2','2/5'], [`Divide numerator and denominator by ${n+1} to get 2/3.`]));
  f('revision-a-fractions', 'fraction-of', '1.2D', n => numeric(`Find 2/5 of ${5*(n+2)}.`, 2*(n+2), [n+2,3*(n+2),4*(n+2)], [`Divide ${5*(n+2)} by 5 and multiply by 2.`]));
  f('revision-a-fractions', 'add', '1.2F', n => text(`Calculate 1/${n+3} + 2/${n+3}. Give your answer as a simplified fraction.`, simplified(3,n+3), [simplified(1,n+3),simplified(2,n+3),simplified(4,n+3)], [`The denominators match, so add the numerators and simplify 3/${n+3}.`]));
  f('revision-a-fractions', 'multiply', '1.2I', n => text(`Calculate 2/3 × 3/${n+4}. Give your answer as a simplified fraction.`, simplified(2,n+4), [simplified(1,n+4),simplified(3,n+4),simplified(4,n+4)], [`Cancel the factor 3 to obtain 2/${n+4}, then simplify.`]));
  f('revision-a-fractions', 'add-unlike', '1.2F', n => {
    const b = n + 4;
    return text(`Calculate 1/2 + 1/${b}. Give your answer as a simplified fraction.`, simplified(b+2,2*b), [simplified(b-2,2*b),simplified(b+1,2*b),simplified(2,b+2)], [`Use denominator ${2*b}: ${b}/${2*b} + 2/${2*b} = ${b+2}/${2*b}. Simplify if possible.`]);
  });
  f('revision-a-fractions', 'subtract-unlike', '1.2F', n => {
    const b = n + 4;
    return text(`Calculate 1/2 − 1/${b}. Give your answer as a simplified fraction.`, simplified(b-2,2*b), [simplified(b+2,2*b),simplified(b-1,2*b),simplified(1,b)], [`Use denominator ${2*b}: ${b}/${2*b} − 2/${2*b} = ${b-2}/${2*b}. Simplify if possible.`]);
  });
  f('revision-a-fractions', 'multiply-unlike', '1.2I', n => {
    const b = n + 5;
    return text(`Calculate 3/4 × 2/${b}. Give your answer as a simplified fraction.`, simplified(6,4*b), [simplified(5,4*b),simplified(2,4*b),simplified(6,3*b)], [`Multiply the numerators and the denominators: 6/${4*b}. Simplify if possible.`]);
  });
  f('revision-a-fractions', 'divide-unlike', '1.2I', n => {
    const b = n + 6;
    return text(`Calculate 2/3 ÷ 5/${b}. Give your answer as a simplified fraction.`, simplified(2*b,15), [simplified(10,3*b),simplified(15,2*b),simplified(2*b+1,15)], [`Multiply by the reciprocal of the second fraction: 2/3 × ${b}/5 = ${2*b}/15. Simplify if possible.`]);
  });

  f('revision-c-surds-powers', 'square', '1.4A', n => numeric(`Calculate ${n+2}².`, (n+2)**2, [2*(n+2),(n+2)**2+1,(n+2)**2-1], [`${n+2}² = ${n+2} × ${n+2} = ${(n+2)**2}.`]));
  f('revision-c-surds-powers', 'root', '1.4B', n => numeric(`Calculate √${(n+2)**2}.`, n+2, [n+1,n+3,n+4], [`${n+2} × ${n+2} = ${(n+2)**2}, so the principal square root is ${n+2}.`]));
  f('revision-c-surds-powers', 'cube', '1.4A', n => numeric(`Calculate ${n+2}³.`, (n+2)**3, [(n+2)**2,(n+2)**3+1,(n+2)**3-1], [`${n+2}³ = ${n+2} × ${n+2} × ${n+2} = ${(n+2)**3}.`]));
  f('revision-c-surds-powers', 'product-powers', '1.4C', n => text(`Simplify x^${n+1} × x³.`, `x^${n+4}`, [`x^${n+3}`,`x^${n+5}`,`x^${n+6}`], [`Add the indices: ${n+1} + 3 = ${n+4}.`]));
  f('revision-c-surds-powers', 'negative-cube-root', '1.4B', n => {
    const a = n + 2;
    return numeric(`Calculate ∛(−${a**3}).`, -a, [a,-a-1,-a+1], [`(−${a})³ = −${a**3}. A negative number has a negative real cube root.`]);
  });
  add('revision-c-surds-powers', 'collect-surds', ['4MA1-H-1.4B'], Array.from({length:25}, (_, i) => {
    const a = 2 + Math.floor(i/5), b = a + i%5 + 1;
    return {key:i+1,prompt:`Simplify √${3*a*a} + √${3*b*b}.`,answer:`${a+b}√3`,
      distractors:[`${a+b+1}√3`,`${b-a}√3`,`${a+b}√6`],
      steps:[`Take out the square factors: √${3*a*a} = ${a}√3 and √${3*b*b} = ${b}√3.`, `Add the coefficients of √3 to get ${a+b}√3.`]};
  }), ['higher']);
  add('revision-c-surds-powers', 'rationalise-conjugate', ['4MA1-H-1.4B'], Array.from({length:25}, (_, i) => {
    const a = 3 + Math.floor(i/5), b = [2,3,5,6,7][i%5], denominator = a*a - b;
    return {key:i+1,prompt:`Rationalise the denominator of 1/(${a} + √${b}).`,
      answer:`(${a} − √${b})/${denominator}`,distractors:[`(${a} + √${b})/${denominator}`,`(${a} − √${b})/${a*a+b}`,`1/(${a} + ${b})`],
      steps:[`Multiply numerator and denominator by ${a} − √${b}.`, `The denominator is the difference of squares: ${a}² − (√${b})² = ${a*a} − ${b}.`]};
  }), ['higher']);

  f('revision-d-bounds-units', 'metres', '1.10B', n => numeric(`Convert ${n+1} metres to centimetres.`, 100*(n+1), [10*(n+1),1000*(n+1),n+1], [`1 metre = 100 centimetres, so multiply by 100.`]));
  f('revision-d-bounds-units', 'kilograms', '1.10B', n => numeric(`Convert ${n+1} kilograms to grams.`, 1000*(n+1), [100*(n+1),10*(n+1),n+1], [`1 kilogram = 1000 grams, so multiply by 1000.`]));
  f('revision-d-bounds-units', 'area', '4.9A', n => numeric(`Convert ${n+1} m² to cm².`, 10000*(n+1), [100*(n+1),1000*(n+1),100000*(n+1)], [`1 m² = 100 × 100 = 10000 cm².`]));
  f('revision-d-bounds-units', 'upper-bound', '1.8C', n => numeric(`A length is ${n+5} m to the nearest metre. What is its upper bound in metres?`, n+5.5, [n+4.5,n+5,n+6], [`Add half a metre: ${n+5} + 0.5 = ${n+5.5}.`]));

  f('revision-n-factors-sequences', 'prime-powers', '1.4D', n => { const p=primes[n-1]; return text(`Write ${4*p} as a product of prime powers.`, `2² × ${p}`, [`2³ × ${p}`,`2 × ${p}`,`2² × ${p+1}`], [`${4*p} = 4 × ${p} = 2² × ${p}; ${p} is prime.`]); });
  f('revision-n-factors-sequences', 'composite-prime-powers', '1.4D', n => {
    const p = primes[n-1];
    return text(`Write ${8*p*p} as a product of prime powers.`, `2³ × ${p}²`, [`2² × ${p}³`,`2³ × ${p}`,`2 × ${p}²`], [`Divide by 2 three times to get ${p*p}.`, `This leaves the prime ${p} twice. The product is 2³ × ${p}².`]);
  });
  f('revision-n-factors-sequences', 'sequence-next', '3.1B', n => numeric(`Find the next term: ${n}, ${n+3}, ${n+6}, ${n+9}, …`, n+12, [n+10,n+11,n+13], [`The common difference is 3; add 3 to ${n+9}.`]));
  f('revision-n-factors-sequences', 'sequence-rule', '3.1B', n => text(`Find the nth term of ${n+2}, ${n+4}, ${n+6}, ${n+8}, …`, `2n + ${n}`, [`2n + ${n+1}`,`2n + ${n+2}`,`3n + ${n}`], [`The common difference is 2. Subtract 2 from the first term to get the constant ${n}.`]));
  f('revision-n-factors-sequences', 'sequence-term', '3.1B', n => numeric(`A sequence has nth term 3n + ${n}. Find its 10th term.`, 30+n, [10+n,20+n,40+n], [`Substitute n = 10: 3 × 10 + ${n} = ${30+n}.`]));

  f('revision-p-calculator', 'brackets', '1.11A', n => numeric(`Calculate (${n+2} + 3) × 4.`, 4*(n+5), [n+14,4*(n+4),4*(n+6)], [`Calculate inside the brackets first, then multiply ${n+5} by 4.`]));
  f('revision-p-calculator', 'powers', '1.11A', n => numeric(`Calculate ${n+2}² + 3.`, (n+2)**2+3, [(n+5)**2,(n+2)**2,(n+2)**2+6], [`Square ${n+2} first, then add 3.`]));
  f('revision-p-calculator', 'fraction-bar', '1.11A', n => {
    const a = n+2, top = 4*a;
    return numeric(`Calculate (${top} − ${a}) ÷ (5 − 2).`, a, [top, top-a, a+1], [`Work inside both sets of brackets: the numerator is ${top-a} and the denominator is 3. Divide to get ${a}.`]);
  });
  f('revision-p-calculator', 'decimal-places', '1.8B', n => text(`Round ${n+1}.346 to 2 decimal places.`, `${n+1}.35`, [`${n+1}.34`,`${n+1}.36`,`${n+1}.30`], [`The third decimal digit is 6, so round the hundredths digit up.`]));
  f('revision-p-calculator','three-significant-figures','1.8B',n => {
    const value = 1000 + 100 * n + 45;
    return numeric(`Round ${value} to 3 significant figures.`,value + 5,[value - 5,value - 45,value + 55],
      [`The first three significant digits end in ${Math.floor(value / 10) % 10}. The next digit is 5, so round up to ${value + 5}.`]);
  });
  f('revision-p-calculator', 'significant-figures', '1.8B', n => numeric(`Round ${(n+10)*100+46} to 2 significant figures.`, (n+10)*100, [(n+11)*100,(n+9)*100,(n+10)*100+50], [`The third significant digit is 4, so round down to ${(n+10)*100}.`]));

  f('revision-q-index-laws', 'multiply', '2.1D', n => text(`Simplify a^${n+1} × a².`, `a^${n+3}`, [`a^${n+2}`,`a^${n+4}`,`a^${n+5}`], [`Add the indices: ${n+1} + 2 = ${n+3}.`]));
  f('revision-q-index-laws', 'divide', '2.1D', n => text(`Simplify a^${n+4} ÷ a².`, `a^${n+2}`, [`a^${n+1}`,`a^${n+3}`,`a^${n+6}`], [`Subtract the indices: ${n+4} − 2 = ${n+2}.`]));
  f('revision-q-index-laws', 'power-power', '2.1D', n => text(`Simplify (a^${n+2})³.`, `a^${3*(n+2)}`, [`a^${3*(n+2)+1}`,`a^${3*(n+2)+2}`,`a^${3*(n+2)+3}`], [`Multiply the indices: ${n+2} × 3 = ${3*(n+2)}.`]));
  f('revision-q-index-laws', 'negative', '2.1C', n => text(`Write ${n+2}⁻¹ as a positive fraction.`, fraction(1,n+2), [fraction(1,n+1),fraction(1,n+3),fraction(1,n+4)], [`A negative index means take the reciprocal: ${n+2}⁻¹ = 1/${n+2}.`]));
}
