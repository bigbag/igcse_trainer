import { ixlPractice } from '../content/ixl-practice.ts';
import { el, link } from './shell.ts';

export function renderIxlPractice(): HTMLElement {
  const page = el('section');
  const back = el('p','','topic-back');
  back.append(link('← Exam revision','#/exam-revision'));
  page.append(back,el('h1','Practise with IXL'),
    el('p','Use these skills for extra practice. They do not cover the full syllabus. IXL links open in a new tab.','lead'),
    el('p','January mock priorities come from school materials and course guidance, not a confirmed mock topic list.'));
  for (const course of ixlPractice) {
    const section = el('section','','panel');
    section.append(el('h2',course.title));
    for (const [heading,groups] of [['January mock priorities',course.priorities],['More syllabus practice',course.more]] as const) {
      section.append(el('h3',heading));
      for (const group of groups) {
        const detail = el('details','','ixl-topic');
        detail.append(el('summary',group.title + (group.higher ? ' · Higher' : '')));
        if (group.note) detail.append(el('p',group.note));
        const lesson = el('p');
        lesson.append(link('Open trainer lesson',`#/topic/${course.id}/${group.lesson}${group.higher ? '/higher' : ''}`));
        const skills = el('ul');
        for (const [label,path] of group.skills) {
          const skill = link(label,`https://www.ixl.com/${path}`);
          skill.target = '_blank'; skill.rel = 'noopener noreferrer';
          const item = el('li'); item.append(skill); skills.append(item);
        }
        detail.append(lesson,skills);
        section.append(detail);
      }
    }
    const all = el('p'); all.append(link('All course topics',`#/course/${course.id}`));
    section.append(all);
    page.append(section);
  }
  return page;
}
