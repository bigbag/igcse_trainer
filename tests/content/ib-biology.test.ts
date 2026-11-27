import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { startAttempt } from '../../src/attempts.ts';
import { grade } from '../../src/grading.ts';

const pack = await compileCourse('content/ib-biology');

test('IB Biology keeps Unity and diversity content at its official levels', () => {
  const rows = pack.coverage.filter(row => row.objectiveId.startsWith('A'));
  assert.equal(rows.filter(row => row.levelId === 'sl').length,53);
  assert.equal(rows.filter(row => row.levelId === 'hl').length,95);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  for (const id of ['a2-1-origins-of-cells','a2-3-viruses','a3-2-classification-and-cladistics']) {
    assert.deepEqual(pack.topics.find(topic => topic.id === id)?.levelIds,['hl']);
    assert.ok(pack.questions.filter(q => q.topicId === id).every(q => !q.levelIds.includes('sl')));
  }
  assert.deepEqual(rows.filter(row => row.objectiveId === 'A1.2.13').map(row => [row.levelId,row.selfCheckTopicId]),[['hl','a1-2-nucleic-acids']]);
});

test('IB recognises organelles from authentic local micrographs at both levels', () => {
  for (const [variant,asset,key] of [
    ['a','pancreatic-cell-tem','Rough ER'],
    ['b','leukocyte-golgi-tem','Golgi apparatus'],
  ] as const) {
    const q = pack.questions.find(q => q.id === 'ib-recognise-and-annotate-ultrastructure-'+variant)!;
    assert.equal(q.type,'single');
    assert.deepEqual(q.levelIds,['sl','hl']);
    assert.equal(q.images?.[0]?.src,`data/assets/ib-biology/${asset}.jpg`);
    assert.deepEqual(grade(q,q.options.find(o => o.text.startsWith(key))!.id),{kind:'graded',correct:true});
  }
  const selfCheck = pack.lessons.find(lesson => lesson.topicId === 'a2-2-cell-structure')?.selfChecks?.[0];
  assert.match(selfCheck?.taskHtml ?? '', /data\/assets\/ib-biology\/lactococcus-section-tem\.jpg/);
  assert.match(selfCheck?.modelHtml ?? '', /The actual length is <strong>15 µm<\/strong>/);
});

test('IB Biology practice uses distinct eligible families and makes quantitative answers checkable', () => {
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) for (const level of topic.levelIds) {
    const questions = pack.questions.filter(q => q.topicId === topic.id && q.levelIds.includes(level));
    const families = new Set(questions.map(question => question.familyId));
    assert.ok(families.size >= 2,`${topic.id}: ${level}`);
    for (const id of families) assert.ok(questions.filter(question => question.familyId === id).length >= 2,id);
  }
  const size = pack.questions.find(q => q.id === 'ib-graticule-calibration-and-size-a')!;
  assert.ok(size.type === 'single');
  assert.deepEqual(grade(size,size.options.find(o => o.text === '28 µm')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(size,size.options.find(o => o.text === '70 µm')!.id),{kind:'graded',correct:false});
  const bonds = pack.questions.find(q => q.id === 'ib-water-polarity-and-bond-type-a')!;
  assert.equal(bonds.images?.[0]?.src,'data/assets/ib-biology/water-bond-model.svg');
});

test('the IB practice mocks preserve profile and multiple-choice format', () => {
  for (const [level,count,duration] of [['sl',30,40],['hl',40,55]] as const) {
    const mock = startAttempt(pack,{mode:'exam',blueprintId:`ib-${level}-practice`},{id:'mock',now:1,random:() => 0.3,progress:{results:{},lastVariantByFamily:{}}});
    assert.equal(mock.deadlineAt,1+duration*60000);
    const questions = mock.questionIds.map(id => pack.questions.find(q => q.id === id)!);
    assert.equal(questions.length,count);
    assert.equal(new Set(questions.map(q => q.familyId)).size,count);
    assert.ok(questions.every(q => q.levelIds.includes(level) && q.type === 'single' && q.options.length === 4));
    assert.deepEqual([...new Set(questions.map(q => q.objectiveIds[0][0]))].sort(),['A','B','C','D']);
    assert.equal(questions.filter(q => !q.levelIds.includes('sl')).length,level === 'hl' ? 12 : 0);
  }
});

test('IB Form and function covers its shared and HL objectives with local figures and model tasks', () => {
  const rows = pack.coverage.filter(row => row.objectiveId.startsWith('B'));
  assert.equal(rows.filter(row => row.levelId === 'sl').length,78);
  assert.equal(rows.filter(row => row.levelId === 'hl').length,123);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(pack.topics.find(topic => topic.id === 'b3-3-muscle-and-motility')?.levelIds,['hl']);
  assert.deepEqual(rows.filter(row => row.objectiveId === 'B3.2.16').map(row => [row.levelId,row.selfCheckTopicId]),[['hl','b3-2-transport']]);
  const spirometry = pack.questions.find(q => q.id === 'ib-spirometry-graph-differences-a')!;
  assert.ok(spirometry.type === 'single');
  assert.equal(spirometry.images?.[0]?.src,'data/assets/ib-biology/lung-volume-trace.svg');
  assert.deepEqual(grade(spirometry,spirometry.options.find(o => o.text === '3.8 L')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(spirometry,spirometry.options.find(o => o.text === '0.5 L')!.id),{kind:'graded',correct:false});
});

test('IB Interaction and interdependence separates HL signalling and checks interpretation of published data', () => {
  const rows = pack.coverage.filter(row => row.objectiveId.startsWith('C'));
  assert.equal(rows.filter(row => row.levelId === 'sl').length,105);
  assert.equal(rows.filter(row => row.levelId === 'hl').length,164);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(pack.topics.find(topic => topic.id === 'c2-1-chemical-signalling')?.levelIds,['hl']);
  assert.deepEqual(rows.filter(row => row.objectiveId === 'C2.2.10').map(row => [row.levelId,row.selfCheckTopicId]),[['hl','c2-2-neural-signalling']]);
  const covid = pack.questions.find(q => q.id === 'ib-covid-counts-rates-and-differences-a')!;
  assert.ok(covid.type === 'single');
  assert.deepEqual(grade(covid,covid.options.find(o => o.text === 'About +18.83%')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(covid,covid.options.find(o => o.text.startsWith('About +17.21%'))!.id),{kind:'graded',correct:false});
  const carbon = pack.questions.find(q => q.id === 'ib-read-two-timescales-of-keeling-curve-a')!;
  assert.equal(carbon.images?.[0]?.src,'data/assets/ib-biology/keeling-two-timescales.svg');
});

test('IB Continuity and change tracks the agreed limit and includes real mitosis evidence', () => {
  const rows = pack.coverage.filter(row => row.objectiveId.startsWith('D'));
  assert.equal(rows.filter(row => row.levelId === 'sl').length,101);
  assert.equal(rows.filter(row => row.levelId === 'hl').length,171);
  assert.deepEqual(rows.filter(row => row.status === 'missing').map(row => [row.objectiveId,row.levelId]),[['D1.3.9','hl']]);
  assert.equal(rows.find(row => row.objectiveId === 'D1.3.9')?.materialTopicId,'d1-3-mutation-and-gene-editing');
  assert.deepEqual(pack.topics.find(topic => topic.id === 'd2-2-gene-expression')?.levelIds,['hl']);
  const stages = pack.questions.find(q => q.id === 'ib-recognise-root-micrograph-stages-b')!;
  assert.equal(stages.images?.[0]?.src,'data/assets/ib-biology/onion-mitosis-reischig.jpg');
  assert.ok(stages.type === 'single');
  assert.deepEqual(grade(stages,stages.options.find(o => o.text === 'Anaphase')!.id),{kind:'graded',correct:true});
  assert.ok(pack.lessons.find(lesson => lesson.topicId === stages.topicId)?.html.includes('CC BY-SA 3.0'));
  const generations = pack.questions.find(q => q.id === 'ib-bark-beetle-life-cycles-b')!;
  assert.equal(generations.type,'single');
  assert.deepEqual(generations.levelIds,['hl']);
  assert.deepEqual(generations.objectiveIds,['D4.3.11']);
  assert.deepEqual(grade(generations,generations.options.find(o => o.text.startsWith('Site B only.'))!.id),{kind:'graded',correct:true});
});

test('IB packs include all 25 shared skills and distinguish Paper 1B and Paper 2 written work by profile', () => {
  assert.equal(pack.coverage.filter(row => row.levelId === 'sl').length,362);
  assert.equal(pack.coverage.filter(row => row.levelId === 'hl').length,578);
  assert.deepEqual(pack.coverage.filter(row => row.status === 'missing').map(row => row.objectiveId),['D1.3.9']);
  for (const id of ['IB-math-summary','IB-math-tests']) {
    const rows = pack.coverage.filter(row => row.objectiveId === id);
    assert.deepEqual(rows.map(row => [row.levelId,row.practiceTopicId,row.selfCheckTopicId]),[
      ['sl','biological-mathematics','biological-mathematics'],
      ['hl','biological-mathematics','biological-mathematics'],
    ]);
  }
  for (const [id,slPrompt,hlPrompt] of [
    ['paper-1b-practice','spirometry','haemoglobin'],
    ['paper-2-practice','choose one','choose two'],
  ] as const) {
    const checks = pack.lessons.find(lesson => lesson.topicId === id)?.selfChecks ?? [];
    assert.deepEqual(checks.map(task => task.levelIds),[['sl'],['hl']]);
    assert.ok(checks[0].taskHtml.includes(slPrompt));
    assert.ok(checks[1].taskHtml.includes(hlPrompt));
  }
  assert.ok(pack.lessons.find(lesson => lesson.topicId === 'scientific-investigation')?.selfChecks?.[0].modelHtml.includes('0.257'));
  assert.ok(pack.lessons.find(lesson => lesson.topicId === 'collaborative-sciences')?.selfChecks?.[0].modelHtml.includes('upstream and downstream'));
});
