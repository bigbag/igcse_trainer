import type { Question, Topic } from '../../src/content/types.ts';
import { addAlgebra } from './algebra.ts';
import { addData } from './data.ts';
import { addGeometry } from './geometry.ts';
import { addGraphs } from './graphs.ts';
import { addNumber } from './number.ts';
import type { AddFamily } from './family.ts';

function normalise(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g,' ');
}

function stimulus(q: Question): string {
  return normalise([q.context,q.prompt,...q.images?.map(image => image.alt) ?? []].join(' '));
}

export function expandMathPractice(topics: readonly Topic[]): Question[] {
  const byId = new Map(topics.map(topic => [topic.id,topic]));
  const questions: Question[] = [];
  const errors: string[] = [];
  const ids = new Set<string>();
  const add: AddFamily = (topicId,family,objectives,cases,levels) => {
    const topic = byId.get(topicId);
    if (topic?.assessment !== 'direct') throw new Error(`Unknown interactive Mathematics topic: ${topicId}`);
    const objectiveIds = [...objectives];
    const levelIds = [...levels ?? topic.levelIds];
    const familyId = `math-bank-${topicId}-${family}`;
    for (const variant of cases) {
      const id = `${familyId}-${variant.key}`;
      if (ids.has(id)) errors.push(`${id}: duplicate variant ID`);
      ids.add(id);
      const answers = [variant.answer,...variant.alsoCorrect ?? []];
      const choices = [...answers,...variant.distractors];
      if (new Set(choices.map(normalise)).size !== choices.length || !variant.distractors.length) errors.push(`${id}: duplicate or missing choices (${choices.join(' | ')})`);
      const options = choices.map((text,i) => ({id:`option-${i+1}`,text}));
      const base = {
        id,familyId,topicId,objectiveIds,levelIds,sourceId:'math-original',options,
        prompt:variant.prompt,context:variant.context,images:variant.images,
        solution:{answer:answers.join('; '),steps:variant.steps},
      };
      questions.push(answers.length === 1
        ? {...base,type:'single',correctOptionId:options[0].id}
        : {...base,type:'multi',correctOptionIds:options.slice(0,answers.length).map(option => option.id)});
    }
  };
  addNumber(add); addAlgebra(add); addGraphs(add); addGeometry(add); addData(add);
  if (errors.length) throw new Error(errors.join('\n'));
  return questions;
}

export function validateMathPracticePools(topics: readonly Topic[], questions: readonly Question[]): void {
  const pools = new Map<string,{stimuli:Set<string>;families:Set<string>}>();
  const errors: string[] = [];
  for (const q of questions) {
    const item = stimulus(q);
    for (const level of q.levelIds) {
      const key = `${q.topicId}/${level}`;
      let pool = pools.get(key);
      if (!pool) { pool = {stimuli:new Set(),families:new Set()}; pools.set(key,pool); }
      if (pool.stimuli.has(item) && q.id.startsWith('math-bank-')) errors.push(`${key}: duplicate question data in ${q.id}`);
      pool.stimuli.add(item);
      pool.families.add(q.familyId);
    }
  }
  for (const topic of topics) if (topic.assessment === 'direct') for (const level of topic.levelIds) {
    const key = `${topic.id}/${level}`;
    const pool = pools.get(key);
    if (!pool || pool.stimuli.size < 100 || pool.families.size < 4) errors.push(`${key}: needs 100 different questions and four families (has ${pool?.stimuli.size ?? 0} and ${pool?.families.size ?? 0})`);
  }
  if (errors.length) throw new Error(errors.join('\n'));
}
