import type { AddFamily } from './family.ts';

const calibration = [{
  src: 'assets/graphs-calibration.svg',
  alt: 'A straight line on labelled axes passes through (0, 0), (1, 2), (2, 4), (3, 6), (4, 8) and (5, 10).',
}];

export function addGraphs(add: AddFamily): void {
  const indices = Array.from({ length: 25 }, (_, i) => i + 1);
  const pair = (n: number) => [Math.floor((n - 1) / 5) + 1, (n - 1) % 5 + 1] as const;

  add('graphs', 'midpoint', ['4MA1-F-3.3E'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `Find the midpoint of (${a}, ${b}) and (${a + 4}, ${b + 6}).`, answer: `(${a + 2}, ${b + 3})`, distractors: [`(${a + 4}, ${b + 6})`, `(${a + 2}, ${b + 6})`, `(${a + 3}, ${b + 2})`], steps: [`Average each coordinate: ((${a} + ${a + 4})/2, (${b} + ${b + 6})/2) = (${a + 2}, ${b + 3}).`] };
  }));
  add('graphs', 'quadrants', ['4MA1-F-3.3B', '4MA1-F-3.3C'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `Which point is ${a} units left of the y-axis and ${b} units above the x-axis?`, answer: `(-${a}, ${b})`, distractors: [`(${a}, ${b})`, `(-${a}, -${b})`, `(${a}, -${b})`], steps: [`Left gives x = -${a}; above gives y = ${b}.`] };
  }));
  add('graphs', 'rectangle', ['4MA1-F-3.3D'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `Three vertices of a rectangle with sides parallel to the axes are (${a}, ${b}), (${a + 3}, ${b}) and (${a}, ${b + 4}). Find the fourth vertex.`, answer: `(${a + 3}, ${b + 4})`, distractors: [`(${a}, ${b + 4})`, `(${a + 4}, ${b + 3})`, `(${a + 3}, ${b})`], steps: [`The missing vertex shares x = ${a + 3} with one vertex and y = ${b + 4} with another.`] };
  }));
  add('graphs', 'graph-gradient', ['4MA1-F-3.3G'], indices.map((n) => {
    const [a, b] = pair(n);
    const x = a * 2, gradient = a + 1, rise = 2 * gradient;
    return { key: n, prompt: `A straight line on a graph passes through (${x}, ${b}) and (${x + 2}, ${b + rise}). What is its gradient?`, answer: String(gradient), distractors: [String(-gradient),String(rise),`1/${gradient}`], steps: [`Gradient = rise/run = (${b + rise} - ${b})/(${x + 2} - ${x}) = ${rise}/2 = ${gradient}.`] };
  }));
  add('graphs', 'line-points', ['4MA1-F-3.3I'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `A line has equation y = ${a}x + ${b}. What is y when x = 3?`, answer: String(3 * a + b), distractors: [String(3 * a + b + 1), String(3 * a + b + 2), String(3 * a + b - 1)], steps: [`Substitute x = 3: y = ${a} × 3 + ${b} = ${3 * a + b}.`] };
  }));

  add('higher-graphs', 'vertical-shift', ['4MA1-H-3.3B', '4MA1-H-3.3C'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `The point (${a}, ${b}) lies on y = f(x). What point corresponds to it on y = f(x) + ${b + 1}?`, answer: `(${a}, ${2 * b + 1})`, distractors: [`(${a + b + 1}, ${b})`, `(${a}, -1)`, `(${a - b - 1}, ${b})`], steps: [`Adding ${b + 1} shifts the graph up by ${b + 1}; the x-coordinate stays ${a}.`] };
  }));
  add('higher-graphs', 'horizontal-shift', ['4MA1-H-3.3B', '4MA1-H-3.3C'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `The point (${a}, ${b}) lies on y = f(x). What point corresponds to it on y = f(x - ${b + 1})?`, answer: `(${a + b + 1}, ${b})`, distractors: [`(${a - b - 1}, ${b})`, `(${a}, ${2 * b + 1})`, `(${a}, -1)`], steps: [`Replacing x by x - ${b + 1} shifts the graph right by ${b + 1}.`] };
  }));
  add('higher-graphs', 'reciprocal', ['4MA1-H-3.3A'], indices.map((n) => {
    const [a, b] = pair(n);
    const k = a * b;
    return { key: n, prompt: `A reciprocal graph is y = ${k}/x. Find y when x = ${a}.`, answer: String(b), distractors: [String(b + 1), String(b + 2), String(-b)], steps: [`Substitute x = ${a}: y = ${k}/${a} = ${b}.`] };
  }));
  add('higher-graphs', 'tangent-gradient', ['4MA1-H-3.3D'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `A tangent drawn to a curve passes through (${a}, ${b}) and (${a + 2}, ${b + 2 * (a + 1)}). Estimate the curve's gradient at the point of contact.`, answer: String(a + 1), distractors: [String(a + 2), String(a), String(2 * (a + 1))], steps: [`The tangent gradient is rise/run = ${2 * (a + 1)}/2 = ${a + 1}.`] };
  }));
  add('higher-graphs', 'intersections', ['4MA1-H-3.3E'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `The graphs y = x² and y = ${2 * a + b}x - ${a * (a + b)} intersect. One intersection has x = ${a}. What is the other x-coordinate?`, answer: String(a + b), distractors: [String(-a - b), String(a + b + 1), String(-a - b - 1)], steps: [`At an intersection, x² - ${2 * a + b}x + ${a * (a + b)} = 0. This factorises as (x - ${a})(x - ${a + b}) = 0.`] };
  }));

  add('revision-i-travel-graphs', 'read-distance', ['4MA1-F-3.3A'], indices.map((n) => {
    const [t, scale] = pair(n);
    return { key: n, prompt: `Use the graph as a distance-time graph. The horizontal reading is time in hours; each vertical unit represents ${scale} km. How far has the traveller gone after ${t} hours?`, answer: `${2 * t * scale} km`, distractors: [`${2 * t * scale + scale} km`, `${2 * t * scale + 2 * scale} km`, `${2 * t * scale + 3 * scale} km`], steps: [`At ${t} hours the vertical reading is ${2 * t}. Multiply by ${scale}: ${2 * t * scale} km.`], images: calibration };
  }));
  add('revision-i-travel-graphs', 'graph-speed', ['4MA1-F-3.3A', '4MA1-F-4.4F'], indices.map((n) => {
    const [t, scale] = pair(n);
    return { key: n, prompt: `Use the graph as a distance-time graph. The horizontal reading is time in hours; each vertical unit represents ${scale} km. Find the speed over the first ${t} hours.`, answer: `${2 * scale} km/h`, distractors: [`${scale} km/h`, `${3 * scale} km/h`, `${4 * scale} km/h`], steps: [`The distance at ${t} hours is ${2 * t} × ${scale} = ${2 * t * scale} km. Speed = ${2 * t * scale}/${t} = ${2 * scale} km/h.`], images: calibration };
  }));
  add('revision-i-travel-graphs', 'constant-speed', ['4MA1-F-4.4F'], indices.map((n) => {
    const [a, b] = pair(n);
    const speed = 10 * a, time = b + 1;
    return { key: n, prompt: `A cyclist travels at ${speed} km/h for ${time} hours at constant speed. How far does the cyclist travel?`, answer: `${speed * time} km`, distractors: [`${speed * (time + 1)} km`, `${speed * (time + 2)} km`, `${speed * (time - 1)} km`], steps: [`Distance = speed × time = ${speed} × ${time} = ${speed * time} km.`] };
  }));
  add('revision-i-travel-graphs', 'speed-time-area', ['4MA1-F-3.3A', '4MA1-F-4.4F'], indices.map((n) => {
    const [a, b] = pair(n);
    const speed = 2 * a, time = 2 * b;
    return { key: n, prompt: `A speed-time graph is a horizontal line at ${speed} m/s for ${time} seconds. What distance does it represent?`, answer: `${speed * time} m`, distractors: [`${speed * time / 2} m`, `${speed * time + 1} m`, `${speed * time + 2} m`], steps: [`Distance is the rectangular area under the graph: ${speed} × ${time} = ${speed * time} m.`] };
  }));

  add('revision-j-quadratic-graphs', 'evaluate', ['4MA1-F-3.3I'], indices.map((n) => {
    const [a, b] = pair(n);
    const y = a * a + b;
    return { key: n, prompt: `For the graph y = x² + ${b}, find the y-coordinate when x = ${a}.`, answer: String(y), distractors: [String(y + 1), String(y + 2), String(y - 1)], steps: [`Substitute x = ${a}: y = ${a}² + ${b} = ${y}.`] };
  }));
  add('revision-j-quadratic-graphs', 'roots', ['4MA1-F-3.3I'], indices.map((n) => {
    const [a, b] = pair(n);
    const right = a + b;
    return { key: n, prompt: `The graph y = (x - ${a})(x - ${right}) crosses the x-axis at x = ${a} and at which other value?`, answer: String(right), distractors: [String(-right), String(right + 1), String(right + 2)], steps: [`On the x-axis y = 0. The second factor is zero when x = ${right}.`] };
  }));
  add('revision-j-quadratic-graphs', 'symmetry', ['4MA1-F-3.3I'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `The graph y = (x - ${a})² + ${b} has a vertical axis of symmetry. What is its equation?`, answer: `x = ${a}`, distractors: [`x = -${a}`, `y = ${b}`, `x = ${a + 1}`], steps: [`The square is centred at x = ${a}, so the axis is x = ${a}.`] };
  }));
  add('revision-j-quadratic-graphs', 'turning-point', ['4MA1-F-3.3I'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `What is the minimum point of y = (x - ${a})² + ${b}?`, answer: `(${a}, ${b})`, distractors: [`(-${a}, ${b})`, `(${a}, -${b})`, `(-${a}, -${b})`], steps: [`The square is smallest when x = ${a}. Then y = ${b}.`] };
  }));

  add('revision-k-straight-lines', 'gradient', ['4MA1-F-3.3H'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `What is the gradient of y = ${a}x + ${a + b}?`, answer: String(a), distractors: [String(a + b), String(-a), String(a + b + 1)], steps: [`In y = mx + c, the coefficient m of x is the gradient, ${a}.`] };
  }));
  add('revision-k-straight-lines', 'intercept', ['4MA1-F-3.3H'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `What is the y-intercept of y = ${a}x - ${b}?`, answer: String(-b), distractors: [String(b), String(b + 1), String(-b - 1)], steps: [`At x = 0, y = ${a} × 0 - ${b} = -${b}.`] };
  }));
  add('revision-k-straight-lines', 'line-value', ['4MA1-F-3.3H'], indices.map((n) => {
    const [a, b] = pair(n);
    const y = 2 * a - b;
    return { key: n, prompt: `A line has equation y = ${a}x - ${b}. Find y when x = 2.`, answer: String(y), distractors: [String(y + 1), String(y - 1), String(y + 2)], steps: [`Substitute x = 2: y = ${a} × 2 - ${b} = ${y}.`] };
  }));
  add('revision-k-straight-lines', 'line-equation', ['4MA1-F-3.3H'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `A line has gradient ${a} and crosses the y-axis at ${b}. What is its equation?`, answer: `y = ${a}x + ${b}`, distractors: [`y = -${a}x + ${b}`, `y = ${a}x - ${b}`, `y = -${a}x - ${b}`], steps: [`Use y = mx + c with m = ${a} and c = ${b}.`] };
  }));
  add('revision-k-straight-lines', 'perpendicular', ['4MA1-H-3.3G'], indices.map((n) => {
    const [a, b] = pair(n);
    return { key: n, prompt: `A line has equation y = ${a}x + ${b}. What is the gradient of a line perpendicular to it?`, answer: `-1/${a}`, distractors: [`1/${a}`, String(a + 1), String(-a - 1)], steps: [`Perpendicular gradients multiply to -1. The required gradient is -1/${a}.`] };
  }), ['higher']);

  add('revision-r-conversion-graphs', 'read-conversion', ['4MA1-F-3.3F'], indices.map((n) => {
    const [x, scale] = pair(n);
    return { key: n, prompt: `The graph converts units A to units B. The horizontal reading is A; each vertical unit represents ${scale} B. Convert ${x} A to B.`, answer: `${2 * x * scale} B`, distractors: [`${2 * x * scale + scale} B`, `${2 * x * scale + 2 * scale} B`, `${2 * x * scale + 3 * scale} B`], steps: [`At ${x} on the horizontal axis, read ${2 * x} vertically. This represents ${2 * x} × ${scale} = ${2 * x * scale} B.`], images: calibration };
  }));
  add('revision-r-conversion-graphs', 'reverse-conversion', ['4MA1-F-3.3F'], indices.map((n) => {
    const [x, scale] = pair(n);
    return { key: n, prompt: `The graph converts units A to units B. The horizontal reading is A; each vertical unit represents ${scale} B. Convert ${2 * x * scale} B to A.`, answer: `${x} A`, distractors: [`${x + 1} A`, `${x + 2} A`, `${x + 3} A`], steps: [`${2 * x * scale} B gives a vertical reading of ${2 * x}. Read across to the line and down to get ${x} A.`], images: calibration };
  }));
  add('revision-r-conversion-graphs', 'rate-conversion', ['4MA1-F-3.3F'], indices.map((n) => {
    const [a, b] = pair(n);
    const rate = a + 1;
    return { key: n, prompt: `A conversion line passes through (0, 0) and (${b}, ${rate * b}), with A on the horizontal axis and B on the vertical axis. How many B equal 1 A?`, answer: `${rate} B`, distractors: [`${rate + 1} B`, `${rate + 2} B`, `${rate + 3} B`], steps: [`The rate is the gradient: ${rate * b}/${b} = ${rate} B per A.`] };
  }));
  add('revision-r-conversion-graphs', 'currency', ['4MA1-F-3.3F'], indices.map((n) => {
    const [a, b] = pair(n);
    const rate = a + 1, pounds = 10 * b;
    return { key: n, prompt: `A straight-line currency graph shows £1 = ${rate} dollars. How many dollars are equivalent to £${pounds}?`, answer: `${rate * pounds} dollars`, distractors: [`${(rate + 1) * pounds} dollars`, `${(rate + 2) * pounds} dollars`, `${(rate + 3) * pounds} dollars`], steps: [`Multiply the amount in pounds by the rate: ${pounds} × ${rate} = ${rate * pounds} dollars.`] };
  }));
}
