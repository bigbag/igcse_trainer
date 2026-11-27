import type { AttemptContent, Question } from './content/types.ts';
import { localPath } from './content/validate.ts';

const imageMime = /^image\/(?:svg\+xml|png|jpeg|webp|gif)$/i;

export function questionAssetPaths(questions: readonly Question[]): Set<string> {
  const paths = new Set<string>();
  for (const q of questions) {
    for (const image of q.images ?? []) paths.add(image.src);
    for (const image of q.solution.images ?? []) paths.add(image.src);
    if (q.type === 'single' || q.type === 'multi') for (const option of q.options) if (option.image) paths.add(option.image.src);
  }
  return paths;
}

export function isSavedImage(value: unknown): value is string {
  if (typeof value !== 'string' || !/^data:image\/(?:svg\+xml|png|jpeg|webp|gif);base64,/i.test(value)) return false;
  const offset = value.indexOf(',') + 1;
  return value.length > offset && (value.length - offset) % 4 === 0 && !value.endsWith('===') && !/[^a-z0-9+/=]|=[^=]/i.test(value.slice(offset));
}

export async function captureAttemptAssets(content: AttemptContent, base: string): Promise<Record<string,string>> {
  const assets: Record<string,string> = {};
  await Promise.all([...questionAssetPaths(content.questions)].map(async path => {
    if (!localPath(path) || !path.startsWith('data/assets/')) throw new Error('Invalid question illustration path.');
    const response = await fetch(new URL(path,base),{redirect:'error'});
    if (!response.ok) throw new Error('Could not load a question illustration. Try again.');
    const mime = response.headers.get('content-type')?.split(';',1)[0].trim() ?? '';
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!bytes.length || !imageMime.test(mime)) throw new Error('Could not read a question illustration.');
    let binary = '';
    for (let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
    assets[path] = `data:${mime};base64,${btoa(binary)}`;
  }));
  return assets;
}
