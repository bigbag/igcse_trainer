import type { AddFamily } from './family.ts';

export function addGeometry(add: AddFamily): void {
  const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
  const rounded = (n: number) => n.toFixed(2);
  const figures = new Map([
    ['arc-length',{src:'assets/sector.svg',alt:'Radii OA and OB bound the shaded minor sector.'}],
    ['sector-area',{src:'assets/sector.svg',alt:'Radii OA and OB bound the shaded minor sector.'}],
    ['inscribed-circle',{src:'assets/incircle.svg',alt:'A circle touches the three sides of a right triangle. Its radius r is shown.'}],
    ['circumscribed-circle',{src:'assets/circumcircle.svg',alt:'A right triangle has all three vertices on a circle. Its hypotenuse joins B and C.'}],
    ['cylinder-volume',{src:'assets/cylinder.svg',alt:'A cylinder has radius r and perpendicular height h.'}],
    ['cylinder-surface',{src:'assets/cylinder.svg',alt:'A cylinder has radius r and perpendicular height h.'}],
  ]);
  const rightTriangle = {src:'assets/geometry-right-triangle.svg',alt:'Triangle ABC has a right angle at A. The diagram is not drawn to scale.'};
  const numeric = (
    topic: string, family: string, objective: string, make: (n: number) => [string, number, string], higher = false,
  ) => add(topic, family, [objective], numbers.map((n) => {
    const [prompt, result, calculation] = make(n);
    const display = prompt.includes('2 decimal places') ? rounded : String;
    const figure = topic === 'trigonometry' || family === 'pythagoras' ? rightTriangle : figures.get(family);
    return {
      key: n, prompt, answer: display(result),
      distractors: [1, 2, 3].map(offset => display(result + offset)),
      steps: [calculation],
      images: figure ? [figure] : undefined,
    };
  }), higher ? ['higher'] : undefined);

  numeric('geometry', 'straight-line', '4MA1-F-4.1B', n => [`Two adjacent angles on a straight line are ${n + 35}° and x°. Find x in degrees.`, 145 - n, `Angles on a straight line sum to 180°, so x = 180 − ${n + 35} = ${145 - n}°.`]);
  numeric('geometry', 'triangle-angle', '4MA1-F-4.1C', n => [`A triangle has angles ${n + 20}° and 60°. Find the third angle in degrees.`, 100 - n, `A triangle has angle sum 180°, so the third angle is 180 − ${n + 20} − 60 = ${100 - n}°.`]);
  numeric('geometry', 'isosceles-angle', '4MA1-F-4.1C', n => [`An isosceles triangle has a vertex angle of ${2 * n + 20}°. Find either equal base angle in degrees.`, 80 - n, `The base angles are equal, so each is (180 − ${2 * n + 20}) ÷ 2 = ${80 - n}°.`]);
  numeric('geometry', 'pythagoras', '4MA1-F-4.8A', n => [`Triangle ABC is right-angled at A, with AC = ${3 * n} cm and AB = ${4 * n} cm. Find BC in cm.`, 5 * n, `The hypotenuse is √((${3 * n})² + (${4 * n})²) = ${5 * n} cm.`]);

  numeric('polygons', 'interior-sum', '4MA1-F-4.2E', n => [`Find the sum of the interior angles, in degrees, of a polygon with ${n + 3} sides.`, 180 * (n + 1), `The sum is (number of sides − 2) × 180 = ${n + 1} × 180 = ${180 * (n + 1)}°.`]);
  numeric('polygons', 'exterior-angle', '4MA1-F-4.2D', n => [`A regular ${n + 3}-sided polygon has exterior angle x°. Find x to 2 decimal places.`, 360 / (n + 3), `The exterior angles sum to 360°, so x = 360 ÷ ${n + 3} = ${rounded(360 / (n + 3))}° to 2 decimal places.`]);
  numeric('polygons', 'diagonal-triangles', '4MA1-F-4.2E', n => [`A convex ${n + 3}-sided polygon is divided into triangles by drawing all diagonals from one vertex. How many triangles are formed?`, n + 1, `A polygon with ${n + 3} sides gives ${n + 3} − 2 = ${n + 1} triangles.`]);
  numeric('polygons', 'interior-from-exterior', '4MA1-F-4.2E', n => [`An interior angle of a polygon and its adjacent exterior angle form a straight line. The exterior angle is ${n + 30}°. Find the interior angle in degrees.`, 150 - n, `The angles add to 180°, so the interior angle is 180 − ${n + 30} = ${150 - n}°.`]);

  numeric('measurement', 'scale-interval', '4MA1-F-4.4A', n => [`A scale runs from 0 to ${5 * (n + 1)} in 5 equal intervals. What is the value of one interval?`, n + 1, `Divide the difference by 5: ${5 * (n + 1)} ÷ 5 = ${n + 1}.`]);
  numeric('measurement', 'scale-reading', '4MA1-F-4.4A', n => [`A scale has marks every 2 units. The first mark is ${n * 10}. What is the reading at the third mark after it?`, n * 10 + 6, `Three intervals add 3 × 2 = 6, giving ${n * 10 + 6}.`]);
  numeric('measurement', 'estimate-length', '4MA1-F-4.4C', n => [`A strip is about ${n + 5} cm long. Estimate the length in cm of 3 such strips placed end to end.`, 3 * (n + 5), `Multiply the estimate by 3: ${n + 5} × 3 = ${3 * (n + 5)} cm.`]);
  numeric('measurement', 'estimate-mass', '4MA1-F-4.4C', n => [`A packet has an estimated mass of ${n + 10} g. Estimate the total mass in g of 4 packets.`, 4 * (n + 10), `Multiply the estimated mass by 4: ${n + 10} × 4 = ${4 * (n + 10)} g.`]);

  numeric('constructions', 'map-to-real', '4MA1-F-4.5C', n => [`A map uses 1 cm for 5 km. Two points are ${n} cm apart on the map. Find their actual distance in km.`, 5 * n, `Multiply the map distance by 5: ${n} × 5 = ${5 * n} km.`]);
  numeric('constructions', 'real-to-map', '4MA1-F-4.5C', n => [`A scale drawing uses 1 cm for 4 m. A wall is ${4 * n} m long. How long is it on the drawing, in cm?`, n, `Divide the actual length by 4: ${4 * n} ÷ 4 = ${n} cm.`]);
  numeric('constructions', 'scale-area', '4MA1-F-4.5C', n => [`A rectangular field measures ${n} cm by 2 cm on a map. The scale is 1 cm to 5 km. What is the actual area in km²?`, 50 * n, `The actual side lengths are ${5 * n} km and 10 km. Their product is ${50 * n} km².`]);
  numeric('constructions', 'scale-perimeter', '4MA1-F-4.5C', n => [`A rectangular garden measures ${n} cm by 3 cm on a scale drawing. Every centimetre represents 2 m. What is the actual perimeter in metres?`, 4 * (n + 3), `Its side lengths are ${2 * n} m and 6 m. The perimeter is 2(${2 * n} + 6) = ${4 * (n + 3)} m.`]);

  numeric('circle-geometry', 'diameter', '4MA1-F-4.6A', n => [`A circle has radius ${n + 2} cm. Find its diameter in cm.`, 2 * (n + 2), `The diameter is twice the radius: 2 × ${n + 2} = ${2 * (n + 2)} cm.`]);
  numeric('circle-geometry', 'radius', '4MA1-F-4.6A', n => [`A circle has diameter ${2 * n + 10} cm. Find its radius in cm.`, n + 5, `The radius is half the diameter: ${2 * n + 10} ÷ 2 = ${n + 5} cm.`]);
  numeric('circle-geometry', 'chord-midpoint', '4MA1-F-4.6B', n => [`A perpendicular from the centre of a circle to a chord meets the chord at M. The chord is ${2 * n + 8} cm long. Find the distance in cm from M to either end of the chord.`, n + 4, `The perpendicular from the centre bisects the chord, so the distance is ${2 * n + 8} ÷ 2 = ${n + 4} cm.`]);
  numeric('circle-geometry', 'equal-tangents', '4MA1-F-4.6B', n => [`Two tangents from the same external point touch a circle at A and B. The length to A is ${n + 5} cm. Find the length to B in cm.`, n + 5, `Tangents from the same external point are equal, so the length is ${n + 5} cm.`]);
  numeric('circle-geometry', 'arc-length', '4MA1-H-4.9A', n => [`A sector has radius ${n + 2} cm and angle 90°. Find its arc length in cm, to 2 decimal places.`, Math.PI * (n + 2) / 2, `Arc length = 90/360 × 2π × ${n + 2} = ${rounded(Math.PI * (n + 2) / 2)} cm to 2 decimal places.`], true);
  numeric('circle-geometry', 'sector-area', '4MA1-H-4.9A', n => [`A sector has radius ${n + 2} cm and angle 90°. Find its area in cm², to 2 decimal places.`, Math.PI * (n + 2) ** 2 / 4, `Area = 90/360 × π × ${n + 2}² = ${rounded(Math.PI * (n + 2) ** 2 / 4)} cm² to 2 decimal places.`], true);
  numeric('circle-geometry', 'cyclic-opposite', '4MA1-H-4.6B', n => [`One angle of a cyclic quadrilateral is ${n + 60}°. Find its opposite angle in degrees.`, 120 - n, `Opposite angles of a cyclic quadrilateral sum to 180°, so the answer is 180 − ${n + 60} = ${120 - n}°.`], true);
  numeric('circle-geometry', 'centre-and-circumference', '4MA1-H-4.6C', n => [`An angle at the centre of a circle is ${2 * n + 40}°. Find the angle in degrees at the circumference subtended by the same arc.`, n + 20, `The angle at the circumference is half the angle at the centre: ${2 * n + 40} ÷ 2 = ${n + 20}°.`], true);
  numeric('circle-geometry', 'inscribed-circle', '4MA1-H-4.6C', n => [`A circle is inscribed in a right triangle with sides ${3 * n}, ${4 * n} and ${5 * n} cm. Find the circle's radius in cm.`, n, `The area is ½ × ${3 * n} × ${4 * n} = ${6 * n * n} cm². It is also radius × semiperimeter, so r = ${6 * n * n} ÷ ${6 * n} = ${n} cm.`], true);
  numeric('circle-geometry', 'circumscribed-circle', '4MA1-H-4.6C', n => [`A circle passes through all three vertices of a right triangle whose hypotenuse is ${2 * n + 10} cm. Find the radius of the circle in cm.`, n + 5, `The hypotenuse is a diameter of the circumcircle, so the radius is ${2 * n + 10} ÷ 2 = ${n + 5} cm.`], true);

  numeric('mensuration', 'rectangle-perimeter', '4MA1-F-4.9B', n => [`A rectangle is ${n + 3} cm long and ${n + 1} cm wide. Find its perimeter in cm.`, 4 * n + 8, `Perimeter = 2(${n + 3} + ${n + 1}) = ${4 * n + 8} cm.`]);
  numeric('mensuration', 'trapezium-area', '4MA1-F-4.9D', n => [`A trapezium has parallel sides ${n + 2} cm and ${n + 6} cm, and perpendicular height 4 cm. Find its area in cm².`, 4 * n + 16, `Area = ½(${n + 2} + ${n + 6}) × 4 = ${4 * n + 16} cm².`]);
  numeric('mensuration', 'circle-area', '4MA1-F-4.9E', n => [`A circle has radius ${n + 1} cm. Find its area in cm², to 2 decimal places.`, Math.PI * (n + 1) ** 2, `Area = πr² = π × ${n + 1}² = ${rounded(Math.PI * (n + 1) ** 2)} cm² to 2 decimal places.`]);
  numeric('mensuration', 'cuboid-volume', '4MA1-F-4.10E', n => [`A cuboid measures ${n + 1} cm by 3 cm by 4 cm. Find its volume in cm³.`, 12 * (n + 1), `Volume = length × width × height = ${n + 1} × 3 × 4 = ${12 * (n + 1)} cm³.`]);
  numeric('mensuration', 'cuboid-surface', '4MA1-F-4.10C', n => [`A cuboid measures ${n + 1} cm by 3 cm by 4 cm. Find its total surface area in cm².`, 14 * (n + 1) + 24, `Area = 2(lw + lh + wh) = 2(3 × ${n + 1} + 4 × ${n + 1} + 12) = ${14 * (n + 1) + 24} cm².`]);
  numeric('mensuration', 'circle-circumference', '4MA1-F-4.9E', n => [`A circle has radius ${n + 1} cm. Find its circumference in cm, to 2 decimal places.`, 2 * Math.PI * (n + 1), `Circumference = 2πr = 2π × ${n + 1} = ${rounded(2 * Math.PI * (n + 1))} cm to 2 decimal places.`]);
  numeric('mensuration', 'cylinder-volume', '4MA1-F-4.10E', n => [`A cylinder has radius ${n + 1} cm and height 3 cm. Find its volume in cm³, to 2 decimal places.`, 3 * Math.PI * (n + 1) ** 2, `Volume = πr²h = π × ${n + 1}² × 3 = ${rounded(3 * Math.PI * (n + 1) ** 2)} cm³ to 2 decimal places.`]);
  numeric('mensuration', 'cylinder-surface', '4MA1-F-4.10D', n => [`A closed cylinder has radius ${n + 1} cm and height 4 cm. Find its total surface area in cm², to 2 decimal places.`, 2 * Math.PI * (n + 1) * (n + 5), `Total area = 2πr² + 2πrh = 2π × ${n + 1} × (${n + 1} + 4) = ${rounded(2 * Math.PI * (n + 1) * (n + 5))} cm² to 2 decimal places.`]);

  numeric('trigonometry', 'sine-opposite', '4MA1-F-4.8B', n => [`Triangle ABC is right-angled at A. BC = ${2 * n + 10} cm and angle B = 30°. Find AC in cm.`, n + 5, `Opposite = hypotenuse × sin 30° = ${2 * n + 10} × ½ = ${n + 5} cm.`]);
  numeric('trigonometry', 'cosine-adjacent', '4MA1-F-4.8B', n => [`Triangle ABC is right-angled at A. BC = ${2 * n + 10} cm and angle B = 60°. Find AB in cm.`, n + 5, `Adjacent = hypotenuse × cos 60° = ${2 * n + 10} × ½ = ${n + 5} cm.`]);
  numeric('trigonometry', 'tangent-opposite', '4MA1-F-4.8C', n => [`Triangle ABC is right-angled at A. Angle B = 45° and AB = ${n + 3} cm. Find AC in cm.`, n + 3, `tan 45° = opposite ÷ adjacent = 1, so the opposite side is ${n + 3} cm.`]);
  numeric('trigonometry', 'sine-hypotenuse', '4MA1-F-4.8C', n => [`Triangle ABC is right-angled at A. Angle B = 30° and AC = ${n + 2} cm. Find BC in cm.`, 2 * (n + 2), `sin 30° = opposite ÷ hypotenuse = ½, so the hypotenuse is 2 × ${n + 2} = ${2 * (n + 2)} cm.`]);

  numeric('higher-triangles', 'sine-rule', '4MA1-H-4.8C', n => [`In triangle ABC, A = 30°, B = 45°, and side a opposite A is ${n + 2} cm. Find side b opposite B in cm, to 2 decimal places.`, (n + 2) * Math.sqrt(2), `By the sine rule, b = ${n + 2} sin 45° / sin 30° = ${rounded((n + 2) * Math.sqrt(2))} cm to 2 decimal places.`], true);
  numeric('higher-triangles', 'cosine-rule', '4MA1-H-4.8C', n => [`Two sides of a triangle are ${n + 2} cm and ${n + 3} cm, with included angle 60°. Find the third side in cm, to 2 decimal places.`, Math.sqrt((n + 2) ** 2 + (n + 3) ** 2 - (n + 2) * (n + 3)), `The cosine rule gives c² = ${n + 2}² + ${n + 3}² − 2(${n + 2})(${n + 3}) cos 60°. Hence c = ${rounded(Math.sqrt((n + 2) ** 2 + (n + 3) ** 2 - (n + 2) * (n + 3)))} cm to 2 decimal places.`], true);
  numeric('higher-triangles', 'included-angle-area', '4MA1-H-4.8E', n => [`Two sides of a triangle are ${n + 2} cm and 4 cm, with included angle 30°. Find its area in cm².`, n + 2, `Area = ½ab sin C = ½ × ${n + 2} × 4 × ½ = ${n + 2} cm².`], true);
  numeric('higher-triangles', 'space-diagonal', '4MA1-H-4.8D', n => [`A cuboid has side lengths ${n + 1}, ${n + 2} and ${n + 3} cm. Find its space diagonal in cm, to 2 decimal places.`, Math.sqrt((n + 1) ** 2 + (n + 2) ** 2 + (n + 3) ** 2), `Apply Pythagoras twice: d = √(${n + 1}² + ${n + 2}² + ${n + 3}²) = ${rounded(Math.sqrt((n + 1) ** 2 + (n + 2) ** 2 + (n + 3) ** 2))} cm to 2 decimal places.`], true);

  numeric('bearings', 'reverse-east', '4MA1-F-4.4D', n => [`The bearing of B from A is ${String(n + 30).padStart(3, '0')}°. Give the numerical value in degrees of the bearing of A from B.`, n + 210, `The reverse bearing differs by 180°: ${n + 30} + 180 = ${n + 210}°.`]);
  numeric('bearings', 'reverse-west', '4MA1-F-4.4D', n => [`The bearing of B from A is ${n + 200}°. Give the numerical value in degrees of the bearing of A from B.`, n + 20, `Subtract 180° for the reverse bearing: ${n + 200} − 180 = ${n + 20}°, written as ${String(n + 20).padStart(3, '0')}°.`]);
  numeric('bearings', 'east-of-north', '4MA1-F-4.4D', n => [`A direction is ${n + 10}° east of north. Give the numerical value in degrees of its three-figure bearing.`, n + 10, `Bearings are measured clockwise from north, giving ${String(n + 10).padStart(3, '0')}°.`]);
  numeric('bearings', 'west-of-north', '4MA1-F-4.4D', n => [`A direction is ${n + 10}° west of north. Find its three-figure bearing in degrees.`, 350 - n, `Measure clockwise from north: 360 − ${n + 10} = ${350 - n}°.`]);

  numeric('symmetry', 'regular-lines', '4MA1-F-4.3A', n => [`How many lines of symmetry does a regular polygon with ${n + 3} sides have?`, n + 3, `A regular ${n + 3}-gon has one line of symmetry for each side, so it has ${n + 3}.`]);
  numeric('symmetry', 'regular-order', '4MA1-F-4.3A', n => [`What is the order of rotational symmetry of a regular ${n + 3}-sided polygon?`, n + 3, `It maps onto itself ${n + 3} times in a full turn, so its order is ${n + 3}.`]);
  numeric('symmetry', 'regular-turn', '4MA1-F-4.3A', n => [`Find the smallest positive angle of rotation, in degrees, that maps a regular ${n + 3}-sided polygon onto itself. Give your answer to 2 decimal places.`, 360 / (n + 3), `Divide a full turn by the order: 360 ÷ ${n + 3} = ${rounded(360 / (n + 3))}° to 2 decimal places.`]);
  numeric('symmetry', 'turn-from-order', '4MA1-F-4.3A', n => [`A shape's smallest positive angle of rotational symmetry is exactly (360/${n + 3})°. Find the order of rotational symmetry.`, n + 3, `The order is 360 ÷ (360/${n + 3}) = ${n + 3}.`]);

  numeric('transformations', 'translate-x', '4MA1-F-5.2G', n => [`Point P is (${n}, 4). It is translated by vector (3, −2). Find the x-coordinate of its image.`, n + 3, `Add the horizontal component: ${n} + 3 = ${n + 3}.`]);
  numeric('transformations', 'translate-y', '4MA1-F-5.2H', n => [`Point P is (4, ${n}). It is translated by vector (−2, 5). Find the y-coordinate of its image.`, n + 5, `Add the vertical component: ${n} + 5 = ${n + 5}.`]);
  numeric('transformations', 'reflect-vertical', '4MA1-F-5.2E', n => [`Point P is (${n}, 3). Reflect P in the y-axis. Find the x-coordinate of its image.`, -n, `Reflection in the y-axis changes x to −x, so the image has x-coordinate ${-n}.`]);
  numeric('transformations', 'reflect-horizontal', '4MA1-F-5.2E', n => [`Point P is (3, ${n}). Reflect P in the x-axis. Find the y-coordinate of its image.`, -n, `Reflection in the x-axis changes y to −y, so the image has y-coordinate ${-n}.`]);

  numeric('revision-l-transformations', 'rotate-quarter-x', '4MA1-F-5.2B', n => [`Rotate (3, ${n}) 90° anticlockwise about the origin. Find the x-coordinate of the image.`, -n, `A 90° anticlockwise rotation sends (x, y) to (−y, x), so the x-coordinate is ${-n}.`]);
  numeric('revision-l-transformations', 'rotate-quarter-y', '4MA1-F-5.2B', n => [`Rotate (${n}, 3) 90° clockwise about the origin. Find the y-coordinate of the image.`, -n, `A 90° clockwise rotation sends (x, y) to (y, −x), so the y-coordinate is ${-n}.`]);
  numeric('revision-l-transformations', 'enlarge-coordinate', '4MA1-F-5.2L', n => [`Enlarge (${n}, 4) by scale factor 3 about the origin. Find the x-coordinate of the image.`, 3 * n, `Multiply both coordinates by 3; the image x-coordinate is ${n} × 3 = ${3 * n}.`]);
  numeric('revision-l-transformations', 'enlarge-length', '4MA1-F-5.2J', n => [`A shape is enlarged by scale factor 4. A side originally measures ${n + 2} cm. Find the corresponding image length in cm.`, 4 * (n + 2), `Multiply the original length by the scale factor: ${n + 2} × 4 = ${4 * (n + 2)} cm.`]);

  numeric('vectors', 'add-horizontal', '4MA1-H-5.1D', n => [`Vectors a = (${n}, 3) and b = (4, −2). Find the first component of a + b.`, n + 4, `Add corresponding components: the first component is ${n} + 4 = ${n + 4}.`], true);
  numeric('vectors', 'subtract-vertical', '4MA1-H-5.1D', n => [`Vectors a = (3, ${n}) and b = (−2, 4). Find the second component of a − b.`, n - 4, `Subtract corresponding components: the second component is ${n} − 4 = ${n - 4}.`], true);
  numeric('vectors', 'scalar-product', '4MA1-H-5.1C', n => [`Vector a = (${n}, 2). Find the first component of 3a.`, 3 * n, `Multiply each component by 3: the first component is 3 × ${n} = ${3 * n}.`], true);
  numeric('vectors', 'magnitude', '4MA1-H-5.1E', n => [`Find the magnitude of the vector (${3 * n}, ${4 * n}).`, 5 * n, `The magnitude is √((${3 * n})² + (${4 * n})²) = ${5 * n}.`], true);
}
