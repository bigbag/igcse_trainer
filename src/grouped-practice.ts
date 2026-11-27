import type { PracticeCount } from './attempts.ts';
import type { CourseId, Progress, Question } from './content/types.ts';

const spanishLongReadingTopics = new Set([
  'everyday-activities','personal-social-life','world-around-us','education-and-work','international-world',
  'reading','paper-2-factual-texts','paper-2-listings-and-articles',
]);
const englishLongReadingTopics = new Set([
  'close-reading','inference','summary','writers-effects','evaluation',
  'paper-1-comprehension','paper-1-summary-and-attitude','paper-1-language-and-response',
]);
const englishOpenTopics = new Set(['audience','accuracy','structure']);

export function groupedPracticeKind(courseId: CourseId, topicId: string): 'passage' | 'open' | undefined {
  if (courseId === 'spanish') return spanishLongReadingTopics.has(topicId) ? 'passage' : 'open';
  if (courseId === 'english') {
    if (englishLongReadingTopics.has(topicId)) return 'passage';
    if (englishOpenTopics.has(topicId)) return 'open';
  }
}

interface Selection { score: number; unit: Question[]; previous: Selection | null }

export function selectGroupedPractice(questions: readonly Question[], count: PracticeCount, requirePassage: boolean, progress: Progress, random: () => number): Question[] | null {
  const units: Question[][] = [];
  const passages = new Map<string,Question[]>();
  for (const q of questions) {
    const group = q.passageId && passages.get(q.passageId);
    if (group) group.push(q);
    else {
      const unit = [q];
      units.push(unit);
      if (q.passageId) passages.set(q.passageId,unit);
    }
  }
  for (let i=units.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1));
    [units[i],units[j]] = [units[j],units[i]];
  }

  const best: [Selection?, Selection?][] = Array.from({length:count+1},() => []);
  best[0][0] = {score:0,unit:[],previous:null};
  for (const unit of units) {
    let score = 0;
    // One unseen question outweighs any number of past mistakes in this session.
    for (const q of unit) {
      const result = progress.results[q.id];
      score += !result ? count+1 : result.correct ? 0 : 1;
    }
    for (let size=count-unit.length; size>=0; size--) for (const grouped of [0,1] as const) {
      const previous = best[size][grouped];
      if (!previous) continue;
      const next = best[size+unit.length];
      const state = unit[0].passageId ? 1 : grouped;
      const total = previous.score+score;
      if (!next[state] || total > next[state].score) next[state] = {score:total,unit,previous};
    }
  }
  const [ungrouped,grouped] = best[count];
  let winner = requirePassage || (grouped && (!ungrouped || grouped.score >= ungrouped.score)) ? grouped : ungrouped;
  if (!winner) return null;
  const chosen = new Array<Question>(count);
  let end: number = count;
  while (winner.previous) {
    end -= winner.unit.length;
    for (const [i,q] of winner.unit.entries()) chosen[end+i] = q;
    winner = winner.previous;
  }
  return chosen;
}
