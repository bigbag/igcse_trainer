import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Language, Progress, Question, Topic } from '../src/content/types.ts';
import { isQuestion } from '../src/content/validate.ts';
import { groupedPracticeKind, selectGroupedPractice } from '../src/grouped-practice.ts';

const record = (value: unknown): value is Record<string,unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const slug = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const normalize = (value: string) => value.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();

type GroupedCourse = 'spanish' | 'english';
const passageLanguage = (course: GroupedCourse): Language => course === 'spanish' ? 'es' : 'en';

export async function loadGroupedPractice(directory: string, courseId: GroupedCourse, topics: readonly Topic[]): Promise<Question[]> {
  const language = passageLanguage(courseId);
  const banks = await Promise.all(topics.filter(topic => topic.assessment === 'direct' && groupedPracticeKind(courseId,topic.id)).map(async topic => {
    const file = join(directory,'practice',topic.id+'.json');
    const bank: unknown = JSON.parse(await readFile(file,'utf8'));
    if (!record(bank) || !Array.isArray(bank.questions) || !Array.isArray(bank.passages)) throw new Error(`${file}: Expected questions and passages.`);
    const questions: Question[] = [];
    const passages = new Set<string>();
    function add(items: unknown[], passage?: {passageId:string;context:string;contextLang:Language}): void {
      for (const item of items) {
        if (!record(item) || ['passageId','topicId','levelIds','sourceId'].some(key => Object.hasOwn(item,key)) || (passage && ('context' in item || 'contextLang' in item))) {
          throw new Error(`${file}: Invalid question metadata.`);
        }
        const question = {...item,topicId:topic.id,levelIds:['standard'],sourceId:`${language}-original`,...passage};
        if (!isQuestion(question)) throw new Error(`${file}: Invalid question ${item.id}.`);
        questions.push(question);
      }
    }
    add(bank.questions);
    for (const passage of bank.passages) {
      if (!record(passage) || !slug(passage.id) || passages.has(passage.id) || typeof passage.context !== 'string' || !passage.context.trim()
          || !Array.isArray(passage.questions) || passage.questions.length < 2 || passage.questions.length > 4) throw new Error(`${file}: Invalid or duplicate passage.`);
      passages.add(passage.id);
      add(passage.questions,{passageId:`${language}-y11-${topic.id}-${passage.id}`,context:passage.context,contextLang:language});
    }
    return questions;
  }));
  return banks.flat();
}

export function validateGroupedPracticePools(courseId: GroupedCourse, topics: readonly Topic[], questions: readonly Question[]): void {
  const progress: Progress = {results:{},lastVariantByFamily:{}};
  const byTopic = new Map<string,Question[]>();
  const groups = new Map<string,Question[]>();
  for (const q of questions) {
    const pool = byTopic.get(q.topicId);
    if (pool) pool.push(q); else byTopic.set(q.topicId,[q]);
    if (!q.passageId) continue;
    const group = groups.get(q.passageId);
    if (group) group.push(q); else groups.set(q.passageId,[q]);
  }
  for (const [id,group] of groups) {
    const first = group[0];
    if (!groupedPracticeKind(courseId,first.topicId) || group.length < 2 || group.length > 4 || group.some(q => q.topicId !== first.topicId || !q.context || q.context !== first.context || q.contextLang !== passageLanguage(courseId) || q.levelIds.join() !== first.levelIds.join())) {
      throw new Error(`${id}: Inconsistent reading group.`);
    }
  }
  for (const topic of topics) {
    const pool = byTopic.get(topic.id) ?? [];
    if (topic.assessment === 'support-only') {
      if (pool.length) throw new Error(`${topic.id}: A support-only topic cannot have scored questions.`);
      continue;
    }
    const kind = groupedPracticeKind(courseId,topic.id);
    if (!kind) continue;
    for (const levelId of topic.levelIds) {
      const eligible = pool.filter(q => q.levelIds.includes(levelId));
      const stimuli = new Set<string>();
      const passages = new Set<string>();
      for (const q of eligible) {
        const stimulus = normalize([q.context,q.prompt,...q.images?.map(i => i.src) ?? []].join(' '));
        if (stimuli.has(stimulus)) throw new Error(`${topic.id}/${levelId}: Duplicate stimulus in ${q.id}.`);
        stimuli.add(stimulus);
        if (q.passageId) passages.add(normalize(q.context!));
      }
      if (stimuli.size < 20) throw new Error(`${topic.id}/${levelId}: Needs 20 distinct questions; found ${stimuli.size}.`);
      const requirePassage = kind === 'passage';
      if (requirePassage && passages.size < 2) throw new Error(`${topic.id}/${levelId}: Needs two distinct reading passages.`);
      for (const count of [10,20] as const) if (!selectGroupedPractice(eligible,count,requirePassage,progress,() => 0)) {
        throw new Error(`${topic.id}/${levelId}: Cannot select ${count} questions with whole passages.`);
      }
    }
  }
}
