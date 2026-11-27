import test from 'node:test';
import assert from 'node:assert/strict';
import { startAttempt, transition } from '../src/attempts.ts';
import { emptyProgress, recordCompletedAttempt, topicStatuses, withoutCourseProgress } from '../src/learner-progress.ts';
import type { CourseId, LearnerState } from '../src/content/types.ts';
import { pack } from './fixtures/course.ts';

function learner(): LearnerState { return {schemaVersion:2,courseId:'mathematics',levelId:'foundation',courses:{},activeAttempt:null}; }
function practice(id: string, courseId: CourseId = 'mathematics') {
  const p = pack(); p.course.id = courseId;
  return startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},{id,now:1000,random:() => 0.25,progress:emptyProgress()});
}
function finish(attempt: ReturnType<typeof practice>, now: number) {
  for (const questionId of attempt.questionIds) {
    transition(attempt,{type:'answer',questionId,value:'-1'},now);
    transition(attempt,{type:'submit-answer'},now);
    transition(attempt,{type:'next'},now);
  }
}

test('practice status is specific to the course and level and a repeat retains the last completed result', () => {
  const state = learner(), draft = practice('first');
  assert.deepEqual(topicStatuses('mathematics',undefined,'foundation',null),{last:new Map(),draftTopicId:undefined});
  recordCompletedAttempt(state,draft);
  assert.equal(state.courses.mathematics,undefined);
  assert.equal(topicStatuses('mathematics',undefined,'foundation',draft).draftTopicId,'percentages');
  finish(draft,2000);
  recordCompletedAttempt(state,draft);
  const repeat = practice('repeat');
  const statuses = topicStatuses('mathematics',state.courses.mathematics,'foundation',repeat);
  assert.equal(statuses.last.get('percentages')?.correct,0);
  assert.equal(statuses.last.get('percentages')?.total,4);
  assert.equal(statuses.draftTopicId,'percentages');
  assert.deepEqual(topicStatuses('mathematics',state.courses.mathematics,'higher',repeat),{last:new Map(),draftTopicId:undefined});
  assert.equal(topicStatuses('biology',undefined,'foundation',repeat).draftTopicId,undefined);
});

test('mock expiry records exactly one session without marking a topic as complete', () => {
  const state = learner();
  const p = pack();
  const exam = startAttempt(p,{mode:'exam',blueprintId:'maths-practice'},{id:'mock',now:1000,random:() => 0.25,progress:emptyProgress()});
  transition(exam,{type:'tick'},61000);
  recordCompletedAttempt(state,exam);
  transition(exam,{type:'tick'},62000);
  recordCompletedAttempt(state,exam);
  assert.deepEqual(state.courses.mathematics?.history.map(entry => [entry.id,entry.correct,entry.completedAt]),[['mock',0,61000]]);
  assert.equal(topicStatuses('mathematics',state.courses.mathematics,'foundation',null).last.size,0);
});

test('reset clears all selected subjects and leaves the unselected course and its draft', () => {
  const state = learner();
  for (const course of ['biology','ib-biology','mathematics'] as const) {
    const old = practice('old',course), latest = practice('latest',course);
    finish(latest,3000); recordCompletedAttempt(state,latest);
    finish(old,2000); recordCompletedAttempt(state,old);
    state.courses[course]!.oldDrafts.push(practice('archived',course));
  }
  state.activeAttempt = practice('in-progress','ib-biology');
  const next = withoutCourseProgress(state,['biology','mathematics']);
  assert.equal(next.courses.biology,undefined);
  assert.equal(next.courses.mathematics,undefined);
  assert.equal(state.courses.biology?.history.length,2);
  assert.deepEqual(next.courses['ib-biology']?.history.map(entry => entry.id),['latest','old']);
  assert.deepEqual(next.courses['ib-biology'],state.courses['ib-biology']);
  assert.equal(next.activeAttempt,state.activeAttempt);
  assert.equal(withoutCourseProgress(next,['ib-biology']).activeAttempt,null);
});
