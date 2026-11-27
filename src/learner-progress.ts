import type { Attempt, CourseId, CourseProgress, HistoryEntry, LearnerState, LegacyAttempt, Progress } from './content/types.ts';
import { recordProgress } from './attempts.ts';

export function emptyProgress(): Progress { return {results:{},lastVariantByFamily:{}}; }

export function courseProgress(state: LearnerState, courseId: CourseId): CourseProgress {
  return state.courses[courseId] ??= {progress:emptyProgress(),history:[],oldDrafts:[]};
}

export function addHistory(course: CourseProgress, attempt: LegacyAttempt, title: string, levelTitle: string): void {
  if (attempt.status !== 'complete' || !attempt.summary || course.history.some(entry => entry.id === attempt.id)) return;
  const {correct,total,completedAt} = attempt.summary;
  const {id,mode,levelId,topicId,blueprintId} = attempt;
  const entry: HistoryEntry = {id,mode,levelId,levelTitle,title,topicId,blueprintId,completedAt,correct,total};
  const index = course.history.findIndex(other => other.completedAt < completedAt || (other.completedAt === completedAt && other.id > id));
  course.history.splice(index < 0 ? course.history.length : index,0,entry);
}

export function recordCompletedAttempt(state: LearnerState, attempt: Attempt): void {
  if (attempt.status !== 'complete') return;
  const course = courseProgress(state,attempt.courseId);
  recordProgress(course.progress,attempt);
  addHistory(course,attempt,attempt.content.title,attempt.content.levelTitle);
}

export function topicStatuses(courseId: CourseId, progress: CourseProgress | undefined, levelId: string, activeAttempt: Attempt | null) {
  const last = new Map<string,HistoryEntry>();
  for (const entry of progress?.history ?? []) if (entry.mode === 'practice' && entry.topicId && entry.levelId === levelId && !last.has(entry.topicId)) last.set(entry.topicId,entry);
  const draftTopicId = activeAttempt?.mode === 'practice' && activeAttempt.courseId === courseId && activeAttempt.levelId === levelId && activeAttempt.status !== 'complete' ? activeAttempt.topicId : undefined;
  return {last,draftTopicId};
}

export function withoutCourseProgress(state: LearnerState, courseIds: readonly CourseId[]): LearnerState {
  const courses = {...state.courses};
  for (const id of courseIds) delete courses[id];
  return {...state,courses,activeAttempt:state.activeAttempt && courseIds.includes(state.activeAttempt.courseId) ? null : state.activeAttempt};
}
