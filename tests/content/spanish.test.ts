import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { compileMarkdown } from '../../scripts/markdown.ts';
import { grade } from '../../src/grading.ts';
import { startAttempt } from '../../src/attempts.ts';
import { readFile } from 'node:fs/promises';
import type { LegacyLearnerState, Question } from '../../src/content/types.ts';
import { validateGroupedPracticePools } from '../../scripts/grouped-practice.ts';
import { migrateLearnerState } from '../../src/learner-migration.ts';
const pack = await compileCourse('content/spanish');

test('accented answers preserve meaning while accepting equivalent Unicode', () => {
  const pronoun = pack.questions.find(q => q.id === 'es-grammar-accent-a')!;
  for (const answer of ['él',' e\u0301l ','ÉL']) assert.deepEqual(grade(pronoun,answer),{kind:'graded',correct:true});
  assert.deepEqual(grade(pronoun,'el'),{kind:'graded',correct:false});
  const drink = pack.questions.find(q => q.id === 'es-grammar-accent-b')!;
  assert.deepEqual(grade(drink,'té'),{kind:'graded',correct:true});
  assert.deepEqual(grade(drink,'te'),{kind:'graded',correct:false});
});
test('the stated speaker and time determine the verb form', () => {
  const question = pack.questions.find(q => q.id === 'es-grammar-preterite-a')!;
  assert.deepEqual(grade(question,'hablé'),{kind:'graded',correct:true});
  for (const answer of ['hablo','habló','hablamos']) assert.deepEqual(grade(question,answer),{kind:'graded',correct:false});
  const plural = pack.questions.find(q => q.id === 'es-grammar-agreement-a')!;
  assert.deepEqual(grade(plural,'gustan'),{kind:'graded',correct:true});
  assert.deepEqual(grade(plural,'gusta'),{kind:'graded',correct:false});
});
test('reading answers use the destination in the passage rather than its distractor', () => {
  const question = pack.questions.find(q => q.id === 'es-transport-detail-a')!;
  assert.equal(question.type,'single');
  if (question.type !== 'single') throw new Error('Expected a reading choice question.');
  for (const option of question.options) {
    assert.deepEqual(grade(question,option.id),{kind:'graded',correct:option.text === 'estación'});
    assert.equal(option.lang,'es');
  }
  assert.equal(question.contextLang,'es');
  assert.equal(question.answerLang,'es');
});
test('Spanish examples carry their language without enabling author HTML', () => {
  const html = compileMarkdown('Explanation in English.\n\n```es\nÉl habla. <script>bad()</script>\n```');
  assert.match(html,/<pre lang="es">/);
  assert.ok(!html.includes('<script>'));
});
test('speaking remains support-only and the mock uses 30 distinct families across the six reading formats', () => {
  assert.equal(pack.topics.find(t => t.id === 'speaking')?.assessment,'support-only');
  assert.equal(pack.coverage.find(c => c.objectiveId === '0530-S4')?.practiceTopicId,null);
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) {
    const questions = pack.questions.filter(q => q.topicId === topic.id);
    const families = new Set(questions.map(q => q.familyId));
    assert.ok(families.size >= 2,topic.id);
    for (const family of families) assert.ok(questions.filter(q => q.familyId === family).length >= 2,family);
  }
  const attempt = startAttempt(pack,{mode:'exam',blueprintId:'spanish-practice'},{id:'spanish',now:1000,random:() => 0.5,progress:{results:{},lastVariantByFamily:{}}});
  const questions = attempt.questionIds.map(id => pack.questions.find(q => q.id === id)!);
  assert.equal(questions.length,30);
  assert.equal(new Set(questions.map(q => q.familyId)).size,30);
  assert.ok(!questions.some(q => q.topicId === 'speaking' || q.topicId === 'paper-1-listening' || q.topicId === 'listening-partner-scripts'));
  for (const objective of pack.objectives.filter(o => o.id.startsWith('0530-p2-'))) {
    assert.equal(questions.filter(q => q.objectiveIds.includes(objective.id)).length,2,objective.id);
  }
  assert.equal(attempt.deadlineAt,2701000);
});

test('every Spanish direct topic can run 10 or 20 different questions', () => {
  const requiredReading = [
    'everyday-activities','personal-social-life','world-around-us','education-and-work','international-world',
    'reading','paper-2-factual-texts','paper-2-listings-and-articles',
  ];
  const direct = pack.topics.filter(topic => topic.assessment === 'direct');
  assert.equal(direct.length,33);
  assert.equal(pack.topics.length,36);
  assert.ok(pack.questions.every(q => direct.some(topic => topic.id === q.topicId)));
  for (const topic of direct) {
    const questions = pack.questions.filter(q => q.topicId === topic.id);
    const stimuli = new Set(questions.map(q => [q.context,q.prompt,...q.images?.map(i => i.src) ?? []].join(' ').toLowerCase().replace(/\s+/g,' ').trim()));
    assert.ok(stimuli.size >= 20,`${topic.id}: ${stimuli.size} distinct questions`);
    const groups = new Map<string,Question[]>();
    for (const q of questions) if (q.passageId) {
      const group = groups.get(q.passageId);
      if (group) group.push(q); else groups.set(q.passageId,[q]);
    }
    if (requiredReading.includes(topic.id)) assert.ok(new Set([...groups.values()].map(group => group[0].context)).size >= 2,topic.id);
    for (const count of [10,20] as const) {
      const attempt = startAttempt(pack,{mode:'practice',topicId:topic.id,levelId:'standard',count},{id:'practice',now:1000,random:() => 0.37,progress:{results:{},lastVariantByFamily:{}}});
      const selected = attempt.content.questions;
      assert.equal(new Set(attempt.questionIds).size,count,topic.id);
      if (requiredReading.includes(topic.id)) assert.ok(selected.some(q => q.passageId),topic.id);
      for (const [id,group] of groups) {
        assert.ok(group.length >= 2 && group.length <= 4,id);
        assert.ok(group.every(q => q.context && q.contextLang === 'es' && q.context === group[0].context),id);
        const first = selected.findIndex(q => q.passageId === id);
        if (first >= 0) assert.deepEqual(selected.slice(first,first+group.length).map(q => q.id),group.map(q => q.id));
      }
    }
  }
});

test('the Spanish mock family pools still use exactly the original authored questions', async () => {
  const authored = JSON.parse(await readFile('content/spanish/questions.json','utf8')) as Question[];
  const families = new Set(pack.exams.flatMap(exam => exam.sections.flatMap(section => section.familyIds)));
  const expected = authored.filter(q => families.has(q.familyId));
  const actual = pack.questions.filter(q => families.has(q.familyId));
  assert.deepEqual(actual.map(q => q.id),expected.map(q => q.id));
  const path = (src: string) => src.replace(/^data\/assets\/spanish\//,'assets/');
  for (const [index,q] of actual.entries()) {
    assert.equal(q.passageId,undefined,q.id);
    const normalized = JSON.parse(JSON.stringify(q),(key,value) => key === 'src' ? path(value) : value);
    assert.deepEqual(normalized,expected[index],q.id);
  }
});

test('Spanish bank validation rejects repeated stimuli and a pool that cannot fill a session', () => {
  const topic = pack.topics.find(t => t.id === 'reading')!;
  const items = pack.questions.filter(q => q.topicId === topic.id);
  const example = items.find(q => q.type === 'single')!;
  const duplicate = {...example,id:'duplicate',options:example.options.slice().reverse()};
  assert.throws(() => validateGroupedPracticePools('spanish',[topic],[...items,duplicate]),/Duplicate stimulus/);

  const groups = Array.from({length:21},(_, i): Question => ({
    ...example,id:`item-${i}`,prompt:`Question ${i}`,passageId:`block-${Math.floor(i/3)}`,
    context:`Texto ${Math.floor(i/3)}`,contextLang:'es',
  }));
  assert.throws(() => validateGroupedPracticePools('spanish',[topic],groups),/Cannot select 10 questions/);
  groups[1] = {...groups[1],context:'Otro texto'};
  assert.throws(() => validateGroupedPracticePools('spanish',[topic],groups),/Inconsistent reading group/);
});

test('the additive Spanish release restores a v1 draft only with its original illustration', async t => {
  const question = pack.questions.find(q => q.id === 'es-reading-match-scenes-a')!;
  assert.equal(question.type,'single');
  const path = question.images![0].src;
  const original = await readFile('content/spanish/assets/reading-context-scenes.svg');
  let svg = new Uint8Array(original);
  t.mock.method(globalThis,'fetch',async () => new Response(svg,{headers:{'Content-Type':'image/svg+xml'}}));
  const v1: LegacyLearnerState = {
    schemaVersion:1,courseId:'spanish',levelId:'standard',lastSummary:null,progress:{results:{},lastVariantByFamily:{}},
    activeAttempt:{id:'legacy-spanish',courseId:'spanish',levelId:'standard',contentRevision:'30f25be0b91017179ec9',
      mode:'practice',topicId:question.topicId,questionIds:[question.id],optionOrder:{[question.id]:question.options.map(o => o.id)},
      answers:{[question.id]:question.correctOptionId},cursor:0,status:'answering',startedAt:1000,results:{}},
  };
  const migrated = await migrateLearnerState(v1,[pack],[],'http://127.0.0.1/site/');
  assert.deepEqual(migrated.activeAttempt?.answers,v1.activeAttempt?.answers);
  assert.equal(migrated.activeAttempt?.content.assets[path],`data:image/svg+xml;base64,${original.toString('base64')}`);
  svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  const replaced = await migrateLearnerState(v1,[pack],[],'http://127.0.0.1/site/');
  assert.equal(replaced.activeAttempt,null);
  assert.deepEqual(replaced.courses.spanish?.oldDrafts,[v1.activeAttempt]);
});

test('all Spanish syllabus rows have local content and a matching assessment mode', () => {
  assert.equal(pack.coverage.length,59);
  assert.deepEqual(pack.coverage.filter(row => row.status === 'missing'),[]);
  const auditory = pack.coverage.filter(row => /^0530-(L[1-4]|p1-)/.test(row.objectiveId));
  assert.equal(auditory.length,10);
  assert.ok(auditory.every(row => row.status === 'self-check' && row.materialTopicId === 'paper-1-listening' && row.practiceTopicId === null));
  const learner = pack.lessons.find(lesson => lesson.topicId === 'paper-1-listening')!;
  const partner = pack.lessons.find(lesson => lesson.topicId === 'listening-partner-scripts')!;
  assert.equal(learner.selfChecks?.length,2);
  assert.match(partner.html,/lang="es"[\s\S]+Soy Clara, del club de fotografía/);
  assert.doesNotMatch([learner.html,...(learner.selfChecks ?? []).flatMap(task => [task.taskHtml,task.modelHtml])].join(' '),/Soy Clara, del club de fotografía|El tren para la costa sale del andén tres|Soy Clara/);
  assert.doesNotMatch([learner.html,partner.html].join(' '),/<(?:audio|video|iframe)\b/i);
  assert.ok(!pack.questions.some(q => q.topicId === partner.topicId || q.topicId === learner.topicId));
});

test('Spanish authentic reading and illustrated matching use local materials and grade their own evidence', () => {
  const author = pack.questions.find(q => q.id === 'es-marti-authentic-factual-reading-b')!;
  assert.ok(author.type === 'single');
  assert.equal(author.contextLang,'es');
  assert.match(author.context!,/máquinas de vapor/);
  assert.deepEqual(grade(author,author.options.find(o => o.text === 'máquinas de vapor y luz eléctrica')!.id),{kind:'graded',correct:true});
  const placement = pack.questions.find(q => q.id === 'es-reading-match-scenes-a')!;
  assert.equal(placement.images?.[0].src,'data/assets/spanish/reading-context-scenes.svg');
  assert.ok(placement.type === 'single');
  assert.deepEqual(grade(placement,placement.options.find(o => o.text === 'Ilustración A')!.id),{kind:'graded',correct:false});
  const message = pack.questions.find(q => q.id === 'es-reading-long-message-places-a')!;
  assert.deepEqual(grade(message,'la biblioteca'),{kind:'graded',correct:true});
  assert.deepEqual(grade(message,'la plaza'),{kind:'graded',correct:false});
});

test('the article distinguishes Roberto’s later proposal from his earlier preference', () => {
  const q = pack.questions.find(item => item.id === 'es-reading-article-opinion-and-evidence-b')!;
  assert.equal(q.type,'multi');
  if (q.type !== 'multi') return;
  const option = (text: string) => q.options.find(item => item.text === text)!.id;
  const saturday = option('Mantener la feria el sábado.');
  assert.deepEqual(grade(q,[saturday,option('Abrir una hora más.')]),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,[saturday,option('Abrir una segunda feria en domingo.')]),{kind:'graded',correct:false});
});

test('the workshop payment answer does not require a definite article', () => {
  const question = pack.questions.find(q => q.id === 'es-y11-paper-2-factual-texts-camp-payment-2')!;
  for (const answer of ['taller de robots','taller']) assert.deepEqual(grade(question,answer),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,'la entrada'),{kind:'graded',correct:false});
});
