import type { Answer, Attempt, AttemptContent, AttemptSummary, CoursePack, ExamBlueprint, LegacyAttempt, Progress, Question, Review } from './content/types.ts';
import { grade } from './grading.ts';
import { groupedPracticeKind, selectGroupedPractice } from './grouped-practice.ts';

export type PracticeCount = 10 | 20;
export type StartRequest = {mode:'practice';topicId:string;levelId:string;count?:PracticeCount} | {mode:'exam';blueprintId:string};
export type AttemptAction = {type:'answer';questionId:string;value:Answer} | {type:'goto';index:number} | {type:'submit-answer'|'retry-answer'|'next'|'submit-exam'|'tick'};
export interface AttemptOutcome { changed: boolean; message?: string; summary?: AttemptSummary }

function shuffle<T>(items: T[], random: () => number): T[] {
  for (let i=items.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  return items;
}

function selectMathPractice(pack: CoursePack, request: Extract<StartRequest,{mode:'practice'}>, progress: Progress, random: () => number): Question[] {
  const count = request.count ?? 10;
  const unseen: Question[] = [], incorrect: Question[] = [];
  const correct = new Map<number,Question[]>();
  for (const q of pack.questions) {
    if (q.topicId !== request.topicId || !q.levelIds.includes(request.levelId)) continue;
    const result = progress.results[q.id];
    if (!result) unseen.push(q);
    else if (!result.correct) incorrect.push(q);
    else {
      const pool = correct.get(result.updatedAt);
      if (pool) pool.push(q); else correct.set(result.updatedAt,[q]);
    }
  }
  const chosen: Question[] = [];
  function draw(pool: Question[]): void {
    if (chosen.length === count || !pool.length) return;
    const families = new Map<string,Question[]>();
    for (const q of pool) {
      const family = families.get(q.familyId);
      if (family) family.push(q); else families.set(q.familyId,[q]);
    }
    const queues = shuffle([...families.values()],random);
    for (const queue of queues) shuffle(queue,random);
    while (queues.length) {
      if (queues.length > 1 && queues[0][0].familyId === chosen.at(-1)?.familyId) [queues[0],queues[1]] = [queues[1],queues[0]];
      let remaining = 0;
      for (const queue of queues) {
        chosen.push(queue.pop()!);
        if (chosen.length === count) return;
        if (queue.length) queues[remaining++] = queue;
      }
      queues.length = remaining;
    }
  }
  draw(unseen);
  draw(incorrect);
  if (chosen.length < count) for (const time of [...correct.keys()].sort((a,b) => a-b)) {
    draw(correct.get(time)!);
    if (chosen.length === count) break;
  }
  return chosen;
}

function* selectLegacy(pack: CoursePack, request: StartRequest, blueprint: ExamBlueprint | undefined, levelId: string, context: {random:() => number;progress:Progress}): Generator<Question> {
  const families = new Map<string,Question[]>();
  for (const q of pack.questions) {
    if (!q.levelIds.includes(levelId) || (request.mode === 'practice' && q.topicId !== request.topicId)) continue;
    const variants = families.get(q.familyId);
    if (variants) variants.push(q); else families.set(q.familyId,[q]);
  }
  let selected: string[];
  if (request.mode === 'practice') {
    const priorities = new Map<string,number>();
    for (const [id,variants] of families) {
      let latest: Progress['results'][string] | undefined;
      for (const q of variants) {
        const result = context.progress.results[q.id];
        if (result && (!latest || result.updatedAt >= latest.updatedAt)) latest = result;
      }
      priorities.set(id,latest ? latest.correct ? 2 : 1 : 0);
    }
    selected = shuffle([...families.keys()],context.random).sort((a,b) => priorities.get(a)!-priorities.get(b)!).slice(0,10);
  } else {
    selected = [];
    const seen = new Set<string>();
    for (const section of blueprint!.sections) {
      if (section.count > section.familyIds.length || section.count < 1) throw new Error('This mock needs more distinct question families.');
      for (const id of section.familyIds) {
        if (seen.has(id) || !families.has(id)) throw new Error('This mock contains repeated or unavailable question families.');
        seen.add(id);
      }
      selected.push(...shuffle([...section.familyIds],context.random).slice(0,section.count));
    }
  }
  for (const familyId of selected) {
    const variants = families.get(familyId)!;
    const alternatives = variants.filter(q => q.id !== context.progress.lastVariantByFamily[familyId]);
    const pool = alternatives.length ? alternatives : variants;
    yield pool[Math.floor(context.random()*pool.length)];
  }
}

export function attemptContent(pack: CoursePack, attempt: Pick<LegacyAttempt,'mode'|'topicId'|'blueprintId'|'levelId'>, questions: Question[]): AttemptContent {
  const level = pack.course.levels.find(item => item.id === attempt.levelId);
  const blueprint = attempt.mode === 'exam' ? pack.exams.find(item => item.id === attempt.blueprintId && item.levelId === attempt.levelId) : undefined;
  const title = attempt.mode === 'exam' ? blueprint?.title : pack.topics.find(item => item.id === attempt.topicId)?.title;
  if (!level || !title) throw new Error('This session is not available.');
  const topicTitles: Record<string,string> = {};
  for (const q of questions) topicTitles[q.topicId] ??= pack.topics.find(item => item.id === q.topicId)?.title ?? q.topicId;
  return {courseTitle:pack.course.title,levelTitle:level.title,title,questions,topicTitles,assets:{},...(blueprint && {blueprint})};
}

export function startAttempt(pack: CoursePack, request: StartRequest, context: {id:string;now:number;random:() => number;progress:Progress}): Attempt {
  const blueprint = request.mode === 'exam' ? pack.exams.find(e => e.id === request.blueprintId) : undefined;
  if (request.mode === 'exam' && !blueprint) throw new Error('This mock exam is not available.');
  const levelId = request.mode === 'practice' ? request.levelId : blueprint!.levelId;
  if (!pack.course.levels.some(level => level.id === levelId)) throw new Error('This course level is not available.');
  if (request.mode === 'practice' && !pack.topics.some(topic => topic.id === request.topicId && topic.levelIds.includes(levelId))) throw new Error('This topic is not available at this level.');
  const grouped = request.mode === 'practice' ? groupedPracticeKind(pack.course.id,request.topicId) : undefined;
  let selected: Iterable<Question> | null;
  if (request.mode === 'practice' && pack.course.id === 'mathematics') selected = selectMathPractice(pack,request,context.progress,context.random);
  else if (request.mode === 'practice' && grouped) {
    const count = request.count ?? 10;
    const eligible = pack.questions.filter(q => q.topicId === request.topicId && q.levelIds.includes(levelId));
    selected = selectGroupedPractice(eligible,count,grouped === 'passage',context.progress,context.random);
    if (!selected) throw new Error(`This topic cannot provide ${count} questions.`);
  } else selected = selectLegacy(pack,request,blueprint,levelId,context);
  const questionIds: string[] = [];
  const questions: Question[] = [];
  const optionOrder: Record<string,string[]> = {};
  for (const q of selected) {
    questionIds.push(q.id);
    questions.push(q);
    if (q.type === 'single' || q.type === 'multi') {
      const ids = q.options.map(o => o.id);
      optionOrder[q.id] = q.shuffleOptions === false ? ids : shuffle(ids,context.random);
    }
  }
  if (!questionIds.length) throw new Error('This topic has no final-answer questions.');
  return {id:context.id,courseId:pack.course.id,levelId,contentRevision:pack.revision,mode:request.mode,
    ...(request.mode === 'practice' ? {topicId:request.topicId} : {blueprintId:request.blueprintId,deadlineAt:context.now+blueprint!.durationMinutes*60000}),
    questionIds,optionOrder,answers:{},cursor:0,status:'answering',startedAt:context.now,results:{},
    content:attemptContent(pack,{mode:request.mode,levelId,...(request.mode === 'practice' ? {topicId:request.topicId} : {blueprintId:request.blueprintId})},questions)};
}

function complete(attempt: Attempt, now: number): AttemptOutcome {
  const summary: AttemptSummary = {attemptId:attempt.id,completedAt:now,correct:0,incorrect:0,unanswered:0,total:attempt.questionIds.length,results:{}};
  for (const question of attempt.content.questions) {
    const id = question.id;
    const answer = attempt.answers[id];
    if (answer === undefined || (typeof answer === 'string' ? !answer.trim() : !answer.length)) { summary.unanswered++; continue; }
    const result = attempt.results[id] ?? grade(question,answer);
    summary.results[id] = result;
    if (result.kind === 'graded' && result.correct) summary.correct++; else summary.incorrect++;
  }
  attempt.status = 'complete';
  attempt.summary = summary;
  return {changed:true,summary};
}

export function transition(attempt: Attempt, action: AttemptAction, now: number): AttemptOutcome {
  if (attempt.status === 'complete') return {changed:false,summary:attempt.summary};
  if (attempt.mode === 'exam' && now >= attempt.deadlineAt!) return complete(attempt,now);
  if (action.type === 'answer') {
    if (attempt.status !== 'answering' || !attempt.questionIds.includes(action.questionId) || (attempt.mode === 'practice' && attempt.questionIds[attempt.cursor] !== action.questionId)) return {changed:false};
    attempt.answers[action.questionId] = Array.isArray(action.value) ? [...action.value] : action.value;
    return {changed:true};
  }
  if (action.type === 'submit-answer' && attempt.mode === 'practice' && attempt.status === 'answering') {
    const q = attempt.content.questions[attempt.cursor];
    const id = q.id;
    const result = grade(q,attempt.answers[id] ?? (q.type === 'multi' ? [] : ''));
    if (result.kind === 'invalid') return {changed:false,message:result.message};
    attempt.results[id] = result;
    attempt.status = 'solution';
    return {changed:true};
  }
  if (action.type === 'retry-answer' && attempt.mode === 'practice' && attempt.status === 'solution') {
    const id = attempt.questionIds[attempt.cursor];
    delete attempt.answers[id];
    delete attempt.results[id];
    attempt.status = 'answering';
    return {changed:true};
  }
  if (action.type === 'next' && attempt.mode === 'practice' && attempt.status === 'solution') {
    if (attempt.cursor+1 === attempt.questionIds.length) return complete(attempt,now);
    attempt.cursor++;
    attempt.status = 'answering';
    return {changed:true};
  }
  if (action.type === 'goto' && attempt.mode === 'exam' && Number.isInteger(action.index) && action.index >= 0 && action.index < attempt.questionIds.length && action.index !== attempt.cursor) {
    attempt.cursor = action.index;
    return {changed:true};
  }
  if (action.type === 'submit-exam' && attempt.mode === 'exam') return complete(attempt,now);
  return {changed:false};
}

export function recordProgress(progress: Progress, attempt: Attempt): void {
  if (!attempt.summary) return;
  for (const q of attempt.content.questions) {
    const id = q.id;
    const result = attempt.summary.results[id];
    if (!result) continue;
    const previous = progress.results[id];
    if (previous && previous.updatedAt >= attempt.summary.completedAt) continue;
    progress.results[id] = {correct:result.kind === 'graded' && result.correct,answer:attempt.answers[id],updatedAt:attempt.summary.completedAt};
    progress.lastVariantByFamily[q.familyId] = id;
  }
}

export function getReview(attempt: Attempt): Review | null {
  if (attempt.status !== 'complete' || !attempt.summary) return null;
  return {summary:attempt.summary,items:attempt.content.questions.map(question => ({question,answer:attempt.answers[question.id] ?? '',result:attempt.summary!.results[question.id] ?? null}))};
}
