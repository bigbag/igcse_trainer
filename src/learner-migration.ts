import type { CourseId, CoursePack, LearnerState, LegacyAttempt, LegacyLearnerState, Question } from './content/types.ts';
import { attemptContent } from './attempts.ts';
import { captureAttemptAssets } from './attempt-assets.ts';
import { addHistory, courseProgress, emptyProgress, recordCompletedAttempt } from './learner-progress.ts';
import { canResume } from './storage.ts';
import { legacyImageDigests } from './legacy-illustrations.ts';

function adoptionImageRevision(attempt: LegacyAttempt, pack: CoursePack): string | undefined {
  if (attempt.contentRevision === pack.revision) return pack.revision;
  if (pack.course.id === 'mathematics' && attempt.contentRevision === '04fed4aea08d398d3402' && pack.revision === '740d95af7a3f5fa69e09') return pack.revision;
  if (pack.course.id === 'spanish' && attempt.contentRevision === '30f25be0b91017179ec9' &&
      ['6b2ba54f87dc2789baac','014b45a33ae66ecc7e92'].includes(pack.revision)) return attempt.contentRevision;
  if (pack.course.id === 'english' && attempt.contentRevision === 'd33e17f6d2185446ff98' &&
      ['549feb6ca9611cd6e0e8','1569efb706e51d063ed6'].includes(pack.revision)) return attempt.contentRevision;
}
async function sameLegacyImages(revision: string, assets: Record<string,string>): Promise<boolean> {
  const paths = Object.keys(assets);
  if (!paths.length) return true;
  const expected = legacyImageDigests[revision];
  if (!expected) return false;
  for (const path of paths) {
    const digest = expected[path.slice('data/assets/'.length)];
    if (!digest) return false;
    const data = assets[path];
    const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',')+1)),char => char.charCodeAt(0));
    const hash = await crypto.subtle.digest('SHA-256',bytes);
    if (Array.from(new Uint8Array(hash),byte => byte.toString(16).padStart(2,'0')).join('') !== digest) return false;
  }
  return true;
}

export async function migrateLearnerState(v1: LegacyLearnerState, packs: readonly CoursePack[], retained: readonly LegacyAttempt[], base: string): Promise<LearnerState> {
  const state: LearnerState = {schemaVersion:2,courseId:v1.courseId,levelId:v1.levelId,courses:{},activeAttempt:null};
  const byCourse = new Map(packs.map(pack => [pack.course.id,pack]));
  const questionOwners = new Map<string,{courseId:CourseId;q:Question} | null>();
  const familyOwners = new Map<string,CourseId | null>();
  for (const pack of byCourse.values()) for (const q of pack.questions) {
    const courseId = pack.course.id;
    if (!questionOwners.has(q.id)) questionOwners.set(q.id,{courseId,q});
    else if (questionOwners.get(q.id)?.courseId !== courseId) questionOwners.set(q.id,null);
    if (!familyOwners.has(q.familyId)) familyOwners.set(q.familyId,courseId);
    else if (familyOwners.get(q.familyId) !== courseId) familyOwners.set(q.familyId,null);
  }
  const unowned = emptyProgress();
  for (const [id,result] of Object.entries(v1.progress.results)) {
    const owner = questionOwners.get(id);
    (owner ? courseProgress(state,owner.courseId).progress : unowned).results[id] = result;
  }
  for (const [family,id] of Object.entries(v1.progress.lastVariantByFamily)) {
    const owner = questionOwners.get(id), courseId = familyOwners.get(family);
    (courseId && owner?.courseId === courseId && owner.q.familyId === family ? courseProgress(state,courseId).progress : unowned).lastVariantByFamily[family] = id;
  }

  const active = v1.activeAttempt;
  if (active) {
    const pack = byCourse.get(active.courseId);
    const imageRevision = pack && adoptionImageRevision(active,pack);
    if (pack && imageRevision) {
      const questions = active.questionIds.flatMap(id => pack.questions.find(q => q.id === id) ?? []);
      const level = pack.course.levels.some(level => level.id === active.levelId);
      const sessionExists = active.mode === 'practice' ? pack.topics.some(topic => topic.id === active.topicId && topic.levelIds.includes(active.levelId))
        : pack.exams.some(exam => exam.id === active.blueprintId && exam.levelId === active.levelId);
      if (questions.length === active.questionIds.length && level && sessionExists) {
        const content = attemptContent(pack,active,questions);
        content.assets = await captureAttemptAssets(content,base);
        const candidate = {...active,content};
        if (canResume(candidate) && await sameLegacyImages(imageRevision,content.assets)) state.activeAttempt = candidate;
      }
    }
    if (state.activeAttempt) recordCompletedAttempt(state,state.activeAttempt);
    else if (active.status === 'complete') addLegacyHistory(active);
    else keepDraft(active);
  }
  for (const attempt of retained) {
    if (active?.courseId === attempt.courseId && active.id === attempt.id) continue;
    if (attempt.status === 'complete') addLegacyHistory(attempt);
    else keepDraft(attempt);
  }
  const lastSummary = v1.lastSummary && Object.values(state.courses).some(course => course.history.some(entry => entry.id === v1.lastSummary!.attemptId)) ? null : v1.lastSummary;
  if (lastSummary || Object.keys(unowned.results).length || Object.keys(unowned.lastVariantByFamily).length) state.legacy = {progress:unowned,lastSummary};
  return state;

  function keepDraft(attempt: LegacyAttempt): void {
    const drafts = courseProgress(state,attempt.courseId).oldDrafts;
    if (!drafts.some(draft => draft.id === attempt.id)) drafts.push(attempt);
  }
  function addLegacyHistory(attempt: LegacyAttempt): void {
    const pack = byCourse.get(attempt.courseId);
    const title = attempt.mode === 'practice' ? pack?.topics.find(topic => topic.id === attempt.topicId)?.title ?? attempt.topicId! : pack?.exams.find(exam => exam.id === attempt.blueprintId)?.title ?? attempt.blueprintId!;
    const levelTitle = pack?.course.levels.find(level => level.id === attempt.levelId)?.title ?? attempt.levelId;
    addHistory(courseProgress(state,attempt.courseId),attempt,title,levelTitle);
  }
}
