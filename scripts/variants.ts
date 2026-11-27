import type { NumberQuestion, Question } from '../src/content/types.ts';
import { parseTemplates } from '../src/content/validate.ts';

export function expandVariants(input: unknown): Question[] {
  const questions: NumberQuestion[] = [];
  for (const t of parseTemplates(input)) {
    const add = (id: string, prompt: string, expected: number, steps: string[], answer=String(expected), formatHint='Enter an exact number or fraction without units.', allowFraction=true) => {
      questions.push({id,familyId:t.familyId,topicId:t.topicId,objectiveIds:t.objectiveIds,levelIds:t.levelIds,sourceId:t.sourceId,type:'number',prompt,expected,tolerance:0,allowFraction,formatHint,solution:{answer,steps},
        ...(t.kind === 'right-triangle' ? {images:[{src:'assets/right-triangle.svg',alt:'A right-angled triangle. The perpendicular sides are a and b. The side opposite the right angle is c. The diagram is not to scale.'}]} : {})});
    };
    switch (t.kind) {
      case 'reverse-percentage':
        for (const c of t.cases) {
          const remaining = 100-c.discountPercent;
          const expected = Math.round(c.reducedPrice*10000/remaining)/100;
          add(c.id,`An item costs £${c.reducedPrice} after a ${c.discountPercent}% discount. Find its original price in pounds, rounded to two decimal places.`,expected,
            [`The reduced price is ${remaining}% of the original price.`,`Original price = ${c.reducedPrice} × 100 ÷ ${remaining} ≈ £${expected.toFixed(2)} to the nearest penny.`],expected.toFixed(2),'Enter the price in pounds, rounded to two decimal places, without £.',false);
        }
        break;
      case 'linear-brackets':
        for (const c of t.cases) {
          const numerator = c.rightHandSide-c.factor*c.offset;
          const expected = numerator/c.factor;
          const answer = Number.isInteger(expected) ? String(expected) : `${numerator}/${c.factor}`;
          const bracket = c.offset < 0 ? `x − ${-c.offset}` : `x + ${c.offset}`;
          add(c.id,`Solve ${c.factor}(${bracket}) = ${c.rightHandSide}. Give an exact value of x; fractions are accepted.`,expected,
            [`Expand the bracket, then subtract ${c.factor*c.offset} from both sides: ${c.factor}x = ${numerator}.`,`Divide both sides by ${c.factor}: x = ${answer}.`],answer);
        }
        break;
      case 'arithmetic-sequence':
        for (const c of t.cases) {
          const expected = c.firstTerm+(c.termNumber-1)*c.difference;
          add(c.id,`An arithmetic sequence has first term ${c.firstTerm} and common difference ${c.difference}. Find term ${c.termNumber}.`,expected,
            ['Use term n = first term + (n − 1) × common difference.',`Term ${c.termNumber} = ${c.firstTerm} + (${c.termNumber} − 1) × ${c.difference} = ${expected}.`]);
        }
        break;
      case 'right-triangle':
        for (const c of t.cases) {
          const square = c.legA*c.legA+c.legB*c.legB;
          const expected = Math.sqrt(square);
          add(c.id,`The perpendicular sides of a right-angled triangle are ${c.legA} cm and ${c.legB} cm. Find the hypotenuse in cm.`,expected,
            [`Pythagoras gives c² = ${c.legA}² + ${c.legB}² = ${square}.`,`The length is positive, so c = √${square} = ${expected} cm.`]);
        }
        break;
      case 'rate':
        for (const c of t.cases) {
          const numerator = c.distanceKm*60;
          const exact = numerator/c.timeMinutes;
          const rounded = !Number.isInteger(exact);
          const answer = rounded ? exact.toFixed(2) : String(exact);
          add(c.id,`A vehicle travels ${c.distanceKm} km in ${c.timeMinutes} minutes. Calculate its average speed in km/h.${rounded ? " Give your answer to two decimal places." : ""}`,Number(answer),
            [`Time = ${c.timeMinutes}/60 hours.`,`Speed = distance ÷ time = ${c.distanceKm} × 60 ÷ ${c.timeMinutes} ${rounded ? "≈" : "="} ${answer} km/h.`],answer,"Enter the speed without units.",false);
        }
        break;
      case 'missing-mean':
        for (const c of t.cases) {
          const total = c.mean*c.count;
          const expected = total-c.knownSum;
          add(c.id,`The mean of ${c.count} numbers is ${c.mean}. The sum of ${c.count-1} of the numbers is ${c.knownSum}. Find the missing number.`,expected,
            [`Total of all ${c.count} numbers = ${c.mean} × ${c.count} = ${total}.`,`Missing number = ${total} − ${c.knownSum} = ${expected}.`]);
        }
        break;
    }
  }
  return questions;
}
