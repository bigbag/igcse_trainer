import './styles.css';
import type { Attempt, Catalog, CatalogEntry, CourseId, CoursePack, LearnerState } from './content/types.ts';
import { CourseRevisionMismatch, loadCatalog, loadCourse } from './content/load.ts';
import { stAndrews } from './content/st-andrews.ts';
import { startAttempt, transition, getReview } from './attempts.ts';
import type { AttemptAction, StartRequest } from './attempts.ts';
import { createStore } from './storage.ts';
import { captureAttemptAssets } from './attempt-assets.ts';
import { emptyProgress, recordCompletedAttempt, topicStatuses, withoutCourseProgress } from './learner-progress.ts';
import { migrateLearnerState } from './learner-migration.ts';
import { parseRoute, resolveRoute } from './router.ts';
import type { Route } from './router.ts';
import { button, el, link, renderShell, updateShell } from './views/shell.ts';
import type { Shell } from './views/shell.ts';
import { renderLesson } from './views/lesson.ts';
import { groupedPracticeKind } from './grouped-practice.ts';
import { topicSections } from './views/topic-sections.ts';
import { renderQuestion } from './views/question.ts';
import { renderSolution } from './views/solution.ts';
import { renderReview } from './views/review.ts';
import { renderCoverage } from './views/coverage.ts';
import { renderExamRevision } from './views/exam-revision.ts';
import { renderIxlPractice } from './views/ixl-practice.ts';
import { renderManageProgress, renderProfile } from './views/profile.ts';

const base = new URL(import.meta.env.BASE_URL,document.baseURI).href;
const store = createStore({
  get length() { return localStorage.length; },
  key:index => localStorage.key(index),
  getItem:key => localStorage.getItem(key),
  setItem:(key,value) => localStorage.setItem(key,value),
  removeItem:key => localStorage.removeItem(key),
});
let catalog: Catalog;
let state: LearnerState;
let shell: Shell;
let current: CoursePack | null = null;
let generation = 0;
let warning = '';
let storageWarning = '';
let pendingStart: symbol | null = null;

function showWarning(): void {
  const message = [warning,storageWarning].filter(Boolean).join(' ');
  shell.notice.replaceChildren(); shell.notice.hidden = !message;
  if (message) shell.notice.append(el('p',message));
}
function save(): void {
  const result = store.save(state);
  if (result.kind === 'not-saved') storageWarning = result.warning;
  else storageWarning = '';
  showWarning();
}
function go(hash: string): void { if (location.hash === hash) void render(); else location.hash = hash; }
function routeHash(route: Route): string {
  if (route.kind === 'home') return `#/course/${route.courseId ?? state.courseId}`;
  if (route.kind === 'topic') return `#/topic/${route.courseId}/${route.topicId}${route.levelId ? `/${route.levelId}` : ''}`;
  if (route.kind === 'exam-list') return `#/exams/${route.courseId}`;
  if (route.kind === 'coverage') return `#/coverage/${route.courseId}`;
  if (route.kind === 'profile' || route.kind === 'manage-progress' || route.kind === 'exam-revision' || route.kind === 'ixl') return `#/${route.kind}`;
  return `#/${route.kind}/${route.attemptId}`;
}
function answered(attempt: Attempt): number {
  return attempt.questionIds.filter(id => { const value = attempt.answers[id]; return Array.isArray(value) ? value.length > 0 : !!value?.trim(); }).length;
}
function updateExamNavigation(): void {
  const attempt = state.activeAttempt;
  if (!attempt || attempt.mode !== 'exam' || attempt.status === 'complete') return;
  for (const node of shell.main.querySelectorAll<HTMLButtonElement>('.exam-nav button')) {
    const index = Number(node.dataset.index), value = attempt.answers[attempt.questionIds[index]];
    const hasAnswer = Array.isArray(value) ? value.length > 0 : !!value?.trim();
    node.textContent = `${index+1}${hasAnswer ? ' · answered' : ''}`;
    node.setAttribute('aria-label',`Question ${index+1}, ${hasAnswer ? 'answered' : 'unanswered'}`);
    node.setAttribute('aria-current',index === attempt.cursor ? 'step' : 'false');
  }
}
function act(action: AttemptAction): void {
  const attempt = state.activeAttempt;
  if (!attempt) return;
  const outcome = transition(attempt,action,Date.now());
  if (outcome.message) { const error = document.querySelector('#answer-error'); if (error) error.textContent = outcome.message; return; }
  if (!outcome.changed) return;
  if (outcome.summary) recordCompletedAttempt(state,attempt);
  save();
  if (outcome.summary) go(`#/review/${attempt.id}`);
  else if (action.type === 'answer') updateExamNavigation();
  else void render();
}
function finishExam(): void {
  const attempt = state.activeAttempt;
  if (!attempt) return;
  const unanswered = attempt.questionIds.length-answered(attempt);
  if (confirm(`End this mock and see your results? ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. You cannot change your answers after you end the mock.`)) act({type:'submit-exam'});
}
async function begin(request: StartRequest): Promise<void> {
  const pack = current;
  if (!pack || pendingStart) return;
  const previous = state.activeAttempt;
  const token = Symbol(), hash = location.hash;
  pendingStart = token;
  try {
    const attempt = startAttempt(pack,request,{id:crypto.randomUUID(),now:Date.now(),random:Math.random,
      progress:state.courses[pack.course.id]?.progress ?? emptyProgress()});
    attempt.content.assets = await captureAttemptAssets(attempt.content,base);
    if (pendingStart !== token || location.hash !== hash || state.activeAttempt !== previous) return;
    attempt.startedAt = Date.now();
    if (attempt.content.blueprint) attempt.deadlineAt = attempt.startedAt+attempt.content.blueprint.durationMinutes*60000;
    state.activeAttempt = attempt;
    warning = ''; save(); go(`#/${request.mode}/${attempt.id}`);
  } catch (error) {
    if (pendingStart === token && location.hash === hash) {
      warning = error instanceof Error ? error.message : 'Could not start this session.'; showWarning();
    }
  } finally {
    if (pendingStart === token) pendingStart = null;
  }
}

function resetSubjects(subjects: CatalogEntry[]): void {
  if (!confirm(`Reset progress for ${subjects.map(course => course.title).join(', ')}? This removes results, history and drafts for all levels of the selected subjects.`)) return;
  const next = withoutCourseProgress(state,subjects.map(course => course.id));
  const result = store.save(next);
  if (result.kind === 'not-saved') {
    warning = 'Progress was not reset.';
    storageWarning = result.warning;
    showWarning();
    return;
  }
  pendingStart = null;
  state = next;
  warning = ''; storageWarning = '';
  void render();
}
function tick(): void {
  const attempt = state.activeAttempt;
  if (attempt?.mode !== 'exam' || attempt.status === 'complete') return;
  if (Date.now() >= attempt.deadlineAt!) { act({type:'tick'}); return; }
  const clock = document.querySelector('#exam-clock');
  if (clock) { const seconds = Math.max(0,Math.ceil((attempt.deadlineAt!-Date.now())/1000)); clock.textContent = `Time remaining ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`; }
}
function schoolBadge(): HTMLElement {
  const badge = el('abbr','SA','school-badge'); badge.title = 'St Andrews'; return badge;
}
function home(pack: CoursePack): HTMLElement {
  const section = el('section','','course-catalogue'); section.append(el('p',`${pack.course.board} · ${pack.course.syllabusCode} · ${pack.course.examYear}`,'eyebrow'),el('h1',pack.course.title),el('p','Read a topic, practise a short series, then use a timed mock to check selected skills.','lead'));
  const attempt = state.activeAttempt;
  if (attempt?.courseId === pack.course.id && attempt.status === 'complete' && attempt.summary) {
    const panel = el('div','','panel last-session');
    panel.append(el('h2','Last completed session'),el('p',`${attempt.summary.correct} / ${attempt.summary.total} correct. Previous results are not proof of mastery.`),
      link('Open review',`#/review/${attempt.id}`));
    section.append(panel);
  }
  const statuses = topicStatuses(pack.course.id,state.courses[pack.course.id],state.levelId,attempt);
  const grid = el('div','','topic-grid');
  for (const {title,topics} of topicSections(pack,state.levelId)) {
    const group = el('section','','topic-group');
    const list = el('ol');
    for (const topic of topics) {
      const item = el('li');
      item.append(link(topic.title,`#/topic/${pack.course.id}/${topic.id}`));
      if (stAndrews[pack.course.id][topic.id] === true) item.append(schoolBadge());
      if (topic.assessment === 'support-only') item.append(el('small','Self-check','muted'));
      else {
        const previous = statuses.last.get(topic.id);
        const draft = statuses.draftTopicId === topic.id;
        const label = previous ? `✓ Completed · ${previous.correct} / ${previous.total}` : draft ? 'In progress' : 'Not started';
        const badge = el('small',label,`practice-status${previous ? ' finished' : draft ? ' in-progress' : ''}`);
        item.append(badge);
        if (previous && draft) item.append(el('small','Repeat in progress','practice-status in-progress'));
      }
      list.append(item);
    }
    group.append(el('h2',title),list);
    grid.append(group);
  }
  section.append(grid); return section;
}
function examList(pack: CoursePack): HTMLElement {
  const section = el('section'); section.append(el('h1',`${pack.course.title} · Practice mocks`),el('p','These adapted final-answer mocks are not official papers. Lessons and solutions stay unavailable until the whole attempt ends.'));
  for (const exam of pack.exams.filter(e => e.levelId === state.levelId)) {
    const card = el('article','','panel exam-intro'); const count = exam.sections.reduce((sum,s) => sum+s.count,0);
    card.append(el('h2',exam.title),el('p',`${count} questions · ${exam.durationMinutes} minutes`,'lead'));
    const list = el('ul'); for (const part of exam.sections) list.append(el('li',`${part.title}: ${part.count} questions`)); card.append(list);
    card.append(el('p','One point for each correct answer. Multiple choice needs the exact set. Unanswered and incorrect answers earn no point. There are no method marks or official grades.'),el('p','The deadline continues while this tab is closed. Answers are public static data, so this is self-study, not a secure examination.','muted'));
    const actions = el('div','','actions');
    actions.append(button('Start timed mock',() => begin({mode:'exam',blueprintId:exam.id}),'primary start-exam'));
    if (exam.paperTopicId) actions.append(link('Open exam-style paper',`#/topic/${pack.course.id}/${exam.paperTopicId}`));
    card.append(actions); section.append(card);
  }
  return section;
}
function attemptView(attempt: Attempt): HTMLElement {
  const {content} = attempt, question = content.questions[attempt.cursor];
  const section = el('section');
  const position = `Question ${attempt.cursor+1} of ${attempt.questionIds.length}`;
  const context = el('p',`${content.courseTitle} · ${content.levelTitle}`,'eyebrow');
  if (attempt.mode === 'practice') section.className = 'practice-session';
  section.append(context,el('h1',attempt.mode === 'practice' ? content.title : 'Mock exam','attempt-title'));
  const answer = attempt.answers[question.id] ?? (question.type === 'multi' ? [] : '');
  if (attempt.status === 'solution') {
    const solution = renderSolution(question,answer,attempt.results[question.id],content.assets);
    solution.prepend(el('p',position,'question-position'));
    section.append(solution);
    const next = button(attempt.cursor+1 === attempt.questionIds.length ? 'Finish practice' : 'Next question',() => act({type:'next'}),'primary'); next.id = 'next-question';
    const retry = button('Try this question again',() => act({type:'retry-answer'})); retry.id = 'retry-question';
    const actions = el('div','','actions'); actions.append(next,retry,link('Read this topic again',`#/topic/${attempt.courseId}/${question.topicId}`)); section.append(actions); return section;
  }
  if (attempt.mode === 'exam') {
    const bar = el('div','','exam-bar'); const clock = el('span'); clock.id = 'exam-clock'; clock.dataset.deadline = String(attempt.deadlineAt); clock.setAttribute('role','timer'); clock.setAttribute('aria-live','off');
    const finish = button('End mock now',finishExam,'primary'); finish.id = 'finish-exam'; bar.append(clock,finish); section.append(bar);
    const nav = el('nav','','exam-nav'); nav.setAttribute('aria-label','Mock questions');
    attempt.questionIds.forEach((_,index) => { const b = button(String(index+1),() => act({type:'goto',index})); b.dataset.index = String(index); nav.append(b); }); section.append(nav);
  }
  const displayed = question.type === 'single' || question.type === 'multi' ? {...question,options:attempt.optionOrder[question.id].map(id => question.options.find(o => o.id === id)!)} : question;
  const form = renderQuestion(displayed,position,answer,value => act({type:'answer',questionId:question.id,value}),() => {
    if (attempt.mode === 'practice') act({type:'submit-answer'});
    else if (attempt.cursor+1 < attempt.questionIds.length) act({type:'goto',index:attempt.cursor+1});
    else finishExam();
  },content.assets);
  if (attempt.mode === 'exam') form.querySelector('button[type="submit"]')!.textContent = attempt.cursor+1 < attempt.questionIds.length ? 'Save and next' : 'Submit mock';
  section.append(form); return section;
}
async function render(): Promise<void> {
  const version = ++generation; pendingStart = null; current = null; shell.main.dataset.ready = 'false';
  try {
    let route = resolveRoute(parseRoute(location.hash),state,null);
    const beforeCourse = state.courseId, beforeLevel = state.levelId;
    const active = 'attemptId' in route ? state.activeAttempt : null;
    const courseId = active?.courseId ?? ('courseId' in route ? route.courseId : undefined) ?? state.courseId;
    const entry = catalog.courses.find(c => c.id === courseId) ?? catalog.courses[0];
    const pack = active || route.kind === 'profile' || route.kind === 'manage-progress' || route.kind === 'exam-revision' || route.kind === 'ixl' ? null : await loadCourse(entry,base);
    if (version !== generation) return;
    current = pack; state.courseId = active?.courseId ?? entry.id;
    if (!entry.levels.some(l => l.id === state.levelId)) state.levelId = entry.defaultLevelId;
    route = resolveRoute(route,state,pack);
    const viewLevelId = active?.levelId ?? (route.kind === 'topic' ? route.levelId : undefined) ?? state.levelId;
    if (location.hash !== routeHash(route)) history.replaceState(null,'',routeHash(route));
    const levels = active && !entry.levels.some(level => level.id === active.levelId) ? [{id:active.levelId,title:active.content.levelTitle}] : entry.levels;
    updateShell(shell,state,levels,route,viewLevelId); shell.main.dataset.level = viewLevelId;
    let view: HTMLElement;
    if (route.kind === 'profile') view = renderProfile(catalog.courses,state);
    else if (route.kind === 'manage-progress') view = renderManageProgress(catalog.courses,state,resetSubjects);
    else if (route.kind === 'exam-revision') view = renderExamRevision();
    else if (route.kind === 'ixl') view = renderIxlPractice();
    else if (active) {
      if (route.kind === 'review') {
        const review = getReview(active);
        if (!review) throw new Error('This review is not available.');
        view = renderReview(review,active);
      } else view = attemptView(active);
    } else if (!pack) throw new Error('Could not open this course.');
    else if (route.kind === 'topic') {
      const topic = pack.topics.find(t => t.id === route.topicId)!;
      const back = link('← All course topics',`#/course/${pack.course.id}`);
      const topicNavigation = el('p','','topic-back'); topicNavigation.append(back);
      view = el('section','','topic-page'); const objectives = el('details','','objectives'); objectives.append(el('summary','Learning objectives')); const list = el('ul');
      const schoolScope = stAndrews[pack.course.id][topic.id];
      for (const id of topic.objectiveIds) {
        const objective = pack.objectives.find(o => o.id === id)!;
        if (!objective.levelIds.includes(viewLevelId)) continue;
        const item = el('li',objective.title);
        if (schoolScope && schoolScope !== true && schoolScope.includes(id)) item.append(schoolBadge());
        list.append(item);
      }
      objectives.append(list); view.append(topicNavigation,objectives);
      const draft = state.activeAttempt;
      const resume = draft?.mode === 'practice' && draft.status !== 'complete' && draft.courseId === pack.course.id
        && draft.levelId === viewLevelId && draft.topicId === topic.id ? draft : undefined;
      view.append(renderLesson(pack.lessons.find(l => l.topicId === topic.id)!,viewLevelId,
        topic.assessment !== 'direct' ? undefined : resume ? {resume:() => go(`#/practice/${resume.id}`)} : {
          start:count => begin({mode:'practice',topicId:topic.id,levelId:viewLevelId,count}),
          extended:pack.course.id === 'mathematics' || groupedPracticeKind(pack.course.id,topic.id) !== undefined,
        }));
    } else if (route.kind === 'coverage') view = renderCoverage(pack,state.levelId);
    else if (route.kind === 'exam-list') view = examList(pack);
    else view = home(pack);
    shell.main.replaceChildren(view); shell.main.dataset.ready = 'true';
    if (beforeCourse !== state.courseId || beforeLevel !== state.levelId) save(); else showWarning();
    updateExamNavigation(); tick();
    const heading = shell.main.querySelector<HTMLElement>(route.kind === 'practice' && state.activeAttempt?.status === 'solution' ? '.solution h2' : 'h1');
    if (heading) { heading.tabIndex = -1; heading.focus(); }
    document.title = `${route.kind === 'profile' ? 'Progress' : route.kind === 'manage-progress' ? 'Manage progress' : route.kind === 'exam-revision' ? 'Exam revision' : route.kind === 'ixl' ? 'Practise with IXL' : active?.content.courseTitle ?? entry.title} · Year 11 Study desk`;
  } catch (error) {
    if (version !== generation) return;
    const recovery = error instanceof CourseRevisionMismatch
      ? button('Reload',() => location.reload())
      : button('Retry',() => void render());
    shell.main.replaceChildren(el('h1','Could not open this study page'),el('p',error instanceof Error ? error.message : 'Content could not be loaded.'),recovery);
  }
}
async function boot(): Promise<void> {
  catalog = await loadCatalog(base);
  const loaded = store.load(); const first = catalog.courses[0];
  state = loaded.kind === 'ok' ? loaded.state : {schemaVersion:2,courseId:first.id,levelId:first.defaultLevelId,courses:{},activeAttempt:null};
  if (loaded.kind === 'unreadable' || loaded.kind === 'unavailable') storageWarning = loaded.warning;
  if (loaded.kind === 'legacy') {
    try {
      const packs = await Promise.all(catalog.courses.map(entry => loadCourse(entry,base)));
      state = await migrateLearnerState(loaded.state,packs,loaded.retained,base);
      const saved = store.migrate(state);
      if (saved.kind === 'not-saved') storageWarning = saved.warning;
    } catch {
      state.courseId = loaded.state.courseId; state.levelId = loaded.state.levelId;
      storageWarning = 'Saved progress could not be migrated and has not been changed. New progress is only in memory.';
    }
  }
  const active = state.activeAttempt;
  if (active?.mode === 'exam' && active.status !== 'complete' && transition(active,{type:'tick'},Date.now()).summary) {
    recordCompletedAttempt(state,active);
    const saved = store.save(state);
    if (saved.kind === 'not-saved') storageWarning = saved.warning;
    history.replaceState(null,'',`#/review/${active.id}`);
  } else if (active?.mode === 'practice' && active.status !== 'complete' && (!location.hash || location.hash === '#/')) {
    history.replaceState(null,'',`#/practice/${active.id}`);
  }
  const goToSubject = (id: CourseId) => go(`#/${parseRoute(location.hash).kind === 'exam-list' ? 'exams' : 'course'}/${id}`);
  shell = renderShell(catalog,{
    course:id => {
      const entry = catalog.courses.find(c => c.id === id);
      if (!entry) return;
      state.levelId = entry.defaultLevelId;
      goToSubject(entry.id);
    },
    level:id => {
      if (catalog.courses.find(c => c.id === state.courseId)?.levels.some(l => l.id === id)) {
        state.levelId = id; save(); goToSubject(state.courseId);
      }
    },
  });
  window.addEventListener('hashchange',() => void render());
  window.addEventListener('focus',tick);
  document.addEventListener('visibilitychange',() => { if (document.visibilityState === 'visible') tick(); });
  await render(); setInterval(tick,1000);
}
void boot().catch(error => {
  const main = el('main'); main.lang = 'en'; main.append(el('h1','Could not load the study desk'),el('p',error instanceof Error ? error.message : 'Content could not be loaded.'),button('Reload',() => location.reload())); document.querySelector('#app')!.replaceChildren(main);
});
