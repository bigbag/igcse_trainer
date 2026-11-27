import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { grade } from '../../src/grading.ts';
import { startAttempt } from '../../src/attempts.ts';
import { createHash } from 'node:crypto';
import type { LegacyLearnerState, Question } from '../../src/content/types.ts';
import { migrateLearnerState } from '../../src/learner-migration.ts';
import { topicSections } from '../../src/views/topic-sections.ts';
const pack = await compileCourse('content/english');
const context = {id:'english-paper-test',now:1000,random:() => 0.37,progress:{results:{},lastVariantByFamily:{}}};
const originalRevision = 'd33e17f6d2185446ff98';
const originalQuestions = pack.questions.filter(q => !q.id.startsWith('en-y11-'));
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('inference distinguishes evidence-based readings from unsupported claims', () => {
  const cases = [
    ['en-inference-motive-a','He expects someone to arrive.'],
    ['en-inference-motive-b','She wants to repair the mistake.'],
    ['en-inference-limit-a','The visitor’s relationship to Rafi.'],
    ['en-inference-limit-b','The reason the train stopped.'],
  ];
  for (const [id,answer] of cases) {
    const question = pack.questions.find(q => q.id === id)!;
    assert.equal(question.type,'single');
    if (question.type !== 'single') continue;
    assert.equal(question.options.filter(o => o.text === answer).length,1);
    for (const option of question.options) assert.deepEqual(grade(question,option.id),{kind:'graded',correct:option.text === answer});
  }
});
test('the allotment evidence question credits only what is known about barrel costs', () => {
  const question = pack.questions.find(q => q.passageId === 'en-y11-inference-allotment-meeting' && q.familyId === 'en-y11-inference-limited-conclusion');
  assert.ok(question?.type === 'single');
  const supported = question.options.find(option => option.text === 'Noor discussed the cost, but the passage gives no price.');
  assert.ok(supported,'The answer should rely on the cost discussion, not the earlier concern about the path.');
  for (const option of question.options) assert.deepEqual(grade(question,option.id),{kind:'graded',correct:option === supported});
});
test('summary evidence requires both relevant benefits and no irrelevant detail', () => {
  const question = pack.questions.find(q => q.id === 'en-summary-select-a')!;
  assert.equal(question.type,'multi');
  if (question.type !== 'multi') return;
  const chosen = question.options.filter(o => ['Free tool use','Advice from volunteers'].includes(o.text)).map(o => o.id);
  assert.equal(chosen.length,2);
  assert.deepEqual(grade(question,chosen),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,chosen.slice(0,1)),{kind:'graded',correct:false});
  assert.deepEqual(grade(question,question.options.map(o => o.id)),{kind:'graded',correct:false});
});
test('bounded editing accepts typographic apostrophes without accepting the wrong possessor', () => {
  const question = pack.questions.find(q => q.id === 'en-accuracy-possession-a')!;
  for (const answer of ["teachers'",'teachers’']) assert.deepEqual(grade(question,answer),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,"teacher's"),{kind:'graded',correct:false});
});
test('essays stay outside exact-text grading and the mock covers four reading and one editing section', () => {
  for (const id of ['writing','coursework-preparation','speaking-and-listening']) {
    assert.equal(pack.topics.find(t => t.id === id)?.assessment,'support-only');
    assert.equal(pack.questions.some(q => q.topicId === id),false);
  }
  for (const q of pack.questions) if (q.type === 'text') assert.ok(q.accepted.every(a => a.trim().split(/\s+/).length <= 3),'Only words or short terms enter exact-text grading.');
  assert.equal(pack.coverage.find(c => c.objectiveId === '0500-W1')?.practiceTopicId,null);
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) {
    const questions = pack.questions.filter(q => q.topicId === topic.id);
    const families = new Set(questions.map(q => q.familyId));
    assert.ok(families.size >= 2,topic.id);
    for (const family of families) assert.ok(questions.filter(q => q.familyId === family).length >= 2,family);
  }
  const attempt = startAttempt(pack,{mode:'exam',blueprintId:'english-practice'},{id:'english',now:1000,random:() => 0.5,progress:{results:{},lastVariantByFamily:{}}});
  const questions = attempt.questionIds.map(id => pack.questions.find(q => q.id === id)!);
  assert.equal(new Set(questions.map(q => q.familyId)).size,24);
  assert.deepEqual(Object.fromEntries([...new Set(questions.map(q => q.topicId))].map(id => [id,questions.filter(q => q.topicId === id).length])),{
    'paper-1-comprehension':5,'paper-1-summary-and-attitude':5,'paper-1-language-and-response':5,'directed-writing':5,audience:2,accuracy:2,
  });
  assert.equal(attempt.deadlineAt,2701000);
});

test('all syllabus rows point to the appropriate local evidence without claiming automated written or oral production', () => {
  assert.equal(pack.coverage.length,34);
  assert.deepEqual(pack.coverage.filter(row => row.status === 'missing'),[]);
  for (const id of ['W1','W2','W3','W4','W5','p1-summary','p1-language-extended','p1-extended','p2-directed','p2-describe','p2-narrate','c3-directed','c3-describe','c3-narrate','SL5','c4-talk','c4-conversation']) {
    const row = pack.coverage.find(r => r.objectiveId === `0500-${id}`)!;
    assert.equal(row.status,'self-check',id);
    assert.equal(row.practiceTopicId,null,id);
    assert.ok(pack.lessons.find(lesson => lesson.topicId === row.selfCheckTopicId)?.selfChecks?.length,id);
  }
  const task = (id: string, index = 0) => pack.lessons.find(lesson => lesson.topicId === id)!.selfChecks![index];
  assert.match(task('paper-1-comprehension').taskHtml,/Text A[\s\S]*Saturday at the repair desk/);
  assert.match(task('paper-1-summary-and-attitude').taskHtml,/Text B[\s\S]*120 words/);
  const language = task('paper-1-language-and-response');
  assert.match(language.taskHtml,/Text C[\s\S]*200–250 words[\s\S]*250–300 word report/);
  assert.match(language.modelHtml,/thin silver heel of water[\s\S]*Report to the library committee/);
  const analysis = language.modelHtml.split(/<h3>[^<]*<\/h3>/)[2];
  const source = /<p>\(4\) ([\s\S]*?)<\/p>/.exec(language.taskHtml)?.[1];
  assert.ok(source);
  const expressions = [...analysis.matchAll(/‘([^’]+)’/g)].map(match => match[1]);
  assert.equal(new Set(expressions).size,3);
  for (const phrase of expressions) assert.ok(source.includes(phrase),phrase);
  const analysisWords = wordCount(analysis);
  assert.ok(analysisWords >= 200 && analysisWords <= 250,`Language model has ${analysisWords} words.`);
  assert.match(task('directed-writing').taskHtml,/Source D[\s\S]*Source E[\s\S]*250–350 word letter/);
  assert.match(task('writing',1).modelHtml,/The last signature[\s\S]*shop phone/);
  for (const check of pack.lessons.find(lesson => lesson.topicId === 'coursework-preparation')!.selfChecks!) {
    const paragraphs = [...check.modelHtml.matchAll(/<p>(.*?)<\/p>/gs)].map(match => match[1].replace(/<[^>]+>/g,''));
    const count = paragraphs.join(' ').trim().split(/\s+/).length;
    assert.ok(count >= 500 && count <= 800,`Coursework model has ${count} words.`);
  }
  assert.match(task('speaking-and-listening').criteriaHtml,/separate evidence for speaking and listening/);
});

test('directed evaluation rejects launch publicity as evidence of repeat demand', () => {
  const question = pack.questions.find(q => q.id === 'en-p2-evaluation-evidence-quality-a')!;
  assert.ok(question.type === 'multi');
  const returning = question.options.find(o => o.text.includes('visitors return'))!.id;
  const bookings = question.options.find(o => o.text.includes('another stall'))!.id;
  const photo = question.options.find(o => o.text.includes('photograph'))!.id;
  assert.deepEqual(grade(question,[returning,bookings]),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,[returning,photo]),{kind:'graded',correct:false});
});

test('all eleven English topics can supply both practice lengths', () => {
  for (const id of ['close-reading','inference','summary','writers-effects','evaluation','paper-1-comprehension',
    'paper-1-summary-and-attitude','paper-1-language-and-response','audience','accuracy','structure']) {
    const topic = pack.topics.find(t => t.id === id)!;
    const questions = pack.questions.filter(q => q.topicId === id);
    const distinct = new Set(questions.map(q => [q.context,q.prompt,...q.images?.map(i => i.src) ?? []].join(' ').toLowerCase().replace(/\s+/g,' ').trim()));
    assert.ok(distinct.size >= 20,`${id}: ${distinct.size} distinct items`);
    assert.ok(new Set(questions.map(q => q.type)).size > 1,`${id}: mixed answer formats`);
    assert.ok(questions.every(q => q.objectiveIds.every(objective => topic.objectiveIds.includes(objective))),id);
    const required = !['audience','accuracy','structure'].includes(id);
    const groups = new Map<string,Question[]>();
    for (const q of questions) if (q.passageId) {
      const group = groups.get(q.passageId);
      if (group) group.push(q); else groups.set(q.passageId,[q]);
    }
    if (required) assert.ok(new Set([...groups.values()].map(group => group[0].context)).size >= 2,id);
    for (const count of [10,20] as const) for (const seed of [0.07,0.91]) {
      const attempt = startAttempt(pack,{mode:'practice',topicId:id,levelId:'standard',count},{...context,random:() => seed});
      const selected = attempt.content.questions;
      assert.equal(selected.length,count,id);
      assert.equal(new Set(attempt.questionIds).size,count,id);
      if (required) assert.ok(selected.some(q => q.passageId),id);
      for (const [passage,group] of groups) {
        assert.ok(group.length >= 2 && group.length <= 4,passage);
        assert.ok(group.every(q => q.context && q.contextLang === 'en' && q.context === group[0].context),passage);
        const index = selected.findIndex(q => q.passageId === passage);
        if (index >= 0) assert.deepEqual(selected.slice(index,index+group.length).map(q => q.id),group.map(q => q.id));
      }
    }
  }
});

test('original English items and the mock remain intact', () => {
  assert.equal(digest(originalQuestions),'9a9251091b178fe3489a9e0710f8ae5d84ac5440e8eb89997674e8d67792f70b');
  assert.equal(digest(pack.exams),'fbeb6f26994837fe7f3afc8330f48ce1f5ba6518f7623e69ca3dffb852b3903a');
  const exam = startAttempt(pack,{mode:'exam',blueprintId:'english-practice'},context);
  assert.equal(exam.questionIds.length,24);
  assert.equal(exam.deadlineAt,2701000);
  assert.ok(exam.content.questions.every(q => originalQuestions.includes(q)));
  const mockFamilies = new Set(pack.exams.flatMap(e => e.sections.flatMap(s => s.familyIds)));
  for (const q of pack.questions) if (q.id.startsWith('en-y11-')) {
    assert.ok(!mockFamilies.has(q.familyId),q.id);
    assert.ok(q.topicId !== 'comparison' && q.topicId !== 'directed-writing',q.id);
  }
  const old = startAttempt(pack,{mode:'practice',topicId:'comparison',levelId:'standard',count:20},context);
  assert.equal(old.questionIds.length,2);
  assert.equal(new Set(old.content.questions.map(q => q.familyId)).size,2);
});

const wordCount = (html: string) => html.replace(/<[^>]*>/g,' ').trim().split(/\s+/).filter(word => /[a-z]/i.test(word)).length;

test('complete English Paper 1 papers contain all four tasks and written guidance', () => {
  const reading = topicSections(pack,'standard').find(section => section.title === 'Reading')!;
  const seenTexts = new Set<string>();
  for (const id of ['paper-1-practice-a','paper-1-practice-b']) {
    const topic = reading.topics.find(t => t.id === id);
    assert.equal(topic?.assessment,'support-only',id);
    const lesson = pack.lessons.find(l => l.topicId === id)!;
    assert.match(lesson.html,/120 minutes/);
    const task = lesson.selfChecks!.map(check => check.taskHtml).join('\n');
    const texts = [...task.matchAll(/<h3>Text ([ABC])\b[^<]*<\/h3>([\s\S]*?)(?=<h3>Question)/g)];
    assert.deepEqual(texts.map(mark => mark[1]),['A','B','C'],id);
    const words = texts.reduce((sum,text) => {
      assert.ok(!seenTexts.has(text[2]),id);
      seenTexts.add(text[2]);
      return sum+wordCount(text[2]);
    },0);
    assert.ok(words >= 1250 && words <= 1550,`${id}: ${words} passage words`);
    const questions = [...task.matchAll(/<h3>Question ([1-4]) — [^<]*\(20 marks\)<\/h3>/g)];
    assert.deepEqual(questions.map(mark => Number(mark[1])),[1,2,3,4],id);
    const part = (number: number) => task.split(new RegExp(`<h3>Question ${number} — [^<]*</h3>`))[1].split(/<h3>(?:Question [1-4] —|Text [ABC] )/)[0];
    assert.match(part(2),/120 words[\s\S]*(?:15 marks|\[15:)[\s\S]*(?:5 marks|\[5\])/,id);
    assert.match(part(3),/10 marks[\s\S]*10 marks[\s\S]*200–250 words|10 marks[\s\S]*200–250 words[\s\S]*10 marks/,id);
    assert.match(part(4),/250–300 words?[\s\S]*10 reading[\s\S]*10 writing|10 reading[\s\S]*10 writing[\s\S]*250–300 words?/,id);
    const models = lesson.selfChecks!.map(check => check.modelHtml).join('\n');
    const wordsAfter = (heading: RegExp) => {
      const body = models.split(heading)[1];
      assert.ok(body,`${id}: ${heading}`);
      return wordCount(body.split(/<h[23]>/)[0]);
    };
    assert.ok(wordsAfter(/<h3>(?:Question )?2\(a\)[^<]*<\/h3>/) <= 120,id);
    const analysis = wordsAfter(/<h3>Question 3 — Analysis<\/h3>/);
    assert.ok(analysis >= 200 && analysis <= 250,`${id}: ${analysis} analysis words`);
    const response = wordsAfter(/<h3>(?:Question 4 — Extended response|Report to the library committee)[^<]*<\/h3>/);
    assert.ok(response >= 250 && response <= 300,`${id}: ${response} response words`);
    assert.ok(!pack.questions.some(q => q.topicId === id),id);
  }
});

test('English v1 attempt survives only the verified Paper 1 release', async () => {
  const attempt = startAttempt({...pack,revision:originalRevision,questions:originalQuestions},{mode:'exam',blueprintId:'english-practice'},context);
  const first = attempt.content.questions[0];
  const answers = {[first.id]:first.type === 'multi' ? first.correctOptionIds : first.type === 'single' ? first.correctOptionId : 'draft'};
  const {content,...old} = {...attempt,answers};
  const v1: LegacyLearnerState = {schemaVersion:1,courseId:'english',levelId:'standard',lastSummary:null,progress:context.progress,activeAttempt:old};
  const next = await migrateLearnerState(v1,[pack],[],'http://127.0.0.1/site/');
  assert.deepEqual(next.activeAttempt,{...old,content});
  const unknown = await migrateLearnerState(v1,[{...pack,revision:'unverified'}],[],'http://127.0.0.1/site/');
  assert.equal(unknown.activeAttempt,null);
  assert.deepEqual(unknown.courses.english?.oldDrafts,[old]);
});

test('short reading answers earn credit without an unrequested modifier', () => {
  const cases = [
    ['exact-detail-7','map','torch'],
    ['exact-detail-8','blanket','coat'],
    ['harbour-action-10','timber','toolbox'],
    ['harbour-location-13','a tray','the sleeve'],
  ];
  for (const [id,correct,incorrect] of cases) {
    const question = pack.questions.find(q => q.id === `en-y11-close-reading-${id}`)!;
    assert.deepEqual(grade(question,correct),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(question,incorrect),{kind:'graded',correct:false},id);
  }
});
