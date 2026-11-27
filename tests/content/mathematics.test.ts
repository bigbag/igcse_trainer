import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { expandVariants } from '../../scripts/variants.ts';
import { startAttempt } from '../../src/attempts.ts';
import { grade } from '../../src/grading.ts';
import { readFile } from 'node:fs/promises';
const pack = await compileCourse('content/mathematics');
const metadata = {familyId:'sample',topicId:'algebra',objectiveIds:['4MA1-F-2.4A'],levelIds:['foundation','higher'],sourceId:'original'};

test('six bounded templates calculate independent known examples', () => {
  const inputs = [
    {...metadata,kind:'reverse-percentage',cases:[{id:'price',reducedPrice:80,discountPercent:20}]},
    {...metadata,kind:'linear-brackets',cases:[{id:'equation',factor:2,offset:1,rightHandSide:7}]},
    {...metadata,kind:'arithmetic-sequence',cases:[{id:'sequence',firstTerm:5,difference:3,termNumber:8}]},
    {...metadata,kind:'right-triangle',cases:[{id:'triangle',legA:9,legB:12}]},
    {...metadata,kind:'rate',cases:[{id:'speed',distanceKm:150,timeMinutes:90}]},
    {...metadata,kind:'missing-mean',cases:[{id:'mean',mean:12,count:5,knownSum:47}]},
  ];
  const questions = expandVariants(inputs);
  assert.deepEqual(questions.map(q => q.type === 'number' ? q.expected : NaN),[100,2.5,26,15,100,13]);
  assert.deepEqual(grade(questions[1],'5/2'),{kind:'graded',correct:true});
});
test('template limits reject zero division and invalid geometry', () => {
  const invalid = [
    {kind:'reverse-percentage',cases:[{id:'a',reducedPrice:80,discountPercent:100}]},
    {kind:'linear-brackets',cases:[{id:'a',factor:0,offset:1,rightHandSide:7}]},
    {kind:'arithmetic-sequence',cases:[{id:'a',firstTerm:1,difference:2,termNumber:0}]},
    {kind:'right-triangle',cases:[{id:'a',legA:2,legB:3}]},
    {kind:'rate',cases:[{id:'a',distanceKm:10,timeMinutes:0}]},
    {kind:'missing-mean',cases:[{id:'a',mean:10,count:0,knownSum:0}]},
  ];
  for (const input of invalid) assert.throws(() => expandVariants([{...metadata,...input}]),/parameter|bound|triangle/i);
});
test('fractions, histogram density, bounds and rounded trigonometry have precise answers', () => {
  for (const [id,correct,incorrect] of [
    ['math-probability-fraction-a','3/8','5/8'],
    ['math-histograms-density-a','4','20'],
    ['math-bounds-limit-a','7.50','8'],
    ['math-bounds-calculation-a','106.25','96'],
    ['math-trigonometry-length-a','7.66','7.7'],
    ['math-trigonometry-angle-a','32.01','32.0'],
    ['math-rates-journey-a','13.3333','13.33'],
    ['math-rounding-significant-a','2350','2340'],
    ['math-mensuration-cylinder-surface-a','150.80','113.10'],
    ['math-mensuration-prism-volume-a','120','240'],
    ['math-circle-arc-a','6.28','37.70'],
    ['math-circle-inscribed-triangle-a','3','5'],
    ['math-circle-circumscribed-triangle-a','5','10'],
    ['math-higher-sine-rule-a','9.40','6.84'],
    ['math-higher-cosine-rule-a','7.21','10'],
    ['math-higher-space-diagonal-a','13','5'],
    ['math-higher-bearing-area-a','1732.05','3464.10'],
    ['math-higher-bearing-area-b','1800','0'],
    ['math-higher-pyramid-edge-a','9.71','15'],
    ['math-geometry-pythagoras-d','8.60','8.61'],
    ['math-trigonometry-choose-ratio-a','sin','tan'],
  ]) {
    const q = pack.questions.find(q => q.id === id)!;
    assert.deepEqual(grade(q,correct),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(q,incorrect),{kind:'graded',correct:false},id);
  }
});
test('decimal results and exact fractions follow their requested answer formats', () => {
  for (const q of pack.questions) {
    if (q.type !== 'number' || !/^-?\d+\.\d+$/.test(q.solution.answer) || /significant figures/.test(q.prompt)) continue;
    const [, places] = q.solution.answer.split('.');
    const words = ['two','three','four'][places.length - 2];
    assert.ok(words && q.prompt.includes(words+' decimal places'),q.id);
    assert.deepEqual(grade(q,q.solution.answer.replace('.',',')),{kind:'graded',correct:true},q.id);
    assert.equal(grade(q,'1/2').kind,'invalid',q.id);
  }
  const fraction = pack.questions.find(q => q.id === 'math-revision-a-fractions-add-a')!;
  assert.deepEqual(grade(fraction,'7/12'),{kind:'graded',correct:true});
  assert.deepEqual(grade(fraction,'0.5833'),{kind:'graded',correct:false});
});
test('every interactive topic has 100 or more distinct items at each eligible tier', () => {
  const short = [];
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) for (const level of topic.levelIds) {
    const prompts = new Set(pack.questions.filter(q => q.topicId === topic.id && q.levelIds.includes(level))
      .map(q => [q.context,q.prompt,...q.images?.map(image => image.alt) ?? []]
        .join(' ').toLowerCase().replace(/\s+/g,' ').trim()));
    if (prompts.size < 100) short.push(`${topic.id}/${level}: ${prompts.size}`);
  }
  assert.deepEqual(short,[]);
});

test('the expanded bank preserves the authored items and mock blueprints', async () => {
  const authored = JSON.parse(await readFile('content/mathematics/questions.json','utf8'));
  const compiled = new Map(pack.questions.map(q => [q.id,q]));
  for (const q of authored) {
    const output = compiled.get(q.id);
    assert.equal(output?.prompt,q.prompt,q.id);
    assert.deepEqual(output?.levelIds,q.levelIds,q.id);
    assert.equal(output?.solution.answer,q.solution.answer,q.id);
  }
  const exams = JSON.parse(await readFile('content/mathematics/exams.json','utf8'));
  assert.deepEqual(pack.exams,exams);
});

test('generated keys match independently worked examples from each subject group', () => {
  const examples = {
    'number-hcf-1':'7',
    'recurring-decimals-mixed-tenths-1':'97/90',
    'revision-p-calculator-three-significant-figures-13':'2350',
    'rates-density-1':'6',
    'higher-algebra-complete-square-1':'(x + 2)² + 1',
    'functions-composition-1':'8',
    'revision-s-simultaneous-equations-elimination-1':'x = 2, y = 1',
    'revision-i-travel-graphs-read-distance-25':'50 km',
    'circle-geometry-inscribed-circle-1':'1',
    'higher-triangles-cosine-rule-1':'3.61',
    'mensuration-cylinder-volume-1':'37.70',
    'statistics-grouped-mean-1':'20',
    'histograms-density-1':'2',
    'revision-o-venn-union-probability-1':'9/14',
  };
  for (const [suffix,answer] of Object.entries(examples)) {
    const q = pack.questions.find(item => item.id === `math-bank-${suffix}`);
    assert.ok(q?.type === 'single',suffix);
    assert.equal(q.solution.answer,answer,suffix);
    assert.deepEqual(grade(q,q.options.find(option => option.text === answer)!.id),{kind:'graded',correct:true},suffix);
  }
  const q = pack.questions.find(item => item.id === 'math-bank-bounds-possible-lengths-1');
  assert.ok(q?.type === 'multi');
  const ids = q.options.filter(option => ['10.5 cm','11.49 cm'].includes(option.text)).map(option => option.id);
  assert.equal(ids.length,2);
  assert.deepEqual(grade(q,ids),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,ids.slice(0,1)),{kind:'graded',correct:false});
});

test('the same Mathematics sources produce the same revision and question IDs', async () => {
  const next = await compileCourse('content/mathematics');
  assert.equal(next.revision,pack.revision);
  assert.deepEqual(next.questions.map(q => q.id),pack.questions.map(q => q.id));
});

test('every interactive Mathematics topic has a valid practice pool and the mocks sample all three subject groups', () => {
  for (const topic of pack.topics.filter(t => t.assessment === 'direct')) for (const level of topic.levelIds) {
    const questions = pack.questions.filter(q => q.topicId === topic.id && q.levelIds.includes(level));
    const families = new Set(questions.map(q => q.familyId));
    assert.ok(families.size >= 4,`${topic.id} at ${level}: only ${families.size} distinct task families`);
    for (const family of families) assert.ok(questions.filter(q => q.familyId === family).length >= 2,family);
    for (const count of [10,20] as const) {
      const attempt = startAttempt(pack,{mode:'practice',topicId:topic.id,levelId:level,count},{id:'test',now:1000,random:() => 0.5,progress:{results:{},lastVariantByFamily:{}}});
      const presented = new Set(attempt.questionIds);
      assert.equal(presented.size,count,`${topic.id} at ${level}`);
      assert.ok(attempt.questionIds.every(id => questions.some(q => q.id === id)),`${topic.id} at ${level}: an ineligible question`);
    }
  }
  for (const level of ['foundation','higher']) {
    const attempt = startAttempt(pack,{mode:'exam',blueprintId:`mathematics-${level}-practice`},{id:'test',now:1000,random:() => 0.5,progress:{results:{},lastVariantByFamily:{}}});
    const questions = attempt.questionIds.map(id => pack.questions.find(q => q.id === id)!);
    assert.equal(questions.length,20);
    assert.equal(new Set(questions.map(q => q.familyId)).size,20);
    assert.equal(attempt.deadlineAt,2401000);
    assert.ok(questions.every(q => q.levelIds.includes(level)));
    const groupCounts = [0,0,0], advancedCounts = [0,0,0];
    for (const q of questions) {
      const chapter = Number(q.objectiveIds[0].split('-')[2].split('.')[0]);
      const group = chapter <= 3 ? 0 : chapter <= 5 ? 1 : 2;
      groupCounts[group]++;
      if (!q.levelIds.includes('foundation')) advancedCounts[group]++;
    }
    assert.deepEqual(groupCounts,[12,5,3]);
    assert.deepEqual(advancedCounts,level === 'higher' ? [6,2,1] : [0,0,0]);
  }
  assert.equal('templates' in pack,false);
});

test('the spinner offers only one set of the three possible letters', () => {
  const question = pack.questions.find(q => q.id === 'math-single-event-outcome-list-b');
  assert.ok(question?.type === 'single');
  const valid = question.options.filter(o => /^\{[BOK](?:, [BOK])*\}$/.test(o.text) && new Set(o.text.slice(1,-1).split(', ')).size === 3);
  assert.deepEqual(valid.map(o => o.id),[question.correctOptionId]);
});

test('each standard-form option denotes a different number', () => {
  for (let i=1;i<=25;i++) {
    const question = pack.questions.find(q => q.id === `math-bank-standard-form-express-${i}`);
    assert.ok(question?.type === 'single');
    const values = question.options.map(o => {
      const [coefficient,exponent] = o.text.split(' × 10');
      return Math.round(Number(coefficient)*10)*10**('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(exponent)-1);
    });
    assert.equal(new Set(values).size,question.options.length,question.id);
  }
});

test('Higher practice covers cumulative frequency and grades graph answers', () => {
  for (const id of ['4MA1-H-6.1B','4MA1-H-6.1C','4MA1-H-6.2A','4MA1-H-6.2D']) {
    assert.equal(pack.coverage.find(row => row.objectiveId === id)?.status,'supported',id);
  }
  assert.equal(pack.coverage.find(row => row.objectiveId === '4MA1-H-6.1B')?.selfCheckTopicId,'cumulative-frequency');
  for (const [suffix,correct,incorrect] of [
    ['plot-a','point-b','point-a'],
    ['read-b','answer','distractor-1'],
    ['median-a','answer','distractor-1'],
    ['iqr-b','answer','distractor-1'],
  ]) {
    const question = pack.questions.find(q => q.id === `math-cumulative-${suffix}`)!;
    assert.deepEqual(question.levelIds,['higher']);
    assert.equal(question.type,'single');
    assert.deepEqual(grade(question,correct),{kind:'graded',correct:true},suffix);
    assert.deepEqual(grade(question,incorrect),{kind:'graded',correct:false},suffix);
  }
  const iqr = pack.questions.find(q => q.id === 'math-cumulative-iqr-b')!;
  assert.equal(iqr.type,'single');
  if (iqr.type === 'single') assert.equal(iqr.options.find(o => o.id === iqr.correctOptionId)?.text,'23.33 minutes');
});

test('symmetry is practised at both tiers and distinguishes reflection from rotation', () => {
  for (const level of ['foundation','higher']) {
    assert.equal(pack.coverage.find(row => row.objectiveId === '4MA1-F-4.3A' && row.levelId === level)?.practiceTopicId,'symmetry');
  }
  const reflections = pack.questions.find(q => q.id === 'math-symmetry-line-a')!;
  const rotation = pack.questions.find(q => q.id === 'math-symmetry-rotation-a')!;
  assert.deepEqual(grade(reflections,['kite','t']),{kind:'graded',correct:true});
  assert.deepEqual(grade(reflections,['kite','t','parallelogram']),{kind:'graded',correct:false});
  assert.deepEqual(grade(rotation,'two'),{kind:'graded',correct:true});
  assert.deepEqual(grade(rotation,'one'),{kind:'graded',correct:false});
});

test('number practice handles signed order, recurring decimals and surds without accepting common errors', () => {
  for (const [id,expected,wrong] of [
    ['math-integer-operation-order-a','24','8/3'],
    ['math-fraction-mixed-add-subtract-b','2 and 5/8','3 and 3/8'],
    ['math-decimal-exact-fraction-a','4/125','4/25'],
    ['math-recurring-fraction-b','5/18','27/99'],
    ['math-rationalise-denominator-b','(3 + √5)/4','(3 + √5)/14'],
  ]) {
    const question = pack.questions.find(q => q.id === id);
    assert.ok(question?.type === 'single',id);
    const option = (text: string) => question.options.find(o => o.text === text)!.id;
    assert.deepEqual(grade(question,option(expected)),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(question,option(wrong)),{kind:'graded',correct:false},id);
  }
  assert.deepEqual(pack.coverage.filter(row => row.objectiveId === '4MA1-H-1.3A').map(row => [row.levelId,row.practiceTopicId]),[['higher','recurring-decimals']]);
});

test('school number and algebra practice rejects common alternative calculations at the right tier', () => {
  for (const [suffix,correct,wrong,higherOnly] of [
    ['percentages-compound-balance-1','10609','10600',false],
    ['percentages-successive-rates-1','-11.20%','-9.00%',true],
    ['percentages-find-percent-change-2','-6','6',false],
    ['revision-a-fractions-subtract-unlike-1','3/10','7/10',false],
    ['revision-a-fractions-divide-unlike-1','14/15','10/21',false],
    ['quadratics-expand-square-1','x² − 4x + 4','x² + 4',false],
    ['higher-algebra-factorise-leading-coefficient-1','(2x + 1)(x + 1)','(2x − 1)(x − 1)',true],
    ['higher-algebra-divide-variable-fractions-1','x/(x + 1)','x(x + 1)/4',true],
    ['revision-c-surds-powers-rationalise-conjugate-1','(3 − √2)/7','(3 + √2)/7',true],
  ] as const) {
    const q = pack.questions.find(q => q.id === `math-bank-${suffix}`);
    assert.ok(q?.type === 'single',suffix);
    assert.deepEqual(q.levelIds,higherOnly ? ['higher'] : ['foundation','higher'],suffix);
    const option = (text: string) => q.options.find(item => item.text === text)!.id;
    assert.deepEqual(grade(q,option(correct)),{kind:'graded',correct:true},suffix);
    assert.deepEqual(grade(q,option(wrong)),{kind:'graded',correct:false},suffix);
  }
});

test('Higher school practice distinguishes intermediate results from the final answer', () => {
  for (const [id,correct,wrong] of [
    ['math-unknown-count-draw-a','6','10'],
    ['math-chord-total-b','5 cm','4 cm'],
    ['math-volume-total-area-ratio-a','80 cm³ and 270 cm³','140 cm³ and 210 cm³'],
    ['math-cone-hemisphere-cut-a','90π cm³','108π cm³'],
    ['math-inverse-sector-perimeter-b','120°','240°'],
    ['math-chained-proportion-a','y = 432/t²','y = 36/t'],
  ]) {
    const q = pack.questions.find(q => q.id === id);
    assert.ok(q?.type === 'single',id);
    assert.deepEqual(q.levelIds,['higher'],id);
    assert.deepEqual(grade(q,q.options.find(o => o.text === correct)!.id),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(q,q.options.find(o => o.text === wrong)!.id),{kind:'graded',correct:false},id);
  }
});

test('every number and number system clause has practice at its official level', () => {
  const topicRows = pack.coverage.filter(row => /^4MA1-[FH]-1\./.test(row.objectiveId));
  assert.equal(topicRows.filter(row => row.levelId === 'foundation').length,53);
  assert.equal(topicRows.filter(row => row.levelId === 'higher').length,65);
  assert.deepEqual(topicRows.filter(row => row.status === 'missing'),[]);
  for (const level of ['foundation','higher']) {
    assert.equal(topicRows.find(row => row.objectiveId === '4MA1-F-1.5E' && row.levelId === level)?.selfCheckTopicId,'sets');
  }
});

test('equations and formulae have appropriate practice at both Pearson tiers', () => {
  const rows = pack.coverage.filter(row => /^4MA1-[FH]-2\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'foundation').length,25);
  assert.equal(rows.filter(row => row.levelId === 'higher').length,41);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  const proof = rows.filter(row => row.objectiveId === '4MA1-H-2.2E');
  assert.deepEqual(proof.map(row => [row.levelId,row.status,row.selfCheckTopicId,row.practiceTopicId]),[['higher','self-check','higher-algebra',null]]);
  const question = pack.questions.find(q => q.id === 'math-linear-quadratic-intersections-b');
  assert.ok(question?.type === 'single');
  const expected = question.options.find(o => o.text === '(−4, −3) and (3, 4)')!;
  const incomplete = question.options.find(o => o.text === '(−4, −3) only')!;
  assert.deepEqual(grade(question,expected.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,incomplete.id),{kind:'graded',correct:false});
});

test('sequences and graphs include drawing and tangent work at the correct tier', () => {
  const rows = pack.coverage.filter(row => /^4MA1-[FH]-3\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'foundation').length,12);
  assert.equal(rows.filter(row => row.levelId === 'higher').length,31);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(rows.filter(row => row.objectiveId === '4MA1-H-3.3D').map(row => [row.levelId,row.selfCheckTopicId]),[['higher','higher-graphs']]);
  const question = pack.questions.find(q => q.id === 'math-differentiate-motion-twice-a');
  assert.ok(question?.type === 'single');
  assert.deepEqual(grade(question,question.options.find(o => o.text === '8 m/s and −2 m/s²')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(question,question.options.find(o => o.text === '8 m/s and 2 m/s²')!.id),{kind:'graded',correct:false});
});

test('geometry practice separates protractor construction from graded scale calculations', () => {
  const rows = pack.coverage.filter(row => /^4MA1-F-4\.[1-5][A-Z]$/.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'foundation').length,23);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  for (const id of ['4MA1-F-4.4E','4MA1-F-4.5A','4MA1-F-4.5B','4MA1-F-4.5D']) {
    assert.deepEqual(rows.filter(row => row.objectiveId === id).map(row => [row.selfCheckTopicId,row.practiceTopicId]),[['constructions',null],['constructions',null]]);
  }
  const question = pack.questions.find(q => q.id === 'math-pressure-compound-measure-a');
  assert.ok(question?.type === 'single');
  assert.deepEqual(grade(question,question.options.find(o => o.text === '3000 N/m²')!.id),{kind:'graded',correct:true});
});

test('Pearson geometry links appropriate practice for all clauses including geometric reasoning', () => {
  const rows = pack.coverage.filter(row => /^4MA1-[FH]-4\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'foundation').length,42);
  assert.equal(rows.filter(row => row.levelId === 'higher').length,57);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(rows.filter(row => row.objectiveId === '4MA1-H-4.7A').map(row => [row.levelId,row.selfCheckTopicId,row.practiceTopicId]),[['higher','circle-geometry',null]]);
  for (const [id,correct,incorrect] of [
    ['math-full-sector-perimeter-a','(16 + 4π) cm','4π cm'],
    ['math-external-intersecting-chords-b','5 cm','9 cm'],
    ['math-combined-area-and-volume-similarity-a','270 cm³','180 cm³'],
  ]) {
    const q = pack.questions.find(q => q.id === id);
    assert.ok(q?.type === 'single',id);
    assert.deepEqual(grade(q,q.options.find(o => o.text === correct)!.id),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(q,q.options.find(o => o.text === incorrect)!.id),{kind:'graded',correct:false},id);
  }
});

test('vector and transformation clauses provide complete descriptions and written constructions', () => {
  const rows = pack.coverage.filter(row => /^4MA1-[FH]-5\./.test(row.objectiveId));
  assert.equal(rows.filter(row => row.levelId === 'foundation').length,13);
  assert.equal(rows.filter(row => row.levelId === 'higher').length,20);
  assert.deepEqual(rows.filter(row => row.status === 'missing'),[]);
  assert.deepEqual(rows.filter(row => row.objectiveId === '4MA1-H-5.1G').map(row => [row.levelId,row.selfCheckTopicId,row.practiceTopicId]),[['higher','vectors',null]]);
  const q = pack.questions.find(q => q.id === 'math-enlarge-with-nonorigin-centre-a');
  assert.ok(q?.type === 'single');
  assert.deepEqual(grade(q,q.options.find(o => o.text === '(7, 9)')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,q.options.find(o => o.text === '(8, 10)')!.id),{kind:'graded',correct:false});
});

test('every Pearson clause has eligible practice, with models for data drawing tasks', () => {
  assert.equal(pack.coverage.filter(row => row.levelId === 'foundation').length,163);
  assert.equal(pack.coverage.filter(row => row.levelId === 'higher').length,243);
  assert.deepEqual(pack.coverage.filter(row => row.status === 'missing'),[]);
  for (const [id,level,topic] of [
    ['4MA1-F-6.1A','foundation','data-presentation'],
    ['4MA1-H-6.1A','higher','histograms'],
    ['4MA1-H-6.3A','higher','probability'],
  ]) assert.equal(pack.coverage.find(row => row.objectiveId === id && row.levelId === level)?.selfCheckTopicId,topic);
  const written = pack.lessons.find(lesson => lesson.topicId === 'paper-style-practice');
  assert.deepEqual(written?.selfChecks?.map(task => task.levelIds),[['foundation'],['higher']]);
  for (const task of written?.selfChecks ?? []) assert.ok((task.taskHtml.match(/<li>/g)?.length ?? 0) >= 4);
  const q = pack.questions.find(q => q.id === 'math-combine-probability-cases-b');
  assert.ok(q?.type === 'single');
  assert.deepEqual(grade(q,q.options.find(o => o.text === '8/15')!.id),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,q.options.find(o => o.text === '4/15')!.id),{kind:'graded',correct:false});
});

test('composite solid questions subtract the missing volume and remain Higher only', () => {
  for (const [id,answer,mistake] of [
    ['math-hemispherical-shell-volume-a','78π cm³','156π cm³'],
    ['math-truncated-cone-volume-a','416π/3 cm³','96π cm³'],
  ]) {
    const q = pack.questions.find(q => q.id === id);
    assert.ok(q?.type === 'single',id);
    assert.deepEqual(q.levelIds,['higher']);
    assert.deepEqual(grade(q,q.options.find(o => o.text === answer)!.id),{kind:'graded',correct:true},id);
    assert.deepEqual(grade(q,q.options.find(o => o.text === mistake)!.id),{kind:'graded',correct:false},id);
  }
});

test('school-style sets and coordinate problems grade complete results, not intermediate values', () => {
  for (const [id, correct, wrong] of [
    ['math-cube-multiplier-a', '75', '15'],
    ['math-constrained-subset-a', '{6, 10, 14}', '{2, 6, 10}'],
    ['math-disjoint-set-reason-a', 'No; 36 belongs to both sets', 'Yes; 36 is not a square'],
    ['math-three-set-count-a', '4', '6'],
    ['math-three-set-probability-a', '5/12', '5/18'],
    ['math-coordinate-bisector-a', '(7, 1)', '(3, 3)'],
    ['math-line-circle-distance-a', '6√2', '6'],
    ['math-semicircle-reason-a', '90°, because the angle in a semicircle is a right angle', '90°, because all chords are diameters'],
    ['math-compound-three-years-a', '£1157.63', '£1150.00'],
    ['math-three-set-probability-b', '1/3', '2/3'],
    ['math-line-circle-distance-b', '4√2', '2√10'],
    ['math-compound-three-years-b', '£2584.54', '£2580.00'],
  ]) {
    const q = pack.questions.find(q => q.id === id);
    assert.ok(q?.type === 'single', id);
    assert.deepEqual(grade(q, q.options.find(o => o.text === correct)!.id), {kind:'graded',correct:true}, id);
    assert.deepEqual(grade(q, q.options.find(o => o.text === wrong)!.id), {kind:'graded',correct:false}, id);
  }
});
