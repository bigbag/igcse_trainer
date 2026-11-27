import type { Answer, Attempt, AttemptSummary, CourseProgress, HistoryEntry, LearnerState, LegacyAttempt, LegacyLearnerState, Progress } from './content/types.ts';
import { isCourseId, isQuestion } from './content/validate.ts';
import { isSavedImage, questionAssetPaths } from './attempt-assets.ts';
import { groupedPracticeKind } from './grouped-practice.ts';

export type LoadResult = {kind:'ok';state:LearnerState} | {kind:'legacy';state:LegacyLearnerState;retained:LegacyAttempt[]} | {kind:'empty'} | {kind:'unreadable'|'unavailable';warning:string};
export type SaveResult = {kind:'saved'} | {kind:'not-saved';warning:string};
export interface LearnerStore { load(): LoadResult; save(state:LearnerState): SaveResult; migrate(state:LearnerState): SaveResult }
export const learnerKey = 'study-trainer:v2';
const legacyKey = 'study-trainer:v1';
const retainedPrefix = `${legacyKey}:retained:`;
const memoryWarning = 'Progress is only in memory. Keep this page open; reloading may lose new work.';
type StorageAccess = Pick<Storage,'getItem'|'setItem'|'removeItem'|'key'|'length'>;
const record = (value: unknown): value is Record<string,unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const id = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(value) && !['constructor','prototype','__proto__'].includes(value);
const time = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const count = (value: unknown): value is number => time(value) && Number.isSafeInteger(value);
const text = (value: unknown): value is string => typeof value === 'string' && !!value.trim();
const answer = (value: unknown): value is Answer => typeof value === 'string' || (Array.isArray(value) && value.every(id) && new Set(value).size === value.length);
const ids = (value: unknown): value is string[] => Array.isArray(value) && value.length > 0 && value.every(id) && new Set(value).size === value.length;

function results(value: unknown): value is Record<string,unknown> {
  return record(value) && Object.entries(value).every(([key,r]) => id(key) && record(r) && ((r.kind === 'graded' && typeof r.correct === 'boolean') || (r.kind === 'invalid' && typeof r.message === 'string')));
}
function summary(value: unknown): value is AttemptSummary {
  if (!record(value) || !id(value.attemptId) || !time(value.completedAt) || !results(value.results)) return false;
  const {correct,incorrect,unanswered,total} = value;
  if (!time(correct) || !time(incorrect) || !time(unanswered) || !time(total)) return false;
  return [correct,incorrect,unanswered,total].every(Number.isInteger)
    && correct+incorrect+unanswered === total
    && Object.keys(value.results).length === correct+incorrect
    && Object.values(value.results).filter(r => record(r) && r.kind === 'graded' && r.correct).length === correct;
}
function validAttempt(value: unknown): value is LegacyAttempt {
  if (!record(value) || !id(value.id) || !isCourseId(value.courseId) || !id(value.levelId) || !id(value.contentRevision) || !ids(value.questionIds)) return false;
  if (!id(value.mode) || !['practice','exam'].includes(value.mode) || !id(value.status) || !['answering','solution','complete'].includes(value.status) || !time(value.startedAt)) return false;
  if (typeof value.cursor !== 'number' || !Number.isInteger(value.cursor) || value.cursor < 0 || value.cursor >= value.questionIds.length || !record(value.answers) || !record(value.optionOrder) || !results(value.results)) return false;
  const questionIds = value.questionIds;
  if (!Object.entries(value.answers).every(([q,a]) => questionIds.includes(q) && answer(a)) || !Object.entries(value.optionOrder).every(([q,order]) => questionIds.includes(q) && ids(order)) || !Object.keys(value.results).every(q => questionIds.includes(q))) return false;
  if (value.mode === 'exam' && (!id(value.blueprintId) || !time(value.deadlineAt) || value.deadlineAt < value.startedAt || value.status === 'solution' || Object.keys(value.results).length > 0)) return false;
  if (value.mode === 'practice' && !id(value.topicId)) return false;
  if (value.status === 'solution') {
    const result = value.results[questionIds[value.cursor]];
    if (!record(result) || result.kind !== 'graded') return false;
  }
  if (value.status === 'complete') {
    if (!summary(value.summary) || !record(value.summary) || value.summary.attemptId !== value.id || value.summary.total !== questionIds.length || !record(value.summary.results) || !Object.keys(value.summary.results).every(q => questionIds.includes(q))) return false;
  } else if (value.summary !== undefined) return false;
  return true;
}
function validProgress(value: unknown): value is Progress {
  return record(value) && record(value.results) && Object.entries(value.results).every(([q,r]) => id(q) && record(r) && typeof r.correct === 'boolean' && answer(r.answer) && time(r.updatedAt))
    && record(value.lastVariantByFamily) && Object.entries(value.lastVariantByFamily).every(([family,q]) => id(family) && id(q));
}

function validLegacy(value: unknown): value is LegacyLearnerState {
  return record(value) && value.schemaVersion === 1 && isCourseId(value.courseId) && id(value.levelId) && validProgress(value.progress)
    && (value.activeAttempt === null || validAttempt(value.activeAttempt)) && (value.lastSummary === null || summary(value.lastSummary));
}

function historyEntry(value: unknown): value is HistoryEntry {
  return record(value) && id(value.id) && id(value.levelId) && text(value.title) && text(value.levelTitle) && time(value.completedAt)
    && count(value.correct) && count(value.total) && value.total > 0 && value.correct <= value.total
    && (value.mode === 'practice' ? id(value.topicId) : value.mode === 'exam' && id(value.blueprintId));
}

function validCourse(value: unknown, courseId: string): value is CourseProgress {
  return record(value) && validProgress(value.progress) && Array.isArray(value.history) && value.history.every(historyEntry)
    && new Set(value.history.map(entry => entry.id)).size === value.history.length
    && Array.isArray(value.oldDrafts) && value.oldDrafts.every(draft => validAttempt(draft) && draft.courseId === courseId);
}

function validState(value: unknown): value is LearnerState {
  return record(value) && value.schemaVersion === 2 && isCourseId(value.courseId) && id(value.levelId)
    && (value.activeAttempt === null || canResume(value.activeAttempt))
    && record(value.courses) && Object.entries(value.courses).every(([courseId,course]) => isCourseId(courseId) && validCourse(course,courseId))
    && (value.legacy === undefined || (record(value.legacy) && validProgress(value.legacy.progress) && (value.legacy.lastSummary === null || summary(value.legacy.lastSummary))));
}

export function createStore(storage: StorageAccess): LearnerStore {
  let checked = false;
  let writable = true;
  let known: string | null = null;
  let legacy: string | null = null;
  const retained = new Map<string,string>();
  const unavailable = (): SaveResult => ({kind:'not-saved',warning:memoryWarning});
  function persist(state: LearnerState, migrating: boolean): SaveResult {
    if (!checked) store.load();
    if (!writable || migrating !== (legacy !== null)) return unavailable();
    try {
      if (storage.getItem(learnerKey) !== known || (migrating && storage.getItem(legacyKey) !== legacy)) {
        writable = false;
        return {kind:'not-saved',warning:`Saved progress changed in another tab. Reload before making more changes. ${memoryWarning}`};
      }
      const next = JSON.stringify(state);
      storage.setItem(learnerKey,next);
      known = next;
    } catch { return unavailable(); }
    if (migrating) {
      retained.set(legacyKey,legacy!); legacy = null;
      for (const [key,raw] of retained) {
        try { if (storage.getItem(key) === raw) storage.removeItem(key); }
        catch { /* The migrated record is authoritative. */ }
      }
      retained.clear();
    }
    return {kind:'saved'};
  }

  const store: LearnerStore = {
    load() {
      checked = true; writable = true; legacy = null; retained.clear();
      try {
        known = storage.getItem(learnerKey);
        if (known === null) legacy = storage.getItem(legacyKey);
        if (known === null && legacy === null) return {kind:'empty'};
      } catch { writable = false; return {kind:'unavailable',warning:memoryWarning}; }
      try {
        if (known !== null) {
          const state: unknown = JSON.parse(known);
          if (validState(state)) return {kind:'ok',state};
        } else {
          const state: unknown = JSON.parse(legacy!);
          if (validLegacy(state)) {
            const drafts: LegacyAttempt[] = [];
            for (let i=0;i<storage.length;i++) {
              const key = storage.key(i);
              if (!key?.startsWith(retainedPrefix)) continue;
              const raw = storage.getItem(key);
              if (raw === null) continue;
              let draft: unknown;
              try { draft = JSON.parse(raw); } catch { continue; }
              if (validAttempt(draft)) { drafts.push(draft); retained.set(key,raw); }
            }
            return {kind:'legacy',state,retained:drafts};
          }
        }
      } catch { /* Do not overwrite unreadable data. */ }
      writable = false;
      return {kind:'unreadable',warning:`Saved data could not be read and has not been changed. ${memoryWarning}`};
    },
    save: state => persist(state,false),
    migrate: state => persist(state,true),
  };
  return store;
}

export function canResume(value: unknown): value is Attempt {
  if (!record(value) || !validAttempt(value) || !('content' in value) || !record(value.content)) return false;
  const attempt = value;
  const {questions,assets,blueprint,topicTitles} = value.content;
  if (!text(value.content.courseTitle) || !text(value.content.levelTitle) || !text(value.content.title) || !record(topicTitles)
      || !Array.isArray(questions) || !questions.every(isQuestion) || questions.length !== attempt.questionIds.length || !record(assets)) return false;
  const paths = questionAssetPaths(questions);
  if (Object.keys(assets).length !== paths.size || [...paths].some(path => !path.startsWith(`data/assets/${attempt.courseId}/`) || !isSavedImage(assets[path]))) return false;
  const grouped = attempt.mode === 'practice' && groupedPracticeKind(attempt.courseId,attempt.topicId ?? '');
  const distinctFamilies = attempt.mode === 'exam' || (attempt.courseId !== 'mathematics' && !grouped);
  const seen = new Set<string>();
  for (const [index,q] of questions.entries()) {
    const id = attempt.questionIds[index];
    if (q.id !== id || !text(topicTitles[q.topicId]) || !q.levelIds.includes(attempt.levelId) || (distinctFamilies && seen.has(q.familyId)) || (attempt.mode === 'practice' && q.topicId !== attempt.topicId)) return false;
    if (q.passageId && (!grouped || q.contextLang !== (attempt.courseId === 'spanish' ? 'es' : 'en'))) return false;
    if (distinctFamilies) seen.add(q.familyId);
    const value = attempt.answers[id];
    if (value !== undefined && (q.type === 'multi' ? !Array.isArray(value) : typeof value !== 'string')) return false;
    if (q.type === 'multi' || q.type === 'single') {
      const order = attempt.optionOrder[id];
      if (!order || order.length !== q.options.length || order.some(option => !q.options.some(o => o.id === option))) return false;
      if (value !== undefined && (Array.isArray(value) ? value : value ? [value] : []).some(option => !q.options.some(o => o.id === option))) return false;
    } else if (attempt.optionOrder[id] !== undefined) return false;
  }
  if (attempt.mode === 'practice') return blueprint === undefined;
  if (!record(blueprint) || blueprint.id !== attempt.blueprintId || blueprint.levelId !== attempt.levelId || !text(blueprint.title)
      || !time(blueprint.durationMinutes) || !blueprint.durationMinutes || attempt.deadlineAt !== attempt.startedAt+blueprint.durationMinutes*60000
      || !Array.isArray(blueprint.sections) || !blueprint.sections.length) return false;
  const allowed = new Set<string>();
  let total = 0;
  for (const section of blueprint.sections) {
    if (!record(section) || !text(section.title) || !count(section.count) || !section.count || !ids(section.familyIds)) return false;
    for (const family of section.familyIds) { if (allowed.has(family)) return false; allowed.add(family); }
    if (section.familyIds.filter(family => seen.has(family)).length !== section.count) return false;
    total += section.count;
  }
  return attempt.questionIds.length === total;
}
