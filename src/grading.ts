import type { Answer, CheckResult, Question } from './content/types.ts';

export function grade(question: Question, answer: Answer): CheckResult {
  if (question.type === 'multi') {
    if (!Array.isArray(answer) || !answer.length) return {kind:'invalid',message:'Select at least one option.'};
    if (new Set(answer).size !== answer.length || answer.some(id => !question.options.some(o => o.id === id))) return {kind:'invalid',message:'Select valid options once each.'};
    return {kind:'graded',correct:answer.length === question.correctOptionIds.length && question.correctOptionIds.every(id => answer.includes(id))};
  }
  if (typeof answer !== 'string' || !answer.trim()) return {kind:'invalid',message:'Enter your answer first.'};
  if (question.type === 'single') {
    if (!question.options.some(o => o.id === answer)) return {kind:'invalid',message:'Select one of the available options.'};
    return {kind:'graded',correct:answer === question.correctOptionId};
  }
  if (question.type === 'text') {
    const normalise = (text: string) => {
      const normal = text.normalize('NFC').trim().replace(/\s+/g,' ');
      return question.caseSensitive ? normal : normal.toLowerCase();
    };
    const actual = normalise(answer);
    return {kind:'graded',correct:question.accepted.some(value => normalise(value) === actual)};
  }
  const input = answer.trim().replace(/−/g,'-').replace(/,/g,'.');
  let value: number;
  // shortcut: numeric checks use JavaScript precision; use exact arithmetic for tasks above the safe-integer range.
  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)) {
    value = Number(input);
    if (value === 0 && /[1-9]/.test(input)) return {kind:'invalid',message:'This number is too small to represent. Check the requested format.'};
  }
  else {
    const fraction = question.allowFraction && input.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (!fraction) return {kind:'invalid',message:question.formatHint};
    const numerator = Number(fraction[1]), denominator = Number(fraction[2]);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return {kind:'invalid',message:question.formatHint};
    value = numerator / denominator;
  }
  if (!Number.isFinite(value)) return {kind:'invalid',message:'Enter a finite number.'};
  const error = Math.abs(value-question.expected);
  const tolerance = question.tolerance > 0 ? question.tolerance+Number.EPSILON*Math.max(1,Math.abs(value),Math.abs(question.expected)) : 0;
  return {kind:'graded',correct:error <= tolerance};
}
