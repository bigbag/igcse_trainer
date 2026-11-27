import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { source } from './fixtures/course.ts';
import { validateCourse, parsePack } from '../src/content/validate.ts';
import { compileCourse } from '../scripts/build-content.ts';
import { compileMarkdown } from '../scripts/markdown.ts';
import type { CourseSource } from '../src/content/types.ts';

test('rejects content that cannot provide a usable or correctly graded question', () => {
  const mutations = [
    (s: CourseSource) => { s.questions[1].id = s.questions[0].id; },
    (s: CourseSource) => { s.questions[0].solution.steps = []; },
    (s: CourseSource) => { s.questions[0].objectiveIds = ['missing']; },
    (s: CourseSource) => { s.questions[0].objectiveIds = ['uncovered']; },
    (s: CourseSource) => { s.questions[0].images = [{src:'../../secret.png',alt:'diagram'}]; },
    (s: CourseSource) => { s.questions[0].images = [{src:'shape.svg',alt:''}]; },
    (s: CourseSource) => { s.questions[1].levelIds = ['higher']; },
    (s: CourseSource) => { s.exams[0].sections[0].count = 3; },
  ];
  for (const mutate of mutations) {
    const s = source(); mutate(s);
    const result = validateCourse(s);
    assert.equal(result.ok, false);
    if (!result.ok) assert.ok(result.errors.some(error => error.path.length && error.message.length));
  }
});

test('rejects arrays where content metadata requires an enum string', () => {
  const s = source();
  for (const value of [
    {...s,course:{...s.course,id:['mathematics']}},
    {...s,objectives:s.objectives.map(o => ({...o,assessment:['direct']}))},
    {...s,topics:s.topics.map(t => ({...t,assessment:['direct']}))},
    {...s,questions:s.questions.map(q => ({...q,answerLang:['en']}))},
    {...s,audit:s.audit.map(a => ({...a,rights:['original']}))},
    {...s,audit:s.audit.map(a => ({...a,decision:['rewritten']}))},
  ]) assert.equal(validateCourse(value).ok,false);
});

test('rejects duplicate correct choice IDs and unknown options', () => {
  const s = source();
  const base = s.questions[0];
  s.questions[0] = {...base,type:'multi',options:[{id:'a',text:'One'},{id:'b',text:'Two'}],correctOptionIds:['a','a']};
  assert.equal(validateCourse(s).ok,false);
  s.questions[0].correctOptionIds = ['absent'];
  assert.equal(validateCourse(s).ok,false);
});

test('a mock paper link requires a written task at the mock level', () => {
  const s = source();
  s.exams[0].paperTopicId = 'practice-paper';
  const task = {objectiveIds:['uncovered'],levelIds:['foundation'],source:'lessons/mock-task.md'};
  s.topics.push({id:'practice-paper',title:'Practice paper',assessment:'support-only',levelIds:['foundation','higher'],objectiveIds:task.objectiveIds,lessonSource:'lessons/mock.md',selfChecks:[task]});
  assert.equal(validateCourse(s).ok,true);
  for (const paperTopicId of ['missing','percentages','../practice-paper']) {
    assert.equal(validateCourse({...s,exams:[{...s.exams[0],paperTopicId}]}).ok,false,paperTopicId);
  }
  assert.equal(validateCourse({...s,topics:[s.topics[0],{...s.topics[1],id:'practice:paper'}],exams:[{...s.exams[0],paperTopicId:'practice:paper'}]}).ok,false);
  task.levelIds = ['higher'];
  assert.equal(validateCourse(s).ok,false);
  delete s.topics[1].selfChecks;
  assert.equal(validateCourse(s).ok,false);
});

test('compiles lessons and preserves missing syllabus coverage without leaking audits', async () => {
  const dir = await mkdtemp(join(tmpdir(),'study-course-'));
  try {
    const s = source();
    s.course.id = 'biology';
    s.objectives.push(
      {id:'higher-practice',title:'Compound percentages',levelIds:['foundation','higher'],assessment:'direct',sourceReference:'Specification section 1.6'},
      {id:'explain',title:'Explain a percentage method',levelIds:['foundation','higher'],assessment:'support-only',sourceReference:'Specification section 1.6'},
      {id:'draw',title:'Draw a percentage bar',levelIds:['foundation','higher'],assessment:'support-only',sourceReference:'Specification section 1.6'},
    );
    s.topics[0].objectiveIds.push('higher-practice','explain','draw');
    s.topics[0].selfChecks = [{objectiveIds:['explain'],levelIds:['higher'],source:'lessons/explain.md'}];
    s.questions.push(...s.questions.slice(0,2).map((question,i) => ({
      ...question,id:`compound-${i}`,familyId:'compound',levelIds:['higher'],objectiveIds:['higher-practice'],
    })));
    await mkdir(join(dir,'lessons'));
    await writeFile(join(dir,'course.json'),JSON.stringify({course:s.course,objectives:s.objectives}));
    for (const key of ['topics','questions','exams','audit'] as const) await writeFile(join(dir,key+'.json'),JSON.stringify(s[key]));
    await writeFile(join(dir,'lessons','percentages.md'),'# Percentages\n\nDivide by the remaining proportion.');
    await writeFile(join(dir,'lessons','explain.md'),'## Task\n\nExplain why the result is less than half.\n\n## Model\n\nMultiply one half by a factor less than one.\n\n## Criteria\n\nName the multiplier and compare it with one.');
    const pack = await compileCourse(dir);
    assert.match(pack.lessons[0].html,/<h1>Percentages<\/h1>/);
    assert.equal(pack.coverage.find(row => row.objectiveId === 'uncovered')?.status,'missing');
    assert.deepEqual(pack.coverage.filter(row => row.objectiveId === 'higher-practice').map(row => [row.levelId,row.status,row.practiceTopicId]),[
      ['foundation','missing',null],['higher','supported','percentages'],
    ]);
    assert.deepEqual(pack.coverage.filter(row => row.objectiveId === 'explain').map(row => [row.levelId,row.status,row.selfCheckTopicId]),[
      ['foundation','missing',null],['higher','self-check','percentages'],
    ]);
    assert.equal(pack.coverage.find(row => row.objectiveId === 'draw')?.status,'missing');
    assert.match(pack.lessons[0].selfChecks?.[0].modelHtml ?? '',/Multiply one half/);
    assert.equal('audit' in pack,false);
    assert.equal(parsePack(JSON.parse(JSON.stringify(pack))).revision,pack.revision);
    assert.throws(() => parsePack({...pack,coverage:pack.coverage.map(row => ({...row,status:[row.status]}))}));
    assert.throws(() => parsePack({...pack,coverage:[...pack.coverage,pack.coverage[0]]}),/Duplicate coverage/);
    assert.throws(() => parsePack({...pack,coverage:pack.coverage.slice(1)}),/Missing coverage/);
    const changed = {...pack, questions:pack.questions.slice(1)};
    assert.throws(() => parsePack(changed));
    await writeFile(join(dir,'lessons','explain.md'),'## Task\n\nExplain why the result is less than half.\n\n## Model\n\nMultiply one half by a factor less than one.');
    await assert.rejects(compileCourse(dir),/Task, Model and Criteria/);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('rebuilding removes retired generated assets and leaves local files alone', async () => {
  const dir = await mkdtemp(join(tmpdir(),'study-release-'));
  try {
    const course = join(dir,'content','biology');
    const s = source();
    s.course.id = 'biology';
    s.questions[0].images = [{src:'assets/chart.svg',alt:'Bar chart'}];
    await mkdir(join(course,'lessons'),{recursive:true});
    await mkdir(join(course,'assets'));
    await mkdir(join(dir,'public','data'),{recursive:true});
    await writeFile(join(dir,'public','data','private-note.txt'),'not part of the release');
    await writeFile(join(dir,'content','catalog.json'),'["biology"]');
    await writeFile(join(course,'course.json'),JSON.stringify({course:s.course,objectives:s.objectives}));
    for (const key of ['topics','questions','exams','audit'] as const) await writeFile(join(course,key+'.json'),JSON.stringify(s[key]));
    await writeFile(join(course,'lessons','percentages.md'),'# Percentages');
    await writeFile(join(course,'assets','chart.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>');
    const script = fileURLToPath(new URL('../scripts/build-content.ts',import.meta.url));
    const build = () => execFileSync(process.execPath,[script],{cwd:dir});
    build();
    const data = join(dir,'.generated','data');
    assert.deepEqual(await readdir(join(data,'assets','biology')),['chart.svg']);
    await writeFile(join(dir,'.generated','unused.txt'),'leftover');
    delete s.questions[0].images;
    await writeFile(join(course,'questions.json'),JSON.stringify(s.questions));
    build();
    assert.deepEqual((await readdir(data)).sort(),['biology.json','catalog.json']);
    assert.deepEqual(await readdir(join(dir,'.generated')),['data']);
    assert.equal(await readFile(join(dir,'public','data','private-note.txt'),'utf8'),'not part of the release');
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('author markup cannot execute scripts or fetch required images from another site', () => {
  const html = compileMarkdown('<script>alert(1)</script>\n\n[click](javascript:alert%281%29)');
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('href="javascript:'));
  assert.throws(() => compileMarkdown('![Diagram](https://example.com/picture.png)'));
  assert.match(compileMarkdown('[Reference](https://example.com/syllabus)'),/href="https:\/\/example.com\/syllabus"/);
});

test('wide diagrams generate a keyboard-focusable scroll region without relaxing image safety', () => {
  const html = compileMarkdown('![Axes with numbered ticks](assets/chart.svg "wide")','data/assets/mathematics/');
  assert.match(html,/<span class="wide-diagram" role="region" aria-label="Scrollable diagram" tabindex="0"><img src="data\/assets\/mathematics\/chart.svg" alt="Axes with numbered ticks"/);
  assert.throws(() => compileMarkdown('![Axes](https://example.com/chart.svg "wide")'));
});
