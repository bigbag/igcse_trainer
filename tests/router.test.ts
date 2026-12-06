import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, resolveRoute } from '../src/router.ts';
import { startAttempt, transition } from '../src/attempts.ts';
import { pack } from './fixtures/course.ts';
import type { LearnerState } from '../src/content/types.ts';
const course = pack();
const state = (): LearnerState => ({schemaVersion:2,courseId:'mathematics',levelId:'foundation',courses:{},activeAttempt:null});

test('direct topic hashes parse and malformed paths safely return home', () => {
  assert.deepEqual(parseRoute('#/topic/mathematics/percentages'),{kind:'topic',courseId:'mathematics',topicId:'percentages'});
  assert.deepEqual(parseRoute('#/coverage/biology'),{kind:'coverage',courseId:'biology'});
  assert.deepEqual(parseRoute('#/topic/ib-biology/a1-1-water'),{kind:'topic',courseId:'ib-biology',topicId:'a1-1-water'});
  assert.deepEqual(parseRoute('#/coverage/ib-biology'),{kind:'coverage',courseId:'ib-biology'});
  assert.deepEqual(parseRoute('#/course/geography'),{kind:'home',courseId:'geography'});
  assert.deepEqual(parseRoute('#/exams/computer-science'),{kind:'exam-list',courseId:'computer-science'});
  assert.deepEqual(parseRoute('#/topic/geography/unit-1-paper'),{kind:'topic',courseId:'geography',topicId:'unit-1-paper'});
  assert.deepEqual(parseRoute('#/profile'),{kind:'profile'});
  assert.deepEqual(parseRoute('#/manage-progress'),{kind:'manage-progress'});
  assert.deepEqual(parseRoute('#/exam-revision'),{kind:'exam-revision'});
  for (const hash of ['#/topic/mathematics/%zz','#/topic/unknown/cells','#/exam/a/extra','#/exam-revision/biology']) assert.deepEqual(parseRoute(hash),{kind:'home'});
});

test('IXL and Higher lesson URLs open directly', () => {
  assert.deepEqual(parseRoute('#/ixl'),{kind:'ixl'});
  const higher = structuredClone(course);
  higher.topics[0].levelIds = ['higher'];
  const route = parseRoute('#/topic/mathematics/percentages/higher');
  assert.deepEqual(resolveRoute(route,state(),higher),{kind:'topic',courseId:'mathematics',topicId:'percentages',levelId:'higher'});
  for (const hash of ['#/topic/biology/cells/higher','#/topic/mathematics/percentages/standard','#/ixl/extra']) {
    assert.deepEqual(parseRoute(hash),{kind:'home'});
  }
  assert.deepEqual(resolveRoute(parseRoute('#/topic/mathematics/missing/higher'),state(),higher),{kind:'home',courseId:'mathematics'});
});
test('unknown or ineligible topic routes do not render unavailable lessons', () => {
  assert.deepEqual(resolveRoute({kind:'topic',courseId:'mathematics',topicId:'missing'},state(),course),{kind:'home',courseId:'mathematics'});
  const higher = structuredClone(course);
  higher.topics[0].levelIds = ['higher'];
  assert.deepEqual(resolveRoute({kind:'topic',courseId:'mathematics',topicId:'percentages'},state(),higher),{kind:'home',courseId:'mathematics'});
});
test('an active exam blocks lessons, coverage and earlier reviews until finalisation', () => {
  const learner = state();
  learner.activeAttempt = startAttempt(course,{mode:'exam',blueprintId:'maths-practice'},{id:'active',now:1000,random:() => 0.5,progress:{results:{},lastVariantByFamily:{}}});
  for (const route of ['#/topic/mathematics/percentages','#/topic/mathematics/percentages/higher','#/review/older','#/coverage/biology','#/profile','#/manage-progress','#/exam-revision','#/ixl']) assert.deepEqual(resolveRoute(parseRoute(route),learner,course),{kind:'exam',attemptId:'active'});
  transition(learner.activeAttempt,{type:'tick'},61000);
  assert.deepEqual(resolveRoute({kind:'exam',attemptId:'active'},learner,course),{kind:'review',attemptId:'active'});
  assert.deepEqual(resolveRoute({kind:'profile'},learner,null),{kind:'profile'});
  assert.deepEqual(resolveRoute(parseRoute('#/exam-revision'),learner,null),{kind:'exam-revision'});
});
