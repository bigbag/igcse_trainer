import type { PracticeCount } from '../attempts.ts';
import type { Lesson } from '../content/types.ts';
import { button, el } from './shell.ts';

type StartPractice = { start:(count?:PracticeCount) => void; extended:boolean };

export function renderLesson(lesson: Lesson, levelId: string, practice?: StartPractice | { resume:() => void }): HTMLElement {
  const article = el('article','','lesson panel'); article.lang = 'en';
  article.innerHTML = lesson.html;
  const sizes: HTMLSelectElement[] = [];
  let count: PracticeCount = 10;
  function practiceControls(suffix: string, {start,extended}: StartPractice): HTMLElement {
    const action = button('Start practice',() => start(extended ? count : undefined),'primary');
    action.id = `start-practice${suffix}`;
    if (!extended) return action;
    const size = el('select');
    size.id = `practice-size${suffix}`;
    size.add(new Option('10','10')); size.add(new Option('20','20'));
    size.value = String(count); sizes.push(size);
    size.onchange = () => {
      count = size.value === '20' ? 20 : 10;
      for (const select of sizes) select.value = size.value;
    };
    const label = el('label','Questions ');
    label.append(size);
    const controls = el('div','','actions practice-controls');
    controls.append(label,action);
    return controls;
  }
  if (practice) {
    const start = 'resume' in practice ? button('Continue practice',practice.resume,'primary') : practiceControls('',practice);
    if ('resume' in practice) start.id = 'continue-practice';
    const heading = article.querySelector('h1');
    if (heading) heading.after(start);
    else article.prepend(start);
  }
  const tasks = lesson.selfChecks?.filter(task => task.levelIds.includes(levelId)) ?? [];
  if (tasks.length) article.append(el('h2','Self-check practice'),el('p','Do the task before you open the model. The trainer does not grade this work.','notice'));
  else if (!practice) article.append(el('p','Guidance only — this skill is not automatically assessed.','notice'));
  for (const task of tasks) {
    const exercise = el('section');
    exercise.innerHTML = task.taskHtml;
    const solution = el('details','','review-item');
    const model = el('div','','solution');
    model.innerHTML = `<h3>Model</h3>${task.modelHtml}<h3>Criteria</h3>${task.criteriaHtml}`;
    solution.append(el('summary','Show model and criteria'),model);
    exercise.append(solution); article.append(exercise);
  }
  for (const table of article.querySelectorAll('table')) {
    const scroll = el('div','','table-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role','region');
    scroll.setAttribute('aria-label',table.caption?.textContent?.trim() || 'Study table');
    table.before(scroll); scroll.append(table);
  }
  if (practice && 'start' in practice) article.append(practiceControls('-end',practice));
  return article;
}
