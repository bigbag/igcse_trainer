import type { Catalog, CatalogEntry, CoursePack } from './types.ts';
import { isCourseId, localPath, parsePack } from './validate.ts';
const record = (v: unknown): v is Record<string,unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const cache = new Map<string,CoursePack>();

export class CourseRevisionMismatch extends Error {}

async function readJSON(url: URL): Promise<unknown> {
  const response = await fetch(url,{cache:'no-cache'});
  if (!response.ok) throw new Error(`Could not load study content (HTTP ${response.status}).`);
  return response.json();
}
export async function loadCatalog(base: string): Promise<Catalog> {
  const value = await readJSON(new URL('data/catalog.json',base));
  if (!record(value) || !Array.isArray(value.courses) || !value.courses.length) throw new Error('Invalid course catalogue.');
  const seen = new Set<string>();
  for (const entry of value.courses) {
    if (!record(entry) || !isCourseId(entry.id) || seen.has(entry.id) || !text(entry.title) || !text(entry.syllabusCode) || !text(entry.revision) || !localPath(entry.packUrl) || !entry.packUrl.endsWith('.json') || !Array.isArray(entry.levels) || !entry.levels.length) throw new Error('Invalid course catalogue entry.');
    const levels = entry.levels;
    if (!levels.every(l => record(l) && text(l.id) && text(l.title)) || new Set(levels.map(l => l.id)).size !== levels.length || !levels.some(l => l.id === entry.defaultLevelId)) throw new Error('Invalid course levels.');
    seen.add(entry.id);
  }
  return value as unknown as Catalog;
}
export async function loadCourse(entry: CatalogEntry, base: string): Promise<CoursePack> {
  const url = new URL(entry.packUrl,base);
  const key = `${url.href}:${entry.revision}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const pack = parsePack(await readJSON(url));
  if (pack.course.id !== entry.id || pack.revision !== entry.revision) throw new CourseRevisionMismatch('The study bank changed. Reload to open the current version.');
  cache.set(key,pack);
  return pack;
}
