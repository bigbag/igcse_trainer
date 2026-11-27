import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pack } from './fixtures/course.ts';
import { startAttempt, transition } from '../src/attempts.ts';
import { canResume, createStore, learnerKey } from '../src/storage.ts';
import { migrateLearnerState } from '../src/learner-migration.ts';
import { emptyProgress, withoutCourseProgress } from '../src/learner-progress.ts';
import type { Attempt, LearnerState, LegacyLearnerState } from '../src/content/types.ts';

const oldKey = 'study-trainer:v1', base = 'http://127.0.0.1/site/';
const context = {id:'saved-1',now:1000,random:() => 0.25,progress:emptyProgress()};
function course() {
  const p = pack();
  p.questions = p.questions.map(q => q.familyId === 'double' ? {...q,type:'multi',options:[{id:'a',text:'A'},{id:'b',text:'B'},{id:'c',text:'C'}],correctOptionIds:['a','c']} : q);
  return p;
}
function state(activeAttempt: Attempt | null = null): LearnerState {
  return {schemaVersion:2,courseId:'mathematics',levelId:'foundation',courses:{},activeAttempt};
}
function savedExam(p = course()) {
  const attempt = startAttempt(p,{mode:'exam',blueprintId:'maths-practice'},context);
  transition(attempt,{type:'answer',questionId:attempt.questionIds.find(id => id.startsWith('double'))!,value:['a','c']},2000);
  return attempt;
}
function legacy(attempt: Attempt): LegacyLearnerState {
  const {content,...activeAttempt} = attempt;
  return {schemaVersion:1,courseId:attempt.courseId,levelId:attempt.levelId,progress:emptyProgress(),activeAttempt,lastSummary:attempt.summary ?? null};
}
function storage(values = new Map<string,string>()) {
  return {
    values,get length() { return values.size; },key:(i: number) => [...values.keys()][i] ?? null,
    getItem:(key: string) => values.get(key) ?? null,
    setItem:(key: string,value: string) => { values.set(key,value); },
    removeItem:(key: string) => { values.delete(key); },
  };
}

test('mock drafts, order and absolute deadline restore without the live bank or desk1 data', () => {
  const memory = storage(new Map([['desk1:history','old history']]));
  const attempt = savedExam();
  const original = state(attempt);
  assert.equal(createStore(memory).save(original).kind,'saved');
  const loaded = createStore(memory).load();
  assert.deepEqual(loaded,{kind:'ok',state:original});
  assert.ok(loaded.kind === 'ok' && loaded.state.activeAttempt);
  assert.equal(loaded.state.activeAttempt.deadlineAt,61000);
  assert.equal(transition(loaded.state.activeAttempt,{type:'tick'},61000).summary?.correct,1);
  assert.equal(memory.values.get('desk1:history'),'old history');
});

test('Mathematics practice allows distinct variants of a family and rejects a duplicate item', () => {
  const attempt = startAttempt(course(),{mode:'practice',topicId:'percentages',levelId:'foundation',count:20},context);
  attempt.cursor = 2;
  assert.equal(attempt.questionIds.length,4);
  assert.ok(canResume(attempt));
  assert.equal(canResume({...attempt,questionIds:[...attempt.questionIds,attempt.questionIds[0]]}),false);
  const exam = savedExam();
  const questions = exam.content.questions.map(q => ({...q,familyId:'double'}));
  assert.equal(canResume({...exam,content:{...exam.content,questions}}),false);
});

test('Spanish group practice restores from its own snapshot', () => {
  const attempt = startAttempt(course(),{mode:'practice',topicId:'percentages',levelId:'foundation'},context);
  const old = {...attempt,courseId:'spanish' as const};
  old.questionIds = old.questionIds.filter((_,i) => i === old.content.questions.findIndex(q => q.familyId === old.content.questions[i].familyId));
  old.content = {...old.content,questions:old.content.questions.filter(q => old.questionIds.includes(q.id))};
  old.optionOrder = Object.fromEntries(Object.entries(old.optionOrder).filter(([id]) => old.questionIds.includes(id)));
  assert.ok(canResume(old));

  attempt.courseId = 'spanish';
  attempt.content.questions = attempt.content.questions.map((q,i) => i < 2
    ? {...q,familyId:'reading',passageId:'club-notice',context:'La reunión del club empieza a las cuatro.',contextLang:'es'}
    : q);
  const setDraft = (time: number) => {
    const q = attempt.content.questions[attempt.cursor];
    transition(attempt,{type:'answer',questionId:q.id,value:q.type === 'multi' ? ['a','c'] : '8'},time);
  };
  setDraft(2000);
  transition(attempt,{type:'submit-answer'},2100);
  transition(attempt,{type:'next'},2200);
  setDraft(2300);
  assert.equal(attempt.cursor,1);
  assert.ok(attempt.answers[attempt.questionIds[1]]);
  const data = {...state(attempt),courseId:'spanish' as const};
  const memory = storage();
  assert.equal(createStore(memory).save(data).kind,'saved');
  assert.deepEqual(createStore(memory).load(),{kind:'ok',state:data});
  for (const invalid of [{passageId:'bad passage'},{context:undefined},{contextLang:'en'}]) {
    const questions = [{...attempt.content.questions[0],...invalid},...attempt.content.questions.slice(1)];
    assert.equal(canResume({...attempt,content:{...attempt.content,questions}}),false);
  }
});

test('saved English practice restores its chosen passage and draft without weakening mock validation', () => {
  const oldExam = {...savedExam(),courseId:'english' as const};
  const oldQuestions = oldExam.content.questions.map(q => ({...q,topicId:'inference'}));
  const {blueprint, ...practiceContent} = oldExam.content;
  const old: Attempt = {...oldExam,mode:'practice',topicId:'inference',content:{...practiceContent,topicTitles:{inference:'Inference'},questions:oldQuestions}};
  delete old.deadlineAt;
  delete old.blueprintId;
  assert.ok(canResume(old));

  const questions = oldQuestions.map(q => ({...q,familyId:'evidence',passageId:'text-a',context:'A note was pinned to the door.',contextLang:'en' as const}));
  const ids = questions.map(q => q.id);
  const attempt = {...old,questionIds:ids,content:{...old.content,questions},cursor:1};
  const learner = {...state(attempt),courseId:'english' as const};
  const memory = storage();
  assert.equal(createStore(memory).save(learner).kind,'saved');
  assert.deepEqual(createStore(memory).load(),{kind:'ok',state:learner});
  for (const invalid of [{passageId:'bad group'},{contextLang:'es'}]) {
    assert.equal(canResume({...attempt,content:{...attempt.content,questions:[{...questions[0],...invalid},questions[1]]}}),false);
  }
  assert.equal(canResume({...oldExam,content:{...oldExam.content,questions:oldExam.content.questions.map(q => ({...q,familyId:'double'}))}}),false);
  assert.equal(canResume({...attempt,topicId:'comparison',content:{...attempt.content,topicTitles:{comparison:'Comparison'},
    questions:questions.map(q => ({...q,topicId:'comparison',passageId:undefined}))}}),false);
});

test('IB practice and mocks restore their original profile', () => {
  const levels = [{id:'sl',title:'Standard Level'},{id:'hl',title:'Higher Level'}];
  for (const {id:levelId} of levels) {
    const p = course();
    p.course = {...p.course,id:'ib-biology',levels,defaultLevelId:'sl'};
    for (const q of p.questions) q.levelIds = [levelId];
    p.topics[0].levelIds = [levelId];
    p.exams[0] = {...p.exams[0],levelId};
    for (const request of [{mode:'practice',topicId:p.topics[0].id,levelId},{mode:'exam',blueprintId:p.exams[0].id}] as const) {
      const attempt = startAttempt(p,request,context);
      const original = {...state(attempt),courseId:p.course.id,levelId};
      const memory = storage();
      assert.equal(createStore(memory).save(original).kind,'saved');
      assert.deepEqual(createStore(memory).load(),{kind:'ok',state:original});
    }
  }
});

test('missing options, wrong answer shapes, absent and non-image URLs are rejected', () => {
  const attempt = savedExam();
  const choice = attempt.content.questions.find(q => q.type === 'multi')!;
  assert.equal(canResume({...attempt,optionOrder:{}}),false);
  const numeric = attempt.content.questions.find(q => q.type === 'number')!;
  assert.equal(canResume({...attempt,answers:{[numeric.id]:['a']}}),false);
  const path = 'data/assets/mathematics/shape.svg';
  choice.images = [{src:path,alt:'Shape'}];
  assert.equal(canResume(attempt),false);
  for (const url of ['https://elsewhere/shape.svg','data:text/html;base64,AAAA','data:image/svg+xml;base64,not-a-valid-string']) {
    attempt.content.assets[path] = url;
    assert.equal(canResume(attempt),false,url);
  }
  attempt.content.assets[path] = 'data:image/svg+xml;base64,PHN2Zy8+';
  assert.ok(canResume(attempt));
});

test('legacy adoption preserves the exact draft for the same release and the verified additive release', async () => {
  for (const [from,to] of [['fixture-v1','fixture-v1'],['04fed4aea08d398d3402','740d95af7a3f5fa69e09']]) {
    const p = {...course(),revision:to};
    const attempt = savedExam({...p,revision:from});
    const original = legacy(attempt);
    const memory = storage(new Map([[oldKey,JSON.stringify({...original,theme:'C'})]]));
    const store = createStore(memory);
    const found = store.load();
    assert.ok(found.kind === 'legacy');
    const migrated = await migrateLearnerState(found.state,[p],found.retained,base);
    assert.ok(migrated.activeAttempt);
    assert.deepEqual(migrated.activeAttempt.answers,attempt.answers);
    assert.deepEqual(migrated.activeAttempt.optionOrder,attempt.optionOrder);
    assert.equal(migrated.activeAttempt.deadlineAt,attempt.deadlineAt);
    assert.equal(store.migrate(migrated).kind,'saved');
    assert.equal(memory.values.has(oldKey),false);
    assert.equal(createStore(memory).load().kind,'ok');
  }
});

test('a legacy key change cannot be assumed safe just because all IDs match', async () => {
  const p = course(), from = legacy(savedExam(p));
  const replacement = {...p,revision:'different'};
  const next = await migrateLearnerState(from,[replacement],[],base);
  assert.equal(next.activeAttempt,null);
  assert.deepEqual(next.courses.mathematics?.oldDrafts,[from.activeAttempt]);
});

test('legacy migration verifies the original illustration bytes even at the same bank revision', async t => {
  const path = 'data/assets/mathematics/right-triangle.svg';
  const p = {...course(),revision:'740d95af7a3f5fa69e09'};
  const previous = savedExam(p);
  p.questions.find(q => q.id === previous.questionIds[0])!.images = [{src:path,alt:'Right triangle'}];
  const source = legacy(previous);
  let svg: string | ArrayBuffer = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
  t.mock.method(globalThis,'fetch',async () => new Response(svg,{headers:{'Content-Type':'image/svg+xml'}}));
  const replaced = await migrateLearnerState(source,[p],[],base);
  assert.equal(replaced.activeAttempt,null);
  assert.deepEqual(replaced.courses.mathematics?.oldDrafts,[source.activeAttempt]);
  const bytes = await readFile('content/mathematics/assets/right-triangle.svg');
  svg = new Uint8Array(bytes).buffer;
  const recovered = await migrateLearnerState(source,[p],[],base);
  assert.ok(recovered.activeAttempt);
  assert.equal(recovered.activeAttempt.content.assets[path],`data:image/svg+xml;base64,${bytes.toString('base64')}`);
});

test('migration assigns unique question ownership and preserves unknown data and completed summaries', async () => {
  const p = course(), attempt = savedExam(p);
  transition(attempt,{type:'submit-exam'},2500);
  const original = legacy(attempt);
  const known = {correct:true,answer:'8',updatedAt:1000};
  original.progress.results = {'double-a':known,missing:known,duplicate:known};
  original.progress.lastVariantByFamily = {double:'double-a',removed:'removed'};
  p.questions.push({...p.questions[0],id:'duplicate',familyId:'disjoint'});
  const biology = {...p,course:{...p.course,id:'biology' as const},questions:[{...p.questions.at(-1)!,familyId:'other'}]};
  const oldBio = {...legacy(savedExam()).activeAttempt!,id:'detached',courseId:'biology' as const};
  const migrated = await migrateLearnerState(original,[{...p,revision:'different'},biology],[original.activeAttempt!,oldBio],base);
  assert.deepEqual(migrated.courses.mathematics?.progress,{results:{'double-a':known},lastVariantByFamily:{double:'double-a'}});
  assert.deepEqual(migrated.legacy?.progress,{results:{missing:known,duplicate:known},lastVariantByFamily:{removed:'removed'}});
  assert.equal(migrated.legacy?.lastSummary,null);
  assert.deepEqual(migrated.courses.mathematics?.history.map(({id,correct}) => [id,correct]),[['saved-1',1]]);
  assert.deepEqual(migrated.courses.biology?.oldDrafts,[oldBio]);
  original.activeAttempt = null;
  assert.deepEqual((await migrateLearnerState(original,[p],[],base)).legacy?.lastSummary,original.lastSummary);
});

test('unreadable and future-version data are untouched, and denied storage does not start a reset', () => {
  const bad = state(savedExam());
  for (const raw of ['{broken',JSON.stringify({...bad,schemaVersion:9}),JSON.stringify({...bad,courseId:['mathematics']})]) {
    const memory = storage(new Map([[learnerKey,raw]]));
    const store = createStore(memory);
    assert.equal(store.load().kind,'unreadable');
    assert.equal(store.save(state()).kind,'not-saved');
    assert.equal(memory.values.get(learnerKey),raw);
  }
  const denied = createStore({...storage(),getItem(){throw new Error('denied');}});
  assert.equal(denied.load().kind,'unavailable');
  assert.equal(denied.save(state()).kind,'not-saved');
});

test('failed migration and failed reset preserve the saved source', () => {
  const old = JSON.stringify(legacy(savedExam()));
  const values = new Map([[oldKey,old]]);
  const full = createStore({...storage(values),setItem(){throw new Error('quota');}});
  assert.equal(full.load().kind,'legacy');
  assert.equal(full.migrate(state()).kind,'not-saved');
  assert.deepEqual(values,new Map([[oldKey,old]]));
  const original = state(savedExam());
  const raw = JSON.stringify(original);
  const next = withoutCourseProgress(original,['mathematics']);
  const saved = new Map([[learnerKey,raw]]);
  const denied = createStore({...storage(saved),setItem(){throw new Error('denied');}});
  assert.equal(denied.save(next).kind,'not-saved');
  assert.equal(saved.get(learnerKey),raw);
  assert.ok(original.activeAttempt);
});

test('a stale tab cannot restore a course that another tab reset', () => {
  const memory = storage(), first = createStore(memory), stale = createStore(memory);
  const original = state(savedExam());
  assert.equal(first.save(original).kind,'saved');
  assert.equal(stale.load().kind,'ok');
  assert.equal(first.save(withoutCourseProgress(original,['mathematics'])).kind,'saved');
  assert.equal(stale.save(original).kind,'not-saved');
  assert.deepEqual(createStore(memory).load(),{kind:'ok',state:state()});
});
