export type CourseId = 'biology' | 'ib-biology' | 'mathematics' | 'spanish' | 'english' | 'geography' | 'computer-science';
export type Answer = string | string[];
export type Language = 'en' | 'es';
export interface ImageAsset { src: string; alt: string; caption?: string; lang?: Language }
export interface Option { id: string; text: string; image?: ImageAsset; lang?: Language }
export interface Solution { answer: string; steps: string[]; check?: string; commonError?: string; images?: ImageAsset[] }
export interface QuestionBase {
  id: string; familyId: string; topicId: string; objectiveIds: string[]; levelIds: string[];
  passageId?: string;
  prompt: string; context?: string; contextLang?: Language; answerLang?: Language;
  images?: ImageAsset[]; solution: Solution; sourceId: string;
}
export interface NumberQuestion extends QuestionBase { type: 'number'; expected: number; tolerance: number; allowFraction: boolean; formatHint: string }
export interface TextQuestion extends QuestionBase { type: 'text'; accepted: string[]; caseSensitive: boolean }
export interface SingleQuestion extends QuestionBase { type: 'single'; options: Option[]; correctOptionId: string; shuffleOptions?: boolean }
export interface MultiQuestion extends QuestionBase { type: 'multi'; options: Option[]; correctOptionIds: string[]; shuffleOptions?: boolean }
export type Question = NumberQuestion | TextQuestion | SingleQuestion | MultiQuestion;
export interface Level { id: string; title: string }
export interface Course { id: CourseId; title: string; board: string; syllabusCode: string; examYear: number; syllabusUrl: string; levels: Level[]; defaultLevelId: string }
export interface Objective { id: string; title: string; levelIds: string[]; assessment: 'direct' | 'support-only' | 'both'; sourceReference: string }
export interface Topic { id: string; title: string; objectiveIds: string[]; levelIds: string[]; lessonSource: string; assessment: 'direct' | 'support-only'; selfChecks?: { objectiveIds: string[]; levelIds: string[]; source: string }[] }
export interface Lesson { topicId: string; title: string; html: string; selfChecks?: { levelIds: string[]; taskHtml: string; modelHtml: string; criteriaHtml: string }[] }
export interface ExamBlueprint { id: string; title: string; levelId: string; durationMinutes: number; paperTopicId?: string; sections: { title: string; familyIds: string[]; count: number }[] }
export interface AuditEntry { sourceId: string; sourceReference: string; decision: 'adapted' | 'rewritten' | 'lesson-only' | 'reference-only'; reason: string; objectiveIds: string[]; rights: 'original' | 'permitted' | 'link-only' }
export interface CoverageRow { objectiveId: string; levelId: string; materialTopicId: string | null; practiceTopicId: string | null; selfCheckTopicId: string | null; status: 'supported' | 'self-check' | 'missing' }
interface NumericTemplateBase { familyId: string; topicId: string; objectiveIds: string[]; levelIds: string[]; sourceId: string }
export type NumericTemplate = NumericTemplateBase & (
  | {kind:'reverse-percentage';cases:{id:string;reducedPrice:number;discountPercent:number}[]}
  | {kind:'linear-brackets';cases:{id:string;factor:number;offset:number;rightHandSide:number}[]}
  | {kind:'arithmetic-sequence';cases:{id:string;firstTerm:number;difference:number;termNumber:number}[]}
  | {kind:'right-triangle';cases:{id:string;legA:number;legB:number}[]}
  | {kind:'rate';cases:{id:string;distanceKm:number;timeMinutes:number}[]}
  | {kind:'missing-mean';cases:{id:string;mean:number;count:number;knownSum:number}[]}
);
export interface CourseSource { course: Course; objectives: Objective[]; topics: Topic[]; questions: Question[]; exams: ExamBlueprint[]; audit: AuditEntry[]; templates?: NumericTemplate[] }
export interface CoursePack { revision: string; course: Course; objectives: Objective[]; topics: Topic[]; lessons: Lesson[]; questions: Question[]; exams: ExamBlueprint[]; coverage: CoverageRow[] }
export interface CatalogEntry { id: CourseId; title: string; syllabusCode: string; levels: Level[]; defaultLevelId: string; revision: string; packUrl: string }
export interface Catalog { courses: CatalogEntry[] }
export interface ValidationError { path: string; message: string }
export type ValidationResult = { ok: true; value: CourseSource } | { ok: false; errors: ValidationError[] };
export type CheckResult = { kind: 'invalid'; message: string } | { kind: 'graded'; correct: boolean };
export interface Progress { results: Record<string, { correct: boolean; answer: Answer; updatedAt: number }>; lastVariantByFamily: Record<string, string> }
export interface AttemptSummary { attemptId: string; completedAt: number; correct: number; incorrect: number; unanswered: number; total: number; results: Record<string, CheckResult> }
export interface LegacyAttempt {
  id: string; courseId: CourseId; levelId: string; contentRevision: string; mode: 'practice' | 'exam';
  topicId?: string; blueprintId?: string; questionIds: string[]; optionOrder: Record<string, string[]>;
  answers: Record<string, Answer>; cursor: number; status: 'answering' | 'solution' | 'complete';
  startedAt: number; deadlineAt?: number; results: Record<string, CheckResult>; summary?: AttemptSummary;
}
export interface AttemptContent {
  courseTitle: string; levelTitle: string; title: string; questions: Question[]; topicTitles: Record<string,string>;
  assets: Record<string, string>; blueprint?: ExamBlueprint;
}
export interface Attempt extends LegacyAttempt { content: AttemptContent }
export interface Review { summary: AttemptSummary; items: { question: Question; answer: Answer; result: CheckResult | null }[] }
export interface LegacyLearnerState { schemaVersion: 1; courseId: CourseId; levelId: string; progress: Progress; activeAttempt: LegacyAttempt | null; lastSummary: AttemptSummary | null }
export interface HistoryEntry {
  id: string; mode: Attempt['mode']; levelId: string; levelTitle: string; title: string;
  topicId?: string; blueprintId?: string; completedAt: number; correct: number; total: number;
}
export interface CourseProgress { progress: Progress; history: HistoryEntry[]; oldDrafts: LegacyAttempt[] }
export interface LearnerState {
  schemaVersion: 2; courseId: CourseId; levelId: string; activeAttempt: Attempt | null;
  courses: Partial<Record<CourseId, CourseProgress>>;
  legacy?: {progress: Progress; lastSummary: AttemptSummary | null};
}
