import test from 'node:test';
import assert from 'node:assert/strict';
import { compileCourse } from '../../scripts/build-content.ts';
import { topicSections } from '../../src/views/topic-sections.ts';
import { stAndrews } from '../../src/content/st-andrews.ts';

const courses = ['mathematics','biology','ib-biology','spanish','english','geography','computer-science'];

test('topic sections partition every level catalogue', async () => {
  for (const course of courses) {
    const pack = await compileCourse(`content/${course}`);
    for (const level of pack.course.levels) {
      const sections = topicSections(pack,level.id);
      const ids = sections.flatMap(section => section.topics.map(topic => topic.id));
      const eligible = pack.topics.filter(topic => topic.levelIds.includes(level.id)).map(topic => topic.id);
      assert.deepEqual(ids.sort(),eligible.sort(),`${course}/${level.id}`);
      assert.ok(sections.every(section => section.title.trim() && section.topics.length));
      if (course === 'ib-biology') assert.equal(ids.includes('a2-1-origins-of-cells'),level.id === 'hl');
    }
    for (const [id,scope] of Object.entries(stAndrews[pack.course.id])) {
      const topic = pack.topics.find(topic => topic.id === id);
      assert.ok(topic,`${course}: SA topic ${id} does not exist`);
      if (!scope || scope === true) continue;
      for (const objective of scope) {
        assert.ok(topic.objectiveIds.includes(objective),`${course}/${id}: SA objective ${objective} is not in this lesson`);
      }
    }
  }
});
