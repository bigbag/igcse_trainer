import type { Answer, CheckResult, Question } from '../content/types.ts';
import { el, image } from './shell.ts';
import { appendQuestionContext } from './question.ts';

export function renderSolution(question: Question, answer: Answer, result: CheckResult | null, assets: Readonly<Record<string,string>>): HTMLElement {
  const section = el('section','','panel solution'); section.lang = 'en';
  const status = result === null ? 'Unanswered' : result.kind === 'graded' && result.correct ? 'Correct' : 'Incorrect';
  section.dataset.result = status.toLowerCase();
  appendQuestionContext(section,question,assets);
  const heading = el('h2',status,section.dataset.result); heading.tabIndex = -1; section.append(heading);
  section.append(el('p',question.prompt,'question-prompt'));
  let display: string;
  if (question.type === 'single' || question.type === 'multi') display = (Array.isArray(answer) ? answer : answer ? [answer] : []).map(id => question.options.find(o => o.id === id)?.text ?? id).join('; ');
  else display = typeof answer === 'string' ? answer : answer.join('; ');
  const pair = el('div','','answer-pair');
  const yours = el('div'); yours.append(el('p','Your answer','muted')); const value = el('p',display.trim() ? display : 'No answer','learner-answer'); value.lang = question.answerLang ?? 'en'; yours.append(value);
  const model = el('div'); model.append(el('p','Correct answer','muted')); const expected = el('p',question.solution.answer,'model-answer'); expected.lang = question.answerLang ?? 'en'; model.append(expected); pair.append(yours,model); section.append(pair);
  if (result?.kind === 'invalid') section.append(el('p',result.message,'error'));
  section.append(el('h3','Worked solution')); const steps = el('ol'); for (const step of question.solution.steps) steps.append(el('li',step)); section.append(steps);
  if (question.solution.check) section.append(el('p',question.solution.check));
  if (question.solution.commonError) section.append(el('p',`Common mistake: ${question.solution.commonError}`,'notice'));
  for (const asset of question.solution.images ?? []) section.append(image(asset,assets));
  return section;
}
