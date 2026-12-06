import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { examRevision } from '../src/content/exam-revision.ts';
import { ixlPractice } from '../src/content/ixl-practice.ts';
import { parseRoute, resolveRoute } from '../src/router.ts';
import type { Course, LearnerState, Topic } from '../src/content/types.ts';
import { pack } from './fixtures/course.ts';

test('revision lesson links open from every supported level of their course', () => {
  for (const {id, mock, final} of examRevision) {
    const dir = new URL(`../content/${id}/`,import.meta.url);
    const {course} = JSON.parse(readFileSync(new URL('course.json',dir),'utf8')) as {course:Course};
    const topics = JSON.parse(readFileSync(new URL('topics.json',dir),'utf8')) as Topic[];
    const coursePack = {...pack(),course,topics};
    for (const [topicId] of [...mock.links,...final.links]) {
      const route = parseRoute(`#/topic/${id}/${topicId}`);
      for (const level of course.levels) {
        const state: LearnerState = {schemaVersion:2,courseId:id,levelId:level.id,courses:{},activeAttempt:null};
        assert.deepEqual(resolveRoute(route,state,coursePack),{kind:'topic',courseId:id,topicId},`${id}/${topicId} at ${level.id}`);
      }
    }
  }
});

test('IXL guide lessons are available at the level their links request', () => {
  for (const {id,priorities,more} of ixlPractice) {
    const dir = new URL(`../content/${id}/`,import.meta.url);
    const {course} = JSON.parse(readFileSync(new URL('course.json',dir),'utf8')) as {course:Course};
    const topics = JSON.parse(readFileSync(new URL('topics.json',dir),'utf8')) as Topic[];
    const coursePack = {...pack(),course,topics};
    for (const {lesson,higher} of [...priorities,...more]) {
      const route = parseRoute(`#/topic/${id}/${lesson}${higher ? '/higher' : ''}`);
      for (const level of course.levels) {
        const state: LearnerState = {schemaVersion:2,courseId:id,levelId:level.id,courses:{},activeAttempt:null};
        assert.deepEqual(resolveRoute(route,state,coursePack),
          {kind:'topic',courseId:id,topicId:lesson,...(higher ? {levelId:'higher'} : {})},`${id}/${lesson} from ${level.id}`);
      }
    }
  }
});
