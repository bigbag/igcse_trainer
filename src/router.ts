import type { CourseId, CoursePack, LearnerState } from './content/types.ts';
import { isCourseId } from './content/validate.ts';

export type Route = {kind:'home';courseId?:CourseId}
  | {kind:'topic';courseId:CourseId;topicId:string;levelId?:'higher'}
  | {kind:'exam-list';courseId:CourseId}
  | {kind:'exam-revision'}
  | {kind:'ixl'}
  | {kind:'coverage';courseId:CourseId}
  | {kind:'profile'}
  | {kind:'manage-progress'}
  | {kind:'practice';attemptId:string}
  | {kind:'exam';attemptId:string}
  | {kind:'review';attemptId:string};
const id = (value: string) => /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(value);

export function parseRoute(hash: string): Route {
  let parts: string[];
  try { parts = hash.replace(/^#\/?/,'').split('/').map(decodeURIComponent); }
  catch { return {kind:'home'}; }
  const [kind,first,second] = parts;
  if (parts.length === 1 && (kind === 'profile' || kind === 'manage-progress' || kind === 'exam-revision' || kind === 'ixl')) return {kind};
  if (parts.length === 3 && kind === 'topic' && isCourseId(first) && id(second)) return {kind:'topic',courseId:first,topicId:second};
  if (parts.length === 4 && kind === 'topic' && first === 'mathematics' && id(second) && parts[3] === 'higher') return {kind:'topic',courseId:first,topicId:second,levelId:'higher'};
  if (parts.length === 2 && isCourseId(first)) {
    if (kind === 'course') return {kind:'home',courseId:first};
    if (kind === 'exams') return {kind:'exam-list',courseId:first};
    if (kind === 'coverage') return {kind:'coverage',courseId:first};
  }
  if (parts.length === 2 && id(first)) {
    switch (kind) {
      case 'practice': case 'exam': case 'review': return {kind,attemptId:first};
    }
  }
  return {kind:'home'};
}

export function resolveRoute(route: Route, state: LearnerState, pack: CoursePack | null): Route {
  const attempt = state.activeAttempt;
  if (attempt?.mode === 'exam' && attempt.status !== 'complete') return {kind:'exam',attemptId:attempt.id};
  if ('attemptId' in route) {
    if (!attempt || attempt.id !== route.attemptId) return {kind:'home',courseId:state.courseId};
    if (attempt.status === 'complete') return {kind:'review',attemptId:attempt.id};
    return {kind:attempt.mode,attemptId:attempt.id};
  }
  if (route.kind === 'topic' && pack?.course.id === route.courseId &&
      !pack.topics.some(t => t.id === route.topicId && t.levelIds.includes(route.levelId ?? state.levelId))) return {kind:'home',courseId:route.courseId};
  return route;
}
