import type { CoursePack } from '../content/types.ts';
import { el, link } from './shell.ts';

export function renderCoverage(pack: CoursePack, levelId: string): HTMLElement {
  const section = el('section');
  section.append(el('h1','Syllabus links and assessment limits'),el('p','Coverage is specific to the selected level. A lesson or practice link does not certify that the material is complete or that you have mastered it.'));
  const source = link(`${pack.course.board} · ${pack.course.syllabusCode} · ${pack.course.examYear}`,pack.course.syllabusUrl); source.target = '_blank'; source.rel = 'noopener noreferrer'; section.append(source);
  const titles = {'missing':'Gaps at this level','self-check':'Self-check practice available','supported':'Interactive practice available'};
  const objectives = new Map(pack.objectives.map(objective => [objective.id,objective]));
  const rowsByStatus = {missing:[], 'self-check':[], supported:[]} as Record<keyof typeof titles,CoursePack['coverage']>;
  for (const row of pack.coverage) if (row.levelId === levelId) rowsByStatus[row.status].push(row);
  for (const status of ['missing','self-check','supported'] as const) {
    const rows = rowsByStatus[status];
    section.append(el('h2',`${titles[status]} · ${rows.length}`));
    for (const row of rows) {
      const objective = objectives.get(row.objectiveId)!;
      const card = el('article','','coverage-row'); card.append(el('h3',objective.title),el('p',objective.id,'muted'));
      const links = el('ul');
      const append = (label: string, id: string | null) => {
        const item = el('li');
        if (id === null) item.textContent = `${label} missing`;
        else item.append(link(label,`#/topic/${pack.course.id}/${encodeURIComponent(id)}`));
        links.append(item);
      };
      append('Lesson',row.materialTopicId);
      if (objective.assessment !== 'support-only') append('Interactive practice',row.practiceTopicId);
      if (objective.assessment !== 'direct' || row.selfCheckTopicId) append('Self-check practice',row.selfCheckTopicId);
      card.append(links);
      const details = el('details'); details.append(el('summary','Source reference'),el('p',objective.sourceReference)); card.append(details); section.append(card);
    }
  }
  return section;
}
