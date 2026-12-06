import type { Catalog, ImageAsset, LearnerState, Level } from '../content/types.ts';
import type { Route } from '../router.ts';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function button(text: string, action: () => void, className = ''): HTMLButtonElement {
  const node = el('button',text,className); node.type = 'button'; node.onclick = action; return node;
}
export function link(text: string, href: string): HTMLAnchorElement {
  const node = el('a',text); node.href = href; return node;
}
export function image(asset: ImageAsset, assets?: Readonly<Record<string,string>>): HTMLElement {
  const figure = el('figure');
  const img = el('img'); img.src = assets?.[asset.src] ?? new URL(asset.src,document.baseURI).href; img.alt = asset.alt; img.lang = asset.lang ?? 'en';
  figure.append(img);
  if (asset.caption) { const caption = el('figcaption',asset.caption); caption.lang = asset.lang ?? 'en'; figure.append(caption); }
  return figure;
}
export interface Shell { main: HTMLElement; notice: HTMLElement; nav: HTMLElement; controls: HTMLElement; course: HTMLSelectElement; level: HTMLSelectElement }
export function renderShell(catalog: Catalog, actions: {course:(id:string) => void;level:(id:string) => void}): Shell {
  const root = document.querySelector<HTMLElement>('#app')!;
  const skip = link('Skip to content','#main'); skip.className = 'skip-link'; skip.onclick = event => { event.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus(); };
  const header = el('header','','topbar');
  const brand = el('div','','brand'); brand.lang = 'en'; brand.append(el('strong','Year 11'),el('span','Study desk'));
  const nav = el('nav','','nav'); nav.setAttribute('aria-label','Study sections');
  const headerRow = el('div','','header-row'); headerRow.append(brand,nav);
  const controls = el('div','','course-controls');
  const courseLabel = el('label','Subject'); const course = el('select'); course.id = 'course'; course.lang = 'en';
  for (const entry of catalog.courses) course.add(new Option(entry.title,entry.id));
  course.onchange = () => actions.course(course.value); courseLabel.append(course);
  const levelLabel = el('label','Level'); const level = el('select'); level.id = 'level'; level.lang = 'en'; level.onchange = () => actions.level(level.value); levelLabel.append(level);
  controls.append(courseLabel,levelLabel);
  header.append(headerRow,controls);
  const content = el('div','','content'); const notice = el('div','','notice'); notice.lang = 'en'; notice.setAttribute('role','status'); notice.hidden = true;
  const main = el('main'); main.id = 'main'; main.lang = 'en';
  const footer = el('footer','Local practice, not an official grade. Your answers stay in this browser.','muted'); footer.lang = 'en';
  content.append(notice,main,footer); root.replaceChildren(skip,header,content);
  return {main,notice,nav,controls,course,level};
}
export function updateShell(shell: Shell, state: LearnerState, levels: readonly Level[], route: Route, viewLevelId: string): void {
  const locked = state.activeAttempt?.mode === 'exam' && state.activeAttempt.status !== 'complete';
  shell.controls.hidden = route.kind === 'profile' || route.kind === 'manage-progress' || route.kind === 'exam-revision' || route.kind === 'ixl';
  shell.course.value = state.courseId; shell.course.disabled = locked;
  shell.level.replaceChildren(...levels.map(l => new Option(l.title,l.id)));
  shell.level.value = viewLevelId; shell.level.disabled = locked || levels.length === 1;
  shell.nav.replaceChildren();
  if (locked) {
    const current = link('Current mock exam',`#/exam/${state.activeAttempt!.id}`);
    current.setAttribute('aria-current','page');
    shell.nav.append(current);
  } else {
    const topics = link('All topics',`#/course/${state.courseId}`);
    const exams = link('Mock exams',`#/exams/${state.courseId}`);
    const revision = link('Exam revision','#/exam-revision');
    if (route.kind === 'exam-revision') revision.setAttribute('aria-current','page');
    const ixl = link('Practise with IXL','#/ixl');
    if (route.kind === 'ixl') ixl.setAttribute('aria-current','page');
    const profile = link('Progress','#/profile');
    if (route.kind === 'profile') profile.setAttribute('aria-current','page');
    if (route.kind === 'manage-progress') profile.setAttribute('aria-current','location');
    if (route.kind === 'home') topics.setAttribute('aria-current','page');
    if (route.kind === 'exam-list') exams.setAttribute('aria-current','page');
    if (route.kind === 'topic' || route.kind === 'practice') topics.setAttribute('aria-current','location');
    if (route.kind === 'review') (state.activeAttempt?.mode === 'exam' ? exams : topics).setAttribute('aria-current','location');
    shell.nav.append(topics,exams,revision,ixl,profile);
  }
}
