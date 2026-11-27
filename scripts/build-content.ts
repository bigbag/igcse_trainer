import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { validateCourse, parsePack, localPath, isCourseId } from '../src/content/validate.ts';
import { compileMarkdown } from './markdown.ts';
import { expandVariants } from './variants.ts';
import { expandMathPractice, validateMathPracticePools } from './math-practice/bank.ts';
import { loadGroupedPractice, validateGroupedPracticePools } from './grouped-practice.ts';
import type { CoursePack, Catalog, CoverageRow, ImageAsset, Lesson } from '../src/content/types.ts';

const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path,'utf8'));

function* lessonAssets(lesson: Lesson): Generator<string> {
  const images = (html: string) => html.matchAll(/<img src="([^"]+)"/g);
  for (const match of images(lesson.html)) yield match[1];
  for (const task of lesson.selfChecks ?? []) {
    for (const html of [task.taskHtml,task.modelHtml,task.criteriaHtml]) {
      for (const match of images(html)) yield match[1];
    }
  }
}

export async function compileCourse(directory: string): Promise<CoursePack> {
  const metadata = await json(join(directory,'course.json'));
  if (typeof metadata !== 'object' || metadata === null) throw new Error('Invalid course metadata.');
  const input = {...metadata};
  const records: Record<string,unknown> = input;
  for (const name of ['topics','questions','exams','audit']) records[name] = await json(join(directory,name+'.json'));
  if (typeof records.course === 'object' && records.course !== null && 'id' in records.course && records.course.id === 'mathematics') {
    if (!Array.isArray(records.questions)) throw new Error('Expected authored Mathematics questions.');
    records.questions.push(...expandVariants(await json(join(directory,'templates.json'))));
  }
  const checked = validateCourse(records);
  if (!checked.ok) throw new Error(checked.errors.map(e => `${directory}/${e.path}: ${e.message}`).join('\n'));
  const source = checked.value;
  if (source.course.id === 'mathematics') {
    source.questions.push(...expandMathPractice(source.topics));
    const expanded = validateCourse(source);
    if (!expanded.ok) throw new Error(expanded.errors.map(e => `${directory}/${e.path}: ${e.message}`).join('\n'));
    validateMathPracticePools(source.topics,source.questions);
  } else if (source.course.id === 'spanish' || source.course.id === 'english') {
    const added = await loadGroupedPractice(directory,source.course.id,source.topics);
    const mockFamilies = new Set(source.exams.flatMap(exam => exam.sections.flatMap(section => section.familyIds)));
    if (added.some(q => mockFamilies.has(q.familyId))) throw new Error(`${directory}: Topic practice cannot change a mock question family.`);
    source.questions.push(...added);
    const expanded = validateCourse(source);
    if (!expanded.ok) throw new Error(expanded.errors.map(e => `${directory}/${e.path}: ${e.message}`).join('\n'));
    validateGroupedPracticePools(source.course.id,source.topics,source.questions);
  }
  const assetBase = `data/assets/${source.course.id}/`;
  const lessons = await Promise.all(source.topics.map(async (topic): Promise<Lesson> => {
    const html = await readFile(join(directory,topic.lessonSource),'utf8').then(text => compileMarkdown(text,assetBase));
    const selfChecks = topic.selfChecks && await Promise.all(topic.selfChecks.map(async task => {
      const rendered = compileMarkdown(await readFile(join(directory,task.source),'utf8'),assetBase);
      const parts = /^<h2>Task<\/h2>\s*(.+?)<h2>Model<\/h2>\s*(.+?)<h2>Criteria<\/h2>\s*(.+)$/s.exec(rendered);
      if (!parts || parts.slice(1).some(part => !part.trim())) throw new Error(`${task.source}: Expected nonempty Task, Model and Criteria sections.`);
      return {levelIds:task.levelIds,taskHtml:parts[1],modelHtml:parts[2],criteriaHtml:parts[3]};
    }));
    return {topicId:topic.id,title:topic.title,html,selfChecks};
  }));
  const required = new Set<string>();
  const image = (asset: ImageAsset): ImageAsset => {
    required.add(asset.src);
    return {...asset,src:assetBase+asset.src.replace(/^assets\//,'')};
  };
  const questions = source.questions.map(q => {
    const base = {...q,images:q.images?.map(image),solution:{...q.solution,images:q.solution.images?.map(image)}};
    return q.type === 'single' || q.type === 'multi' ? {...base,options:q.options.map(o => ({...o,image:o.image ? image(o.image) : undefined}))} : base;
  });
  for (const lesson of lessons) for (const asset of lessonAssets(lesson)) required.add('assets/'+asset.slice(assetBase.length));
  for (const asset of required) {
    if (!localPath(asset)) throw new Error('Unsafe asset path: '+asset);
    const data = await readFile(join(directory,asset));
    if (asset.endsWith('.svg') && /<script|<foreignObject|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|data:|javascript:)/i.test(data.toString())) throw new Error('Unsafe SVG: '+asset);
  }
  const rows = new Map<string,CoverageRow>();
  for (const objective of source.objectives) for (const levelId of objective.levelIds) {
    rows.set(`${objective.id}/${levelId}`,{objectiveId:objective.id,levelId,materialTopicId:null,practiceTopicId:null,selfCheckTopicId:null,status:'missing'});
  }
  for (const topic of source.topics) {
    for (const id of topic.objectiveIds) for (const level of topic.levelIds) {
      const row = rows.get(`${id}/${level}`);
      if (row) row.materialTopicId ??= topic.id;
    }
    for (const task of topic.selfChecks ?? []) for (const id of task.objectiveIds) for (const level of task.levelIds) {
      rows.get(`${id}/${level}`)!.selfCheckTopicId ??= topic.id;
    }
  }
  for (const q of source.questions) for (const id of q.objectiveIds) for (const level of q.levelIds) {
    rows.get(`${id}/${level}`)!.practiceTopicId ??= q.topicId;
  }
  for (const objective of source.objectives) for (const level of objective.levelIds) {
    const row = rows.get(`${objective.id}/${level}`)!;
    if (row.materialTopicId && (objective.assessment === 'support-only' || row.practiceTopicId) && (objective.assessment === 'direct' || row.selfCheckTopicId)) {
      row.status = row.practiceTopicId ? 'supported' : 'self-check';
    }
  }
  const coverage = [...rows.values()];
  const body = {course:source.course,objectives:source.objectives,topics:source.topics,questions,exams:source.exams,lessons,coverage};
  const revision = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0,20);
  return parsePack({revision,...body});
}

export async function compileCatalog(root: string): Promise<Catalog> {
  const ids = await json(join(root,'catalog.json'));
  if (!Array.isArray(ids) || !ids.every(isCourseId) || new Set(ids).size !== ids.length) throw new Error('Invalid source catalogue.');
  const publicDir = resolve('.generated');
  const destination = join(publicDir,'data');
  await rm(publicDir,{recursive:true,force:true});
  await mkdir(destination,{recursive:true});
  const catalog: Catalog = {courses:[]};
  for (const id of ids) {
    const directory = join(root,id);
    const pack = await compileCourse(directory);
    await writeFile(join(destination,id+'.json'),JSON.stringify(pack));
    const assets = new Set<string>();
    const collect = (image: ImageAsset) => assets.add(image.src);
    for (const q of pack.questions) {
      q.images?.forEach(collect); q.solution.images?.forEach(collect);
      if (q.type === 'single' || q.type === 'multi') for (const option of q.options) if (option.image) collect(option.image);
    }
    for (const lesson of pack.lessons) for (const asset of lessonAssets(lesson)) assets.add(asset);
    for (const asset of assets) {
      const relative = asset.slice(`data/assets/${id}/`.length);
      const target = join(destination,'assets',id,relative);
      await mkdir(dirname(target),{recursive:true});
      await copyFile(join(directory,'assets',relative),target);
    }
    const c = pack.course;
    catalog.courses.push({id:c.id,title:c.title,syllabusCode:c.syllabusCode,levels:c.levels,defaultLevelId:c.defaultLevelId,revision:pack.revision,packUrl:`data/${c.id}.json`});
  }
  await writeFile(join(destination,'catalog.json'),JSON.stringify(catalog));
  return catalog;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const catalog = await compileCatalog(resolve('content'));
  console.log(`Compiled ${catalog.courses.length} courses.`);
}
