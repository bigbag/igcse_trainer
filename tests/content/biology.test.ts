import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { startAttempt } from '../../src/attempts.ts';
import { grade } from '../../src/grading.ts';
const pack = await compileCourse('content/biology');

test('every assessed topic has two distinct families with two variants at each eligible tier', () => {
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) for (const level of topic.levelIds) {
    const questions = pack.questions.filter(q => q.topicId === topic.id && q.levelIds.includes(level));
    const families = new Set(questions.map(q => q.familyId));
    assert.ok(families.size >= 2,`${topic.id}: ${level}`);
    for (const id of families) assert.ok(questions.filter(q => q.familyId === id).length >= 2,id);
  }
  assert.deepEqual(pack.coverage.filter(row => row.objectiveId === '0610-AO3-performance').map(row => row.practiceTopicId),[null,null]);
});

test('bile emulsification practice is available only for Extended', () => {
  assert.deepEqual(pack.coverage.filter(row => row.objectiveId === '0610-7.3.7').map(row => [row.levelId,row.practiceTopicId]),[
    ['extended','digestion'],
  ]);
  const question = pack.questions.find(q => q.id === 'bio-bile-emulsification-a')!;
  assert.deepEqual(grade(question,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,'distractor-2'),{kind:'graded',correct:false});
});
test('Biology Paper 1 and Paper 2 style mocks sample forty single-choice questions across the syllabus', () => {
  for (const level of ['core','extended']) {
    const attempt = startAttempt(pack,{mode:'exam',blueprintId:`biology-${level}-practice`},{id:'test',now:1,random:() => 0.3,progress:{results:{},lastVariantByFamily:{}}});
    const questions = attempt.questionIds.map(id => pack.questions.find(q => q.id === id)!);
    assert.equal(questions.length,40);
    assert.equal(attempt.deadlineAt,2700001);
    assert.equal(new Set(questions.map(q => q.familyId)).size,40);
    assert.ok(questions.every(q => q.levelIds.includes(level) && q.type === 'single' && q.options.length === 4));
    const groupCounts = [0,0,0,0], supplementCounts = [0,0,0,0];
    for (const q of questions) {
      const unit = Number(q.objectiveIds[0].split('-')[1].split('.')[0]);
      const group = unit <= 5 ? 0 : unit <= 13 ? 1 : unit <= 18 ? 2 : 3;
      groupCounts[group]++;
      if (!q.levelIds.includes('core')) supplementCounts[group]++;
    }
    assert.deepEqual(groupCounts,[10,10,10,10]);
    assert.deepEqual(supplementCounts,level === 'extended' ? [4,4,4,4] : [0,0,0,0]);
  }
});
test('allele case, magnification conversion and signed mass change preserve scientific meaning', () => {
  const allele = pack.questions.find(q => q.id === 'bio-genetics-alleles-a')!;
  assert.deepEqual(grade(allele,'Aa'),{kind:'graded',correct:true});
  assert.deepEqual(grade(allele,'aa'),{kind:'graded',correct:false});
  const size = pack.questions.find(q => q.id === 'bio-cells-magnification-um-a')!;
  assert.deepEqual(grade(size,'1200'),{kind:'graded',correct:true});
  assert.deepEqual(grade(size,'1.2'),{kind:'graded',correct:false});
  const mass = pack.questions.find(q => q.id === 'bio-exchange-mass-change-a')!;
  assert.deepEqual(grade(mass,'-20'),{kind:'graded',correct:true});
  assert.deepEqual(grade(mass,'20'),{kind:'graded',correct:false});
});

test('original diagrams support correct heart, flower, enzyme and food-web answers', () => {
  for (const [id,asset,correct,incorrect] of [
    ['bio-heart-chambers-a','heart-flow','right ventricle','left ventricle'],
    ['bio-flower-labels-a','flower','stigma','anther'],
    ['bio-enzyme-chart-a','enzyme-rate','30','40'],
    ['bio-meadow-web-a','food-web',['rabbit','frog'],['rabbit','grasshopper']],
  ] as const) {
    const q = pack.questions.find(q => q.id === id)!;
    assert.equal(q.images?.[0]?.src,'data/assets/biology/'+asset+'.svg');
    assert.deepEqual(grade(q,typeof correct === 'string' ? correct : [...correct]),{kind:'graded',correct:true});
    assert.deepEqual(grade(q,typeof incorrect === 'string' ? incorrect : [...incorrect]),{kind:'graded',correct:false});
  }
  const wall = pack.questions.find(q => q.id === 'bio-heart-walls-a')!;
  assert.deepEqual(wall.levelIds,['extended']);
  assert.deepEqual(grade(wall,'left ventricle'),{kind:'graded',correct:true});
});

test('Core and Extended practice identify human reproductive organs and their functions', () => {
  for (const id of ['0610-16.4.1','0610-16.4.2']) {
    assert.equal(pack.coverage.find(row => row.objectiveId === id)?.status,'supported',id);
  }
  for (const [suffix,correct,incorrect] of [
    ['male-a','testis','scrotum'],
    ['male-c','sperm-duct','urethra'],
    ['female-b','oviduct','cervix'],
    ['female-function-b','cervix','uterus'],
  ]) {
    const question = pack.questions.find(q => q.id === `bio-human-anatomy-${suffix}`)!;
    assert.deepEqual(question.levelIds,['core','extended']);
    assert.equal(question.type,'single');
    assert.deepEqual(grade(question,correct),{kind:'graded',correct:true},suffix);
    assert.deepEqual(grade(question,incorrect),{kind:'graded',correct:false},suffix);
  }
});

test('the first five Cambridge units link practice and models at their eligible levels', () => {
  const units = pack.coverage.filter(row => /^0610-[1-5]\./.test(row.objectiveId));
  assert.equal(units.filter(row => row.levelId === 'core').length,37);
  assert.equal(units.filter(row => row.levelId === 'extended').length,55);
  assert.deepEqual(units.filter(row => row.status === 'missing'),[]);
  for (const [id,topic] of [['1.2.4','classification'],['3.1.5','exchange'],['3.2.4','exchange'],['5.1.5','enzymes']]) {
    assert.deepEqual(units.filter(row => row.objectiveId === '0610-'+id).map(row => row.selfCheckTopicId),[topic,topic]);
  }
  const cell = pack.questions.find(q => q.id === 'bio-compare-cell-diagram-labels-b')!;
  assert.equal(cell.images?.[0]?.src,'data/assets/biology/cell-type-comparison.svg');
  assert.deepEqual(grade(cell,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(cell,'distractor-1'),{kind:'graded',correct:false});
  const water = pack.questions.find(q => q.id === 'bio-plasmolysis-and-flaccidity-b')!;
  assert.deepEqual(water.levelIds,['extended']);
  assert.deepEqual(grade(water,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(water,'distractor-2'),{kind:'graded',correct:false});
});

test('plant and human nutrition cover both tiers, with distinct practical and labelled-diagram tasks', () => {
  const rows = pack.coverage.filter(row => /^0610-[6-8]\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'core').length,39);
  assert.equal(rows.filter(row => row.levelId === 'extended').length,56);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  for (const [clause,topic] of [['6.1.7','plants'],['6.1.8','plants'],['6.1.9','plants'],['8.2.4','plant-transport'],['8.3.3','transpiration']]) {
    assert.deepEqual(rows.filter(row => row.objectiveId === '0610-'+clause).map(row => row.selfCheckTopicId),[topic,topic]);
  }
  const leaf = pack.questions.find(q => q.id === 'bio-label-dicot-leaf-b')!;
  assert.equal(leaf.images?.[0]?.src,'data/assets/biology/dicot-leaf-section.svg');
  assert.deepEqual(grade(leaf,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(leaf,'distractor-1'),{kind:'graded',correct:false});
  const lacteal = pack.questions.find(q => q.id === 'bio-capillaries-and-lacteals-b')!;
  assert.deepEqual(lacteal.levelIds,['extended']);
  assert.deepEqual(grade(lacteal,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(lacteal,'distractor-1'),{kind:'graded',correct:false});
});

test('human Biology units cover both tiers with real diagram and data practice', () => {
  const rows = pack.coverage.filter(row => /^0610-(9|10|11|12|13)\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'core').length,35);
  assert.equal(rows.filter(row => row.levelId === 'extended').length,77);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  for (const [clause,topic] of [['9.2.4','circulation'],['11.1.3','gas-exchange'],['11.1.5','gas-exchange'],['12.1.2','respiration']]) {
    assert.deepEqual(rows.filter(row => row.objectiveId === '0610-'+clause).map(row => row.selfCheckTopicId),[topic,topic]);
  }
  const valve = pack.questions.find(q => q.id === 'bio-atrioventricular-and-semilunar-valves-b')!;
  assert.deepEqual(valve.levelIds,['extended']);
  assert.equal(valve.images?.[0]?.src,'data/assets/biology/heart-section.svg');
  assert.deepEqual(grade(valve,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(valve,'distractor-1'),{kind:'graded',correct:false});
  const test = pack.questions.find(q => q.id === 'bio-limewater-compare-air-b')!;
  assert.deepEqual(grade(test,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(test,'distractor-1'),{kind:'graded',correct:false});
});

test('coordination and reproduction include both missing diagram topics and full self-checks', () => {
  const rows = pack.coverage.filter(row => /^0610-(14|15|16)\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'core').length,51);
  assert.equal(rows.filter(row => row.levelId === 'extended').length,81);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  for (const [clause,topic] of [['14.5.3','tropisms'],['16.3.1','reproduction'],['16.3.8','reproduction']]) {
    assert.deepEqual(rows.filter(row => row.objectiveId === '0610-'+clause).map(row => row.selfCheckTopicId),[topic,topic]);
  }
  const root = pack.questions.find(q => q.id === 'bio-gravity-roots-and-shoots-a')!;
  assert.equal(root.images?.[0]?.src,'data/assets/biology/seedling-tropisms.svg');
  assert.deepEqual(grade(root,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(root,'distractor-1'),{kind:'graded',correct:false});
  const fetus = pack.questions.find(q => q.id === 'bio-fetal-support-diagram-b')!;
  assert.equal(fetus.images?.[0]?.src,'data/assets/biology/fetal-support-structures.svg');
  assert.deepEqual(fetus.levelIds,['core','extended']);
  assert.deepEqual(grade(fetus,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(fetus,'distractor-1'),{kind:'graded',correct:false});
});

test('inheritance and selection distinguish genotype predictions, data and Extended linkage', () => {
  const rows = pack.coverage.filter(row => /^0610-(17|18)\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'core').length,29);
  assert.equal(rows.filter(row => row.levelId === 'extended').length,56);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(rows.filter(row => row.objectiveId === '0610-17.4.18').map(row => [row.levelId,row.selfCheckTopicId]),[['extended','inheritance']]);
  assert.deepEqual(rows.filter(row => row.objectiveId === '0610-17.4.12').map(row => row.selfCheckTopicId),['genetics','genetics']);
  assert.deepEqual(rows.filter(row => row.objectiveId === '0610-18.1.5').map(row => row.selfCheckTopicId),['adaptation','adaptation']);
  const linkage = pack.questions.find(q => q.id === 'bio-codominant-and-x-linked-crosses-b')!;
  assert.deepEqual(grade(linkage,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(linkage,'distractor-1'),{kind:'graded',correct:false});
});

test('Cambridge Biology links the full inventory apart from the unassessed gene-transfer procedure', () => {
  assert.equal(pack.coverage.filter(row => row.levelId === 'core').length,245);
  assert.equal(pack.coverage.filter(row => row.levelId === 'extended').length,399);
  assert.deepEqual(pack.coverage.filter(row => row.status === 'missing').map(row => [row.objectiveId,row.levelId,row.materialTopicId]),[
    ['0610-21.3.3','extended','biotechnology'],
  ]);
  assert.deepEqual(pack.coverage.filter(row => row.objectiveId === '0610-AO3-performance').map(row => [row.practiceTopicId,row.selfCheckTopicId]),[
    [null,'practical-skills'],[null,'practical-skills'],
  ]);
  assert.deepEqual(pack.coverage.filter(row => row.objectiveId === '0610-19.2.15').map(row => [row.levelId,row.selfCheckTopicId]),[['extended','food-webs']]);
  const theory = pack.lessons.find(l => l.topicId === 'theory-practice');
  assert.deepEqual(theory?.selfChecks?.map(task => task.levelIds),[['core'],['extended']]);
  const graph = pack.questions.find(q => q.id === 'bio-quantitative-population-graph-reading-a')!;
  assert.equal(graph.images?.[0]?.src,'data/assets/biology/population-growth-model.svg');
  assert.deepEqual(grade(graph,'answer'),{kind:'graded',correct:true});
  assert.deepEqual(grade(graph,'distractor-1'),{kind:'graded',correct:false});
});

test('Core identification checks use diagrams of the named structures', () => {
  for (const [id,clause,image,key] of [
    ['neurone-identification-a','14.1.4','neurones-identification','1 sensory; 2 relay; 3 motor'],
    ['major-vessels-diagram-b','9.3.3','major-vessels-identification','5 renal artery; 6 renal vein'],
    ['urinary-identification-b','13.1.3','urinary-identification','3 bladder; 4 urethra'],
  ] as const) {
    const q = pack.questions.find(q => q.id === 'bio-'+id)!;
    assert.equal(q.type,'single');
    assert.ok(q.objectiveIds?.includes('0610-'+clause));
    assert.ok(q.levelIds?.includes('core'));
    assert.equal(q.images?.[0]?.src,`data/assets/biology/${image}.svg`);
    assert.deepEqual(grade(q,q.options.find(o => o.text === key)!.id),{kind:'graded',correct:true});
  }
});

test('early Biology practice distinguishes observations from conclusions', () => {
  for (const [suffix,wrong] of [
    ['osmosis-zero-crossing-a','distractor-1'],
    ['osmosis-zero-crossing-b','distractor-1'],
    ['food-test-control-check-b','distractor-1'],
    ['enzyme-endpoint-comparison-a','distractor-2'],
    ['indicator-compared-rates-b','distractor-1'],
  ]) {
    const q = pack.questions.find(question => question.id === `bio-${suffix}`);
    assert.ok(q?.type === 'single',suffix);
    assert.deepEqual(q.levelIds,['core','extended']);
    assert.deepEqual(grade(q,'answer'),{kind:'graded',correct:true},suffix);
    assert.deepEqual(grade(q,wrong),{kind:'graded',correct:false},suffix);
  }
  for (const [suffix,key,wrong] of [['a','0.40 mol/L','0.30 mol/L'],['b','0.45 mol/L','0.40 mol/L']]) {
    const q = pack.questions.find(question => question.id === `bio-osmosis-zero-crossing-${suffix}`);
    assert.ok(q?.type === 'single');
    for (const [text,correct] of [[key,true],[wrong,false]] as const) {
      assert.deepEqual(grade(q,q.options.find(option => option.text === text)!.id),{kind:'graded',correct});
    }
  }
});

test('transpiration and ventilation data questions grade both variants at each tier', () => {
  for (const family of ['bio-water-uptake-comparison', 'bio-ventilation-data']) {
    for (const level of ['core', 'extended']) {
      const questions = pack.questions.filter(q => q.familyId === family && q.levelIds.includes(level));
      assert.equal(questions.length, 2);
      for (const question of questions) {
        assert.deepEqual(grade(question, 'answer'), {kind:'graded',correct:true});
        assert.deepEqual(grade(question, 'b'), {kind:'graded',correct:false});
      }
    }
  }
});

test('alveolar exchange practice links ventilation and blood flow to concentration gradients', () => {
  for (const suffix of ['a', 'b']) {
    const q = pack.questions.find(question => question.id === `bio-alveolar-gradients-${suffix}`);
    assert.ok(q?.type === 'single');
    assert.deepEqual(q.levelIds, ['core', 'extended']);
    assert.deepEqual(grade(q, 'answer'), {kind:'graded',correct:true});
    assert.deepEqual(grade(q, 'distractor-1'), {kind:'graded',correct:false});
  }
});

test('school worksheet variants distinguish a key path from an unused branch and colour from gas volume', () => {
  for (const [id, key, wrong] of [
    ['bio-binomial-format-a', 'Bellis perennis', 'Bellis Perennis'],
    ['bio-follow-branched-key-b', 'S', 'P'],
    ['bio-respiration-indicator-a', 'The indicator detects a rise in carbon dioxide in the seed sample at 24 °C.', 'The indicator gives the exact volume of carbon dioxide made at 24 °C.'],
  ]) {
    const q = pack.questions.find(question => question.id === id);
    assert.ok(q?.type === 'single');
    assert.deepEqual(grade(q, q.options.find(option => option.text === key)!.id), {kind:'graded',correct:true});
    assert.deepEqual(grade(q, q.options.find(option => option.text === wrong)!.id), {kind:'graded',correct:false});
  }
});
