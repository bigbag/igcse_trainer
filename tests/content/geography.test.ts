import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compileCourse } from '../../scripts/build-content.ts';
import { topicSections } from '../../src/views/topic-sections.ts';
import { grade } from '../../src/grading.ts';

const inventory = JSON.parse(await readFile('tests/content/inventory/geography.json','utf8')) as {
  qualificationCashIn: string;
  unitCodes: string[];
  rows: {unit:number; topic:string; clauses:string[]; practice:'checked'|'self-check'}[];
};
const pack = await compileCourse('content/geography');

test('independent inventory has local material and required practice for every clause', () => {
  assert.equal(pack.course.syllabusCode,inventory.qualificationCashIn);
  assert.equal(pack.objectives.length,inventory.rows.reduce((sum,row) => sum+row.clauses.length,0));
  for (const row of inventory.rows) for (const clause of row.clauses) {
    const objective = pack.objectives.find(item => item.id === `geography-${row.unit}-${clause.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-').replace(/-$/,'')}`);
    assert.ok(objective,`${row.topic}: ${clause}`);
    const coverage = pack.coverage.find(item => item.objectiveId === objective.id && item.levelId === 'standard');
    assert.equal(coverage?.materialTopicId,row.topic,objective.id);
    assert.notEqual(coverage?.status,'missing',objective.id);
    if (row.practice === 'checked') assert.equal(coverage?.practiceTopicId,row.topic,objective.id);
    else assert.equal(coverage?.selfCheckTopicId,row.topic,objective.id);
  }
});

test('unit headings partition the standard catalogue', () => {
  const sections = topicSections(pack,'standard');
  assert.deepEqual(sections.map(section => section.title),['Unit 1: Physical Geography','Unit 2: Human Geography']);
  const ids = sections.flatMap(section => section.topics.map(topic => topic.id));
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual([...ids].sort(),pack.topics.filter(topic => topic.levelIds.includes('standard')).map(topic => topic.id).sort());
});

test('timed mock families stay in their units and link to eligible papers', () => {
  const sections = topicSections(pack,'standard');
  for (const unit of [1,2]) {
    const exam = pack.exams.find(item => item.id === `geography-unit-${unit}`);
    assert.ok(exam);
    assert.match(exam.title,/timed practice/i);
    assert.equal(exam.durationMinutes,30);
    assert.equal(exam.sections.reduce((sum,section) => sum + section.count,0),20);
    const paper = pack.topics.find(topic => topic.id === `unit-${unit}-paper`);
    assert.equal(exam.paperTopicId,paper?.id);
    assert.ok(paper?.levelIds.includes('standard'));
    const eligible = new Set(sections[unit-1].topics.map(topic => topic.id));
    for (const section of exam.sections) for (const family of section.familyIds) {
      const questions = pack.questions.filter(question => question.familyId === family);
      assert.ok(questions.length >= 2,family);
      assert.ok(questions.every(question => eligible.has(question.topicId)),family);
    }
  }
});

test('simulated corridor readings and river discharge are reproducible', async () => {
  const urban = await readFile('content/geography/lessons/urban-fieldwork.md','utf8');
  for (const [site,readings] of [['Siam','72, 74, 73'],['Asok','76, 78, 77'],['Punnawithi','68, 70, 69'],['Bearing','65, 67, 66']]) {
    assert.ok(urban.includes(`| ${site} |`) && urban.includes(readings),site);
  }
  assert.match(urban,/simulated/i);
  const river = await readFile('content/geography/lessons/river-fieldwork.md','utf8');
  const match = /^\| B \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \|$/m.exec(river);
  assert.ok(match);
  const [,width,depth,distance,time,factor,fall,horizontal] = match.map(Number);
  assert.equal(width * depth * distance / time * factor,1.5);
  assert.equal(fall / horizontal,0.01);
  assert.match(river,/1\.50 m³\/s/);
});

test('urban fieldwork practice grades percentages and missing data without conflating units', () => {
  for (const [id,key,wrong] of [
    ['human-bangkok-matched-aerial-1','30 percentage points','100 percentage points'],
    ['human-bangkok-air-log-1','17 µg/m³','17 AQI units'],
    ['human-bangkok-survey-quality-1','Keep the five observed scores and report that a six-indicator total is unavailable.','Replace NC with 0 and report a total of +3.'],
    ['human-bangkok-count-rates-a','Site A by 2 pedestrians per minute','Site B by 10 pedestrians per minute'],
    ['human-bangkok-noise-comparison-a','62 dB','47 dB'],
    ['human-bangkok-questionnaire-summary-b','61.54%','53.33%'],
  ]) {
    const q = pack.questions.find(question => question.id === id);
    assert.ok(q?.type === 'single');
    assert.deepEqual(grade(q,q.options.find(option => option.text === key)!.id),{kind:'graded',correct:true});
    assert.deepEqual(grade(q,q.options.find(option => option.text === wrong)!.id),{kind:'graded',correct:false});
  }
});
