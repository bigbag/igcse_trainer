import { examRevision } from '../content/exam-revision.ts';
import { el, link } from './shell.ts';

export function renderExamRevision(): HTMLElement {
  const page = el('section');
  page.append(el('h1','Exam revision'),el('p','Year 11 IGCSE · 2027','lead'));
  const extra = el('p'); extra.append(link('Practise with IXL · Biology and Mathematics','#/ixl')); page.append(extra);
  for (const kind of ['mock','final'] as const) {
    const section = el('section');
    const heading = el('h2',kind === 'mock' ? 'January mock priorities' : 'Final exam syllabus');
    heading.id = `${kind}-revision`;
    section.setAttribute('aria-labelledby',heading.id);
    section.append(heading,el('p',kind === 'mock'
      ? 'Start with these topics. They come from school materials and course guidance, not a confirmed mock topic list.'
      : 'Use the official syllabus for your exam entry. These links take you to lessons in the trainer.'));
    const grid = el('div','','topic-grid');
    for (const course of examRevision) {
      const {note,links} = course[kind];
      const group = el('section','','topic-group');
      const list = el('ul');
      for (const [topicId,label] of links) {
        const item = el('li');
        item.append(link(label,`#/topic/${course.id}/${topicId}`));
        list.append(item);
      }
      group.append(el('h3',course.title),el('p',note),list);
      if (kind === 'final') {
        const resources = el('p','','actions');
        resources.append(link('All course topics',`#/course/${course.id}`),link('Official syllabus',course.syllabus));
        group.append(resources);
      }
      grid.append(group);
    }
    section.append(grid);
    page.append(section);
  }
  return page;
}
