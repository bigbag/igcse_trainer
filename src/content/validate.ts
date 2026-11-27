import type { CourseId, CourseSource, CoursePack, Question, NumericTemplate, ValidationError, ValidationResult } from './types.ts';

const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(text) && new Set(v).size === v.length;
const identifier = (v: unknown): v is string => text(v) && /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(v) && !['constructor','prototype','__proto__'].includes(v);
export const localPath = (v: unknown): v is string => text(v) && /^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(v) && !v.split('/').some(part => part === '..' || part === '.' || !part);
export const isCourseId = (v: unknown): v is CourseId => v === 'biology' || v === 'ib-biology' || v === 'mathematics' || v === 'spanish' || v === 'english' || v === 'geography' || v === 'computer-science';
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const templateParameters: Record<string,string[]> = {
  'reverse-percentage':['reducedPrice','discountPercent'],
  'linear-brackets':['factor','offset','rightHandSide'],
  'arithmetic-sequence':['firstTerm','difference','termNumber'],
  'right-triangle':['legA','legB'],
  'rate':['distanceKm','timeMinutes'],
  'missing-mean':['mean','count','knownSum'],
};

export function parseTemplates(value: unknown): NumericTemplate[] {
  if (!Array.isArray(value)) throw new Error('Expected an array of numeric templates.');
  const variantIds = new Set<string>();
  for (const template of value) {
    if (!record(template) || !text(template.kind) || !Object.hasOwn(templateParameters,template.kind) || !identifier(template.familyId) || !identifier(template.topicId) || !identifier(template.sourceId) || !strings(template.objectiveIds) || !strings(template.levelIds) || !Array.isArray(template.cases) || !template.cases.length) throw new Error('Invalid numeric template metadata.');
    for (const c of template.cases) {
      if (!record(c) || !identifier(c.id) || variantIds.has(c.id) || !templateParameters[template.kind].every(name => finite(c[name]))) throw new Error('Invalid numeric template case parameters.');
      variantIds.add(c.id);
    }
  }
  const templates = value as NumericTemplate[];
  for (const t of templates) {
    let valid: boolean;
    switch (t.kind) {
      case 'reverse-percentage': valid = t.cases.every(c => Number.isInteger(c.reducedPrice) && c.reducedPrice > 0 && c.reducedPrice <= 100000 && Number.isInteger(c.discountPercent) && c.discountPercent >= 0 && c.discountPercent < 100); break;
      case 'linear-brackets': valid = t.cases.every(c => Number.isInteger(c.factor) && c.factor >= 1 && c.factor <= 12 && Number.isInteger(c.offset) && Math.abs(c.offset) <= 12 && Number.isInteger(c.rightHandSide) && Math.abs(c.rightHandSide) <= 240); break;
      case 'arithmetic-sequence': valid = t.cases.every(c => Number.isInteger(c.firstTerm) && Math.abs(c.firstTerm) <= 100 && Number.isInteger(c.difference) && Math.abs(c.difference) <= 20 && Number.isInteger(c.termNumber) && c.termNumber >= 1 && c.termNumber <= 1000); break;
      case 'right-triangle': valid = t.cases.every(c => Number.isInteger(c.legA) && Number.isInteger(c.legB) && c.legA > 0 && c.legB > 0 && c.legA <= 1000 && c.legB <= 1000 && Number.isInteger(Math.sqrt(c.legA*c.legA+c.legB*c.legB))); break;
      case 'rate': valid = t.cases.every(c => Number.isInteger(c.distanceKm) && c.distanceKm > 0 && c.distanceKm <= 10000 && Number.isInteger(c.timeMinutes) && c.timeMinutes >= 1 && c.timeMinutes <= 1440); break;
      case 'missing-mean': valid = t.cases.every(c => Number.isInteger(c.mean) && c.mean >= 0 && c.mean <= 1000 && Number.isInteger(c.count) && c.count >= 2 && c.count <= 20 && Number.isInteger(c.knownSum) && c.knownSum >= 0 && c.knownSum <= c.mean*c.count && c.mean*c.count-c.knownSum <= 1000); break;
    }
    if (!valid) throw new Error(`Invalid parameter bounds for ${t.familyId}: ${t.kind}.`);
  }
  return templates;
}

function inspectQuestion(q: Record<string,unknown>, path: string, require: (ok: unknown, path: string, message: string) => void, levelIds?: ReadonlySet<unknown>): void {
  function images(input: unknown, path: string) {
    if (input === undefined) return;
    require(Array.isArray(input),path,'Expected images.');
    if (!Array.isArray(input)) return;
    for (const [i,image] of input.entries()) {
      require(record(image) && localPath(image.src) && /\.(svg|png|jpe?g|webp|gif)$/i.test(image.src) && text(image.alt),`${path}.${i}`,'Image needs a local path and English alternative text.');
      if (record(image) && image.caption !== undefined) require(text(image.caption),`${path}.${i}.caption`,'Expected caption text.');
    }
  }
  for (const key of ['familyId','topicId','sourceId']) require(identifier(q[key]),path+'.'+key,'Expected an identifier.');
  require(text(q.prompt),path+'.prompt','Question prompt is required.');
  require(strings(q.levelIds) && (!levelIds || q.levelIds.every(id => levelIds.has(id))),path+'.levelIds','Expected valid course levels.');
  require(strings(q.objectiveIds),path+'.objectiveIds','Expected objective identifiers.');
  if (q.context !== undefined) require(text(q.context),path+'.context','Expected context text.');
  if (q.passageId !== undefined) require(identifier(q.passageId) && text(q.context) && (q.contextLang === 'en' || q.contextLang === 'es'),path+'.passageId','A passage needs a valid identifier, context and language.');
  for (const key of ['contextLang','answerLang']) if (q[key] !== undefined) require(text(q[key]) && ['en','es'].includes(q[key]),path+'.'+key,'Unknown language.');
  images(q.images,path+'.images');
  const solution = record(q.solution) ? q.solution : {};
  require(text(solution.answer) && Array.isArray(solution.steps) && solution.steps.length > 0 && solution.steps.every(text),path+'.solution','A final answer and worked steps are required.');
  for (const key of ['check','commonError']) if (solution[key] !== undefined) require(text(solution[key]),path+'.solution.'+key,'Expected explanation text.');
  images(solution.images,path+'.solution.images');
  if (q.type === 'number') {
    require(finite(q.expected),path+'.expected','Expected a finite number.');
    require(finite(q.tolerance) && q.tolerance >= 0,path+'.tolerance','Expected a nonnegative tolerance.');
    require(typeof q.allowFraction === 'boolean' && text(q.formatHint),path,'Specify numeric format and fraction handling.');
  } else if (q.type === 'text') {
    require(strings(q.accepted) && typeof q.caseSensitive === 'boolean',path+'.accepted','Expected accepted forms and an explicit case rule.');
  } else if (q.type === 'single' || q.type === 'multi') {
    const options = Array.isArray(q.options) ? q.options : [];
    require(options.length >= 2 && options.every(o => record(o) && identifier(o.id) && text(o.text)),path+'.options','Expected at least two named choices.');
    const optionIds = new Set(options.filter(record).map(o => o.id));
    require(optionIds.size === options.length,path+'.options','Duplicate option ID.');
    for (const [j,o] of options.entries()) if (record(o) && o.image !== undefined) images([o.image],path+`.options.${j}.image`);
    if (q.type === 'single') require(optionIds.has(q.correctOptionId),path+'.correctOptionId','Correct option must exist.');
    else require(strings(q.correctOptionIds) && q.correctOptionIds.every(id => optionIds.has(id)),path+'.correctOptionIds','Expected a unique set of existing correct options.');
    if (q.shuffleOptions !== undefined) require(typeof q.shuffleOptions === 'boolean',path+'.shuffleOptions','Expected a boolean.');
  } else require(false,path+'.type','Unknown question type.');
}

export function isQuestion(value: unknown): value is Question {
  if (!record(value) || !identifier(value.id)) return false;
  let valid = true;
  inspectQuestion(value,'question',ok => { if (!ok) valid = false; });
  return valid;
}

function inspect(value: unknown, authored: boolean): ValidationError[] {
  const errors: ValidationError[] = [];
  const require = (ok: unknown, path: string, message: string) => { if (!ok) errors.push({path,message}); };
  if (!record(value)) return [{path:'course',message:'Expected a course object.'}];
  const rows = (name: string): Record<string, unknown>[] => {
    const v = value[name];
    require(Array.isArray(v) && v.every(record),name,'Expected an array of objects.');
    return Array.isArray(v) ? v.filter(record) : [];
  };
  const course = record(value.course) ? value.course : {};
  require(isCourseId(course.id),'course.id','Unknown course.');
  for (const key of ['title','board','syllabusCode']) require(text(course[key]),'course.'+key,'Required text.');
  require(Number.isInteger(course.examYear) && Number(course.examYear) >= 2027,'course.examYear','Expected an exam year.');
  require(text(course.syllabusUrl) && /^https:\/\//.test(course.syllabusUrl),'course.syllabusUrl','Expected an HTTPS source.');
  const levels = Array.isArray(course.levels) ? course.levels : [];
  require(levels.length && levels.every(v => record(v) && identifier(v.id) && text(v.title)),'course.levels','Expected named course levels.');
  const levelIds = new Set(levels.filter(record).map(v => v.id));
  require(levelIds.size === levels.length,'course.levels','Duplicate level.');
  require(levelIds.has(course.defaultLevelId),'course.defaultLevelId','Default level must exist.');
  const objectives = rows('objectives'), topics = rows('topics'), questions = rows('questions'), exams = rows('exams');
  const audit = authored ? rows('audit') : [];
  for (const [name, entries] of [['objectives',objectives],['topics',topics],['questions',questions],['exams',exams]] as const) {
    require(entries.length,name,'Collection must not be empty.');
    const seen = new Set();
    for (const [i,row] of entries.entries()) {
      require(identifier(row.id),`${name}.${i}.id`,'Expected a stable identifier.');
      require(!seen.has(row.id),`${name}.${i}.id`,'Duplicate identifier.'); seen.add(row.id);
    }
  }
  function refs(row: Record<string,unknown>, path: string, objectivesRequired: boolean) {
    require(strings(row.levelIds) && row.levelIds.every(id => levelIds.has(id)),path+'.levelIds','Expected valid course levels.');
    if (objectivesRequired) require(strings(row.objectiveIds),path+'.objectiveIds','Expected objective identifiers.');
  }
  for (const [i,row] of objectives.entries()) {
    refs(row,`objectives.${i}`,false);
    require(text(row.title) && text(row.sourceReference),`objectives.${i}`,'An objective needs its title and source reference.');
    require(text(row.assessment) && ['direct','support-only','both'].includes(row.assessment),`objectives.${i}.assessment`,'Unknown assessment mode.');
  }
  for (const [i,row] of topics.entries()) {
    refs(row,`topics.${i}`,true);
    require(text(row.title),`topics.${i}.title`,'Required topic title.');
    require(localPath(row.lessonSource) && row.lessonSource.startsWith('lessons/') && row.lessonSource.endsWith('.md'),`topics.${i}.lessonSource`,'Expected a local Markdown lesson.');
    require(text(row.assessment) && ['direct','support-only'].includes(row.assessment),`topics.${i}.assessment`,'Unknown assessment mode.');
    if (row.selfChecks !== undefined) require(Array.isArray(row.selfChecks) && row.selfChecks.every(task =>
      record(task) && strings(task.objectiveIds) && strings(task.levelIds) &&
      localPath(task.source) && task.source.startsWith('lessons/') && task.source.endsWith('.md')
    ),`topics.${i}.selfChecks`,'Expected objective and level links and a local Markdown task.');
  }
  for (const [i,q] of questions.entries()) inspectQuestion(q,`questions.${i}`,require,levelIds);
  for (const [i,e] of exams.entries()) {
    require(text(e.title) && levelIds.has(e.levelId),`exams.${i}`,'Expected a titled exam for a valid level.');
    require(finite(e.durationMinutes) && e.durationMinutes > 0,`exams.${i}.durationMinutes`,'Duration must be positive.');
    if (e.paperTopicId !== undefined) require(identifier(e.paperTopicId) && !e.paperTopicId.includes(':'),`exams.${i}.paperTopicId`,'Expected a topic ID for a lesson link.');
    require(Array.isArray(e.sections) && e.sections.length > 0 && e.sections.every(s => record(s) && text(s.title) && strings(s.familyIds) && Number.isInteger(s.count) && Number(s.count) > 0),`exams.${i}.sections`,'Expected named sections with positive quotas.');
  }
  for (const [i,a] of audit.entries()) {
    require(identifier(a.sourceId) && text(a.sourceReference) && text(a.reason) && Array.isArray(a.objectiveIds) && a.objectiveIds.every(text),`audit.${i}`,'Expected a complete source decision.');
    require(text(a.decision) && ['adapted','rewritten','lesson-only','reference-only'].includes(a.decision),`audit.${i}.decision`,'Unknown source decision.');
    require(text(a.rights) && ['original','permitted','link-only'].includes(a.rights),`audit.${i}.rights`,'Unknown source rights.');
  }
  if (authored && value.templates !== undefined) {
    try { parseTemplates(value.templates); }
    catch (error) { errors.push({path:'templates',message:error instanceof Error ? error.message : 'Invalid numeric templates.'}); }
  }
  if (errors.length) return errors;
  // Structural validation above makes the cross-reference checks safe.
  const s = value as unknown as CourseSource;
  const objectiveMap = new Map(s.objectives.map(o => [o.id,o]));
  const topicMap = new Map(s.topics.map(t => [t.id,t]));
  const families = new Map<string, Question[]>();
  const sources = new Map(s.audit?.map(a => [a.sourceId,a]) ?? []);
  for (const t of s.topics) {
    for (const id of t.objectiveIds) require(objectiveMap.has(id),`topics.${t.id}.objectiveIds`,'Unknown objective.');
    for (const task of t.selfChecks ?? []) for (const id of task.objectiveIds) {
      const o = objectiveMap.get(id);
      require(t.objectiveIds.includes(id) && o && task.levelIds.every(level => t.levelIds.includes(level) && o.levelIds.includes(level)),`topics.${t.id}.selfChecks`,'Self-check task must target an eligible topic objective.');
    }
  }
  for (const q of s.questions) {
    const topic = topicMap.get(q.topicId);
    require(topic,`questions.${q.id}.topicId`,'Unknown topic.');
    for (const id of q.objectiveIds) {
      const o = objectiveMap.get(id);
      require(topic?.objectiveIds.includes(id) && o && o.assessment !== 'support-only' && q.levelIds.every(level => o.levelIds.includes(level)),`questions.${q.id}.objectiveIds`,'Question must target an eligible, directly assessed topic objective.');
    }
    require(topic && q.levelIds.every(level => topic.levelIds.includes(level)),`questions.${q.id}.levelIds`,'Question level must be eligible for its topic.');
    if (authored) require(sources.has(q.sourceId) && sources.get(q.sourceId)?.rights !== 'link-only',`questions.${q.id}.sourceId`,'Required content needs publication rights.');
    const family = families.get(q.familyId) ?? [];
    family.push(q); families.set(q.familyId,family);
  }
  for (const [id,family] of families) {
    require(family.length >= 2,`families.${id}`,'Each family needs at least two variants.');
    const first = family[0];
    require(family.every(q => q.topicId === first.topicId && [...q.levelIds].sort().join() === [...first.levelIds].sort().join() && [...q.objectiveIds].sort().join() === [...first.objectiveIds].sort().join()),`families.${id}`,'Family variants must share topic, objectives, and levels.');
  }
  for (const t of s.topics) if (t.assessment === 'direct') for (const level of t.levelIds) {
    const ids = new Set(s.questions.filter(q => q.topicId === t.id && q.levelIds.includes(level)).map(q => q.familyId));
    require(ids.size >= 2,`topics.${t.id}.${level}`,'A directly assessed topic needs two families at this level.');
  }
  for (const e of s.exams) {
    if (e.paperTopicId !== undefined) {
      const paper = topicMap.get(e.paperTopicId);
      require(paper?.assessment === 'support-only' && paper.levelIds.includes(e.levelId) && paper.selfChecks?.some(task => task.levelIds.includes(e.levelId)),`exams.${e.id}.paperTopicId`,'The paper needs a written task at the mock level.');
    }
    const seen = new Set<string>();
    for (const section of e.sections) {
      for (const id of section.familyIds) {
        require(!seen.has(id),`exams.${e.id}`,'Section family pools must be disjoint.'); seen.add(id);
        require(families.get(id)?.every(q => q.levelIds.includes(e.levelId)),`exams.${e.id}.${id}`,'Unknown or ineligible family.');
      }
      require(section.count <= section.familyIds.length,`exams.${e.id}`,'Not enough distinct families for this quota.');
    }
  }
  return errors;
}

export function validateCourse(value: unknown): ValidationResult {
  const errors = inspect(value,true);
  return errors.length ? {ok:false,errors} : {ok:true,value:value as CourseSource};
}

export function parsePack(value: unknown): CoursePack {
  const errors = inspect(value,false);
  if (!record(value) || !text(value.revision) || !Array.isArray(value.lessons) || !Array.isArray(value.coverage)) throw new Error('Invalid compiled course.');
  for (const lesson of value.lessons) {
    if (!record(lesson) || !text(lesson.topicId) || !text(lesson.title) || !text(lesson.html) ||
        (lesson.selfChecks !== undefined && (!Array.isArray(lesson.selfChecks) || !lesson.selfChecks.every(task =>
          record(task) && strings(task.levelIds) && text(task.taskHtml) && text(task.modelHtml) && text(task.criteriaHtml)
        )))) errors.push({path:'lessons',message:'Invalid compiled lesson.'});
  }
  for (const row of value.coverage) if (!record(row) || !text(row.objectiveId) || !text(row.levelId) ||
    ![row.materialTopicId,row.practiceTopicId,row.selfCheckTopicId].every(id => id === null || text(id)) ||
    !text(row.status) || !['supported','self-check','missing'].includes(row.status)) errors.push({path:'coverage',message:'Invalid coverage row.'});
  if (errors.length) throw new Error(errors.map(e => `${e.path}: ${e.message}`).join('\n'));
  const pack = value as unknown as CoursePack;
  const topics = new Map(pack.topics.map(topic => [topic.id,topic]));
  const lessons = new Map(pack.lessons.map(lesson => [lesson.topicId,lesson]));
  for (const topic of pack.topics) {
    const lesson = lessons.get(topic.id);
    if (!lesson) throw new Error(`Missing lesson: ${topic.id}`);
    const tasks = topic.selfChecks ?? [];
    if ((lesson.selfChecks?.length ?? 0) !== tasks.length || tasks.some((task,i) =>
      task.levelIds.length !== lesson.selfChecks![i].levelIds.length || !task.levelIds.every(id => lesson.selfChecks![i].levelIds.includes(id))
    )) throw new Error(`Missing or ineligible compiled self-check task: ${topic.id}`);
  }
  const objectives = new Map(pack.objectives.map(objective => [objective.id,objective]));
  const seen = new Set<string>();
  for (const row of pack.coverage) {
    const key = `${row.objectiveId}/${row.levelId}`;
    if (seen.has(key)) throw new Error(`Duplicate coverage row: ${key}`);
    seen.add(key);
    if (!objectives.get(row.objectiveId)?.levelIds.includes(row.levelId)) throw new Error(`Ineligible coverage row: ${key}`);
    for (const id of [row.materialTopicId,row.practiceTopicId,row.selfCheckTopicId]) if (id !== null) {
      const topic = topics.get(id);
      if (!topic?.levelIds.includes(row.levelId) || !topic.objectiveIds.includes(row.objectiveId)) throw new Error(`Ineligible coverage topic: ${id} (${key})`);
    }
  }
  for (const objective of pack.objectives) for (const level of objective.levelIds) {
    if (!seen.has(`${objective.id}/${level}`)) throw new Error(`Missing coverage row: ${objective.id}/${level}`);
  }
  return pack;
}
