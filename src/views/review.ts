import type { Attempt, Review } from '../content/types.ts';
import { el, link } from './shell.ts';
import { renderSolution } from './solution.ts';

export function renderReview(review: Review, attempt: Attempt): HTMLElement {
  const section = el('section'); const heading = el('h1','Session review'); heading.id = 'review-heading'; heading.tabIndex = -1; section.append(heading);
  const s = review.summary; const score = el('p',`${s.correct} / ${s.total} correct · ${s.incorrect} incorrect · ${s.unanswered} unanswered`,'score'); score.id = 'score'; section.append(score,el('p','One point per correct final answer. No method marks or official-grade conversion.','muted'));
  const needsReview = new Set(review.items.filter(item => item.result?.kind !== 'graded' || !item.result.correct).map(item => item.question.topicId));
  if (needsReview.size) {
    section.append(el('h2','Topics to revisit')); const list = el('ul');
    for (const id of needsReview) {
      const row = el('li');
      const title = attempt.content.topicTitles[id];
      row.append(link(title,`#/topic/${attempt.courseId}/${id}`)); list.append(row);
    }
    section.append(list);
  }
  for (const [index,item] of review.items.entries()) {
    const details = el('details','','review-item'); const status = item.result === null ? 'Unanswered' : item.result.kind === 'graded' && item.result.correct ? 'Correct' : 'Incorrect';
    details.dataset.result = status.toLowerCase();
    details.open = status !== 'Correct';
    details.append(el('summary',`Question ${index+1} · ${status}`),renderSolution(item.question,item.answer,item.result,attempt.content.assets));
    section.append(details);
  }
  section.append(link('Back to topics',`#/course/${attempt.courseId}`)); return section;
}
