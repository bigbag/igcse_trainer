import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compileCourse } from '../../scripts/build-content.ts';
import { topicSections } from '../../src/views/topic-sections.ts';
import { grade } from '../../src/grading.ts';

const inventory: { id: string; assessment: 'direct' | 'support-only'; topicId: string }[] = JSON.parse(await readFile('tests/content/inventory/computer-science.json', 'utf8'));
const pack = await compileCourse('content/computer-science');

test('every independent syllabus objective has material and suitable practice', () => {
  assert.deepEqual(new Set(pack.objectives.map(o => o.id)), new Set(inventory.map(o => o.id)));
  for (const item of inventory) {
    const objective = pack.objectives.find(o => o.id === item.id)!;
    const row = pack.coverage.find(r => r.objectiveId === item.id && r.levelId === 'standard');
    assert.equal(objective.assessment, item.assessment, item.id);
    assert.equal(row?.materialTopicId, item.topicId, item.id);
    if (item.assessment === 'direct') assert.ok(row?.practiceTopicId, item.id);
    else assert.ok(row?.selfCheckTopicId && pack.lessons.find(l => l.topicId === row.selfCheckTopicId)?.selfChecks?.length, item.id);
  }
});

test('each mock contains 20 paper-specific families and lasts 30 minutes', () => {
  const sections = topicSections(pack, 'standard');
  assert.deepEqual(sections.map(s => s.title), ['Paper 1: Computer Systems', 'Paper 2: Algorithms, Programming and Logic']);
  const assigned = sections.flatMap(s => s.topics.map(t => t.id));
  assert.equal(new Set(assigned).size, pack.topics.length);
  for (const [index, examId] of ['cs-paper-1', 'cs-paper-2'].entries()) {
    const exam = pack.exams.find(e => e.id === examId)!;
    assert.equal(exam.durationMinutes, 30);
    assert.equal(exam.paperTopicId, `paper-${index + 1}`);
    assert.equal(exam.sections.reduce((sum, section) => sum + section.count, 0), 20);
    const topics = new Set(sections[index].topics.map(t => t.id));
    for (const section of exam.sections) for (const family of section.familyIds) {
      const questions = pack.questions.filter(q => q.familyId === family);
      assert.ok(questions.length >= 2, family);
      assert.ok(questions.every(q => topics.has(q.topicId)), family);
    }
  }
});

test('signed conversion and trace table use independently calculated answers', () => {
  const signed = pack.questions.find(q => q.id === 'cs-twos-complement-negative-13')!;
  assert.deepEqual(grade(signed, '11110011'), {kind: 'graded', correct: true});
  assert.deepEqual(grade(signed, '10001101'), {kind: 'graded', correct: false});
  const trace = pack.questions.find(q => q.id === 'cs-trace-total-2-4-3')!;
  assert.deepEqual(grade(trace, '9'), {kind: 'graded', correct: true});
  assert.deepEqual(grade(trace, '7'), {kind: 'graded', correct: false});
});

test('paper 2 includes a worked 15-mark scenario with criteria', () => {
  const lesson = pack.lessons.find(l => l.topicId === 'paper-2')!;
  assert.ok(lesson.selfChecks?.some(c => /15.mark/i.test(c.taskHtml) && /FOR|WHILE|REPEAT/.test(c.modelHtml) && /15/.test(c.criteriaHtml)));
});
