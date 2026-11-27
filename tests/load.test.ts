import test from 'node:test';
import assert from 'node:assert/strict';
import { CourseRevisionMismatch, loadCatalog, loadCourse } from '../src/content/load.ts';
import { pack } from './fixtures/course.ts';
const course = pack();
const entry = {id:course.course.id,title:course.course.title,syllabusCode:course.course.syllabusCode,levels:course.course.levels,defaultLevelId:course.course.defaultLevelId,revision:course.revision,packUrl:'data/mathematics.json'};

test('catalogue loading rejects invalid identity and remote pack paths', async t => {
  let payload: unknown = {courses:[entry]};
  t.mock.method(globalThis,'fetch',async () => new Response(JSON.stringify(payload)));
  assert.equal((await loadCatalog('https://example.com/trainer/')).courses[0].id,'mathematics');
  for (const change of [{id:['mathematics']},{packUrl:'https://other.test/course.json'},{defaultLevelId:'missing'},{levels:[{id:'foundation',title:[]}]}]) {
    payload = {courses:[{...entry,...change}]};
    await assert.rejects(loadCatalog('https://example.com/trainer/'));
  }
});
test('the IB catalogue entry retains both independent profiles', async t => {
  const levels = [{id:'sl',title:'Standard Level'},{id:'hl',title:'Higher Level'}];
  const ib = {...entry,id:'ib-biology',title:'IB Diploma Biology',syllabusCode:'IB Biology',levels,defaultLevelId:'sl',packUrl:'data/ib-biology.json'};
  t.mock.method(globalThis,'fetch',async () => new Response(JSON.stringify({courses:[entry,ib]})));
  assert.deepEqual((await loadCatalog('https://example.com/trainer/')).courses,[entry,ib]);
});
test('a catalogue revision cannot silently load a different answer key', async t => {
  t.mock.method(globalThis,'fetch',async (_url: URL, init: RequestInit) => {
    assert.equal(init.cache,'no-cache');
    return new Response(JSON.stringify(course));
  });
  await assert.rejects(loadCourse({...entry,revision:'new-key'},'https://example.com/trainer/'),CourseRevisionMismatch);
});
