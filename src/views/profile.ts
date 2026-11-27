import type { CatalogEntry, CourseId, HistoryEntry, LearnerState } from '../content/types.ts';
import { el, link } from './shell.ts';

const dateFormat = new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short'});

function dateLabel(value: number): HTMLTimeElement {
  const time = el('time');
  const date = new Date(value);
  if (Number.isFinite(date.getTime())) {
    time.dateTime = date.toISOString();
    time.textContent = dateFormat.format(date);
  }
  return time;
}

function results(entries: readonly HistoryEntry[]): HTMLOListElement {
  const list = el('ol','','profile-history');
  for (const entry of entries) {
    const item = el('li');
    const label = el('strong',entry.title); label.lang = 'en';
    const level = el('span',entry.levelTitle); level.lang = 'en';
    const kind = entry.mode === 'practice' ? 'Practice' : 'Mock exam';
    item.append(label,el('span',kind),level,el('span',`${entry.correct} / ${entry.total}`),dateLabel(entry.completedAt));
    list.append(item);
  }
  return list;
}

function hasDraft(state: LearnerState, courseId: CourseId): boolean {
  return state.activeAttempt?.courseId === courseId && state.activeAttempt.status !== 'complete';
}

export function renderProfile(courses: readonly CatalogEntry[], state: LearnerState): HTMLElement {
  const section = el('section','','panel profile');
  section.append(el('h1','Progress'),el('p','History for all subjects is available only in this browser.'));
  const management = el('p'); management.append(link('Manage progress','#/manage-progress')); section.append(management);
  let hasSubjects = false;
  for (const course of courses) {
    const progress = state.courses[course.id];
    const draft = hasDraft(state,course.id);
    if (!progress && !draft) continue;
    hasSubjects = true;
    const subject = el('section','','profile-subject');
    const title = el('h2',course.title); title.id = `profile-${course.id}`;
    subject.setAttribute('aria-labelledby',title.id); subject.append(title);
    if (draft) subject.append(el('p','Practice in progress.','muted'));
    const history = progress?.history ?? [];
    if (history.length) subject.append(results(history.slice(0,10)));
    if (history.length > 10) {
      const earlier = el('details');
      earlier.append(el('summary','Show earlier results'),results(history.slice(10)));
      subject.append(earlier);
    }
    if (progress?.oldDrafts.length) {
      subject.append(el('h3','Old drafts'),el('p','These attempts cannot resume because the original questions are not available. The trainer did not regrade the answers.'));
      const drafts = el('ul');
      for (const old of progress.oldDrafts) {
        const item = el('li',old.mode === 'practice' ? 'Practice · ' : 'Mock exam · ');
        item.append(dateLabel(old.startedAt)); drafts.append(item);
      }
      subject.append(drafts);
    }
    section.append(subject);
  }
  if (!hasSubjects) section.append(el('p','No completed practices or mock exams yet.'));
  return section;
}

export function renderManageProgress(courses: readonly CatalogEntry[], state: LearnerState, onReset: (selected: CatalogEntry[]) => void): HTMLElement {
  const section = el('section','','panel');
  const back = el('p'); back.append(link('← Back to progress','#/profile'));
  section.append(back,el('h1','Manage progress'));
  const subjects = courses.filter(course => state.courses[course.id] || hasDraft(state,course.id));
  if (!subjects.length) {
    section.append(el('p','No subject progress to reset.'));
    return section;
  }
  const form = el('form','','progress-reset');
  const choices = el('fieldset');
  choices.append(el('legend','Choose subjects to reset'));
  const inputs = subjects.map(course => {
    const label = el('label','','option');
    const input = el('input'); input.type = 'checkbox'; input.value = course.id;
    label.append(input,el('span',course.title)); choices.append(label);
    return input;
  });
  const submit = el('button','Reset selected subjects'); submit.type = 'submit'; submit.disabled = true;
  form.onchange = () => { submit.disabled = !inputs.some(input => input.checked); };
  form.onsubmit = event => {
    event.preventDefault();
    const selected = subjects.filter((_,index) => inputs[index].checked);
    if (selected.length) onReset(selected);
  };
  form.append(choices,submit); section.append(form);
  return section;
}
