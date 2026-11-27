import test from 'node:test';
import assert from 'node:assert/strict';
import { pack, numberQuestion } from './fixtures/course.ts';
import { getReview, recordProgress, startAttempt, transition } from '../src/attempts.ts';
import { selectGroupedPractice } from '../src/grouped-practice.ts';
import type { Progress, SingleQuestion } from '../src/content/types.ts';

function context(progress: Progress = {results:{},lastVariantByFamily:{}}) {
  return {id:'attempt-1',now:1000,random:() => 0.25,progress};
}
test('practice caps the pool, excludes higher-only questions, and keeps common content at higher', () => {
  const p = pack();
  p.course.id = 'biology';
  p.questions = Array.from({length:24},(_,i) => numberQuestion({id:`q${i}`,familyId:`f${Math.floor(i/2)}`}));
  p.questions.push(numberQuestion({id:'high-a',familyId:'high',levelIds:['higher']}),numberQuestion({id:'high-b',familyId:'high',levelIds:['higher']}));
  const base = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context());
  assert.equal(base.questionIds.length,10);
  assert.equal(new Set(base.questionIds.map(id => p.questions.find(q => q.id === id)!.familyId)).size,10);
  assert.ok(base.questionIds.every(id => !id.startsWith('high')));
  p.questions = p.questions.filter(q => ['f0','high'].includes(q.familyId));
  const higher = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'higher'},context());
  assert.deepEqual(new Set(higher.questionIds.map(id => p.questions.find(q => q.id === id)!.familyId)),new Set(['f0','high']));
});
test('practice rotates variants and permits a short pool', () => {
  const p = pack();
  p.course.id = 'biology';
  const a = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context());
  const progress: Progress = {results:{},lastVariantByFamily:{}};
  for (const id of a.questionIds) progress.lastVariantByFamily[p.questions.find(q => q.id === id)!.familyId] = id;
  const b = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context(progress));
  assert.equal(b.questionIds.length,2);
  assert.ok(b.questionIds.every(id => !a.questionIds.includes(id)));
});
test('Mathematics sessions choose 20 distinct questions across families and avoid completed items', () => {
  const p = pack();
  p.questions = Array.from({length:48},(_,i) => numberQuestion({id:`q${i}`,familyId:`f${i % 4}`}));
  p.questions.push(numberQuestion({id:'high',familyId:'high',levelIds:['higher']}));
  const request = {mode:'practice',topicId:'percentages',levelId:'foundation',count:20} as const;
  const progress: Progress = {results:{},lastVariantByFamily:{}};
  const a = startAttempt(p,request,context(progress));
  assert.equal(new Set(a.questionIds).size,20);
  const families = a.questionIds.map(id => p.questions.find(q => q.id === id)!.familyId);
  for (let i=0;i<20;i+=4) assert.equal(new Set(families.slice(i,i+4)).size,4);
  assert.ok(families.every((id,i) => id !== 'high' && id !== families[i-1]));
  const changed = startAttempt(p,request,{...context(progress),random:() => 0.75});
  assert.notDeepEqual(new Set(changed.questionIds),new Set(a.questionIds));
  for (const id of a.questionIds) {
    transition(a,{type:'answer',questionId:id,value:'8'},1100);
    transition(a,{type:'submit-answer'},1200);
    transition(a,{type:'next'},1300);
  }
  recordProgress(progress,a);
  const next = startAttempt(p,{...request,levelId:'higher'},context(progress));
  assert.ok(next.questionIds.every(id => !a.questionIds.includes(id)));
});

test('Mathematics fills with remaining unseen, then incorrect, then the oldest correct items', () => {
  const p = pack();
  p.questions = Array.from({length:12},(_,i) => numberQuestion({id:`q${i}`,familyId:`f${i % 3}`}));
  const progress: Progress = {results:{},lastVariantByFamily:{}};
  for (let i=3;i<12;i++) progress.results[`q${i}`] = {correct:i >= 5,answer:'8',updatedAt:i};
  const attempt = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context(progress));
  const ids = attempt.questionIds;
  assert.deepEqual(new Set(ids.slice(0,3)),new Set(['q0','q1','q2']));
  assert.deepEqual(new Set(ids.slice(3,5)),new Set(['q3','q4']));
  assert.deepEqual(ids.slice(5),['q5','q6','q7','q8','q9']);
});

test('Spanish practice fills either size without cutting or repeating passage groups', () => {
  const clusters = [2,3,4,3,4].map((size, group) => Array.from({length:size}, (_, i) =>
    ({...numberQuestion({id:`g${group}-${i}`,familyId:`skill-${i}`}),passageId:`g${group}`,context:'Un texto español.',contextLang:'es' as const})));
  const items = [...clusters.flat(),...Array.from({length:10},(_, i) => numberQuestion({id:`s${i}`}))];
  const ids = (questions: readonly {id:string}[]) => questions.map(q => q.id);
  for (const count of [10,20] as const) {
    for (const seed of [0,0.99]) {
      const chosen = selectGroupedPractice(items,count,true,context().progress,() => seed)!;
      const order = ids(chosen);
      assert.equal(new Set(order).size,count);
      assert.equal(order.length,count);
      assert.ok(clusters.some(group => order.includes(group[0].id)));
      for (const group of clusters) {
        const first = order.indexOf(group[0].id);
        if (first >= 0) assert.deepEqual(order.slice(first,first+group.length),ids(group));
        else assert.ok(group.every(q => !order.includes(q.id)));
      }
    }
  }
  const full = [...clusters.slice(0,4).flat(),...items.slice(-8)];
  const inOrder = selectGroupedPractice(full,20,true,context().progress,() => 0.99)!;
  let swap = true;
  const moved = selectGroupedPractice(full,20,true,context().progress,() => {
    if (swap) { swap = false; return 0; }
    return 0.99;
  })!;
  assert.notDeepEqual(ids(moved),ids(inOrder));
  const tight = [clusters[0],clusters[1],clusters[2],clusters[4]];
  const history = context().progress;
  for (const q of [...tight[0],...tight[2],...tight[3]]) history.results[q.id] = {correct:true,answer:'8',updatedAt:1};
  const exact = selectGroupedPractice(tight.flat(),10,true,history,() => 0)!;
  assert.deepEqual(new Set(ids(exact)),new Set(ids([...tight[0],...tight[2],...tight[3]])));
});

test('Spanish practice prefers unseen items, then past mistakes, among complete selections', () => {
  const options = Array.from({length:12},(_, i) => numberQuestion({id:`s${i}`}));
  const progress = context().progress;
  for (const q of options.slice(1)) progress.results[q.id] = {correct:q.id !== 's1',answer:'8',updatedAt:1};
  for (const seed of [0,0.99]) {
    const chosen = selectGroupedPractice(options,10,false,progress,() => seed)!;
    assert.ok(chosen.some(q => q.id === 's0'));
    assert.ok(chosen.some(q => q.id === 's1'));
  }
});

test('one more unseen grouped-practice item outweighs the rest of a session of past mistakes', () => {
  const blocks = [2,3,4,3,2].map((size,group) => Array.from({length:size},(_,i) => ({
    ...numberQuestion({id:`reading-${group}-${i}`}),passageId:`text-${group}`,context:`Text ${group}`,contextLang:'en' as const,
  })));
  const fresh = blocks[0][0].id;
  const progress = context().progress;
  for (const q of blocks.flat()) if (q.id !== fresh) {
    progress.results[q.id] = {correct:q.passageId === 'text-0',answer:'8',updatedAt:1};
  }
  const selected = selectGroupedPractice(blocks.flat(),10,true,progress,() => 0.99)!;
  assert.equal(selected.length,10);
  const first = selected.findIndex(q => q.id === fresh);
  assert.ok(first >= 0);
  assert.deepEqual(selected.slice(first,first+2),blocks[0]);
});
test('impossible mock quotas fail instead of repeating questions', () => {
  const p = pack();
  p.exams[0].sections[0].count = 3;
  assert.throws(() => startAttempt(p,{mode:'exam',blueprintId:'maths-practice'},context()),/famil/i);
});
test('practice shows a solution after either result and invalid input stays editable', () => {
  const p = pack();
  const a = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context());
  assert.equal(transition(a,{type:'next'},2000).changed,false);
  assert.equal(transition(a,{type:'submit-answer'},2000).changed,false);
  assert.equal(a.status,'answering');
  for (let index=0; index<a.questionIds.length; index++) {
    const q = p.questions.find(q => q.id === a.questionIds[index])!;
    assert.equal(q.type,'number');
    if (q.type !== 'number') throw new Error('Fixture needs numeric questions');
    transition(a,{type:'answer',questionId:q.id,value:index === 0 ? String(q.expected) : '-999'},2100+index);
    transition(a,{type:'submit-answer'},2200+index);
    assert.equal(a.status,'solution');
    assert.equal(transition(a,{type:'answer',questionId:q.id,value:'0'},2300+index).changed,false);
    transition(a,{type:'next'},2400+index);
  }
  assert.equal(a.status,'complete');
  assert.deepEqual([a.summary!.correct,a.summary!.incorrect,a.summary!.unanswered],[1,3,0]);
  const progress: Progress = {results:{},lastVariantByFamily:{}};
  recordProgress(progress,a);
  const saved = JSON.stringify(progress);
  recordProgress(progress,a);
  assert.equal(JSON.stringify(progress),saved);
  assert.equal(Object.values(progress.results).filter(r => r.correct).length,1);
});

test('practice shuffles choices by default and keeps their order on retry', () => {
  const p = pack();
  p.questions = [p.questions[0],p.questions[2]];
  p.questions = p.questions.map((q): SingleQuestion => ({...q,type:'single',options:[{id:'yes',text:'Yes'},{id:'no',text:'No'}],correctOptionId:'yes'}));
  const a = startAttempt(p,{mode:'practice',topicId:'percentages',levelId:'foundation'},context());
  const [first,second] = a.questionIds;
  assert.deepEqual(a.optionOrder[first],['no','yes']);
  assert.deepEqual(a.optionOrder[second],['no','yes']);
  transition(a,{type:'answer',questionId:first,value:'yes'},2000);
  transition(a,{type:'submit-answer'},2001);
  transition(a,{type:'next'},2002);
  transition(a,{type:'answer',questionId:second,value:'no'},2003);
  transition(a,{type:'submit-answer'},2004);
  const order = [...a.optionOrder[second]];
  assert.equal(transition(a,{type:'retry-answer'},2005).changed,true);
  assert.equal(a.status,'answering');
  assert.equal(a.questionIds[a.cursor],second);
  assert.deepEqual(a.optionOrder[second],order);
  assert.deepEqual(a.answers,{[first]:'yes'});
  assert.deepEqual(a.results,{[first]:{kind:'graded',correct:true}});
  assert.equal(transition(a,{type:'submit-answer'},2006).changed,false);
  transition(a,{type:'answer',questionId:second,value:'yes'},2007);
  transition(a,{type:'submit-answer'},2008);
  assert.equal(transition(a,{type:'next'},2009).summary?.correct,2);
  assert.equal(transition(a,{type:'retry-answer'},2010).changed,false);
});
test('exam keeps drafts and option order and only releases the review at completion', () => {
  const p = pack();
  const choice: SingleQuestion = {...numberQuestion(),type:'single',id:'choice',familyId:'choice',options:[{id:'yes',text:'Yes'},{id:'no',text:'No'}],correctOptionId:'yes',shuffleOptions:false};
  p.questions.push(choice);
  p.exams[0].sections[0].familyIds.push('choice');
  p.exams[0].sections[0].count = 3;
  const a = startAttempt(p,{mode:'exam',blueprintId:'maths-practice'},context());
  assert.deepEqual(a.optionOrder.choice,['yes','no']);
  const order = JSON.stringify(a.optionOrder);
  assert.equal(getReview(a),null);
  transition(a,{type:'answer',questionId:'choice',value:'yes'},2000);
  assert.equal(transition(a,{type:'retry-answer'},2001).changed,false);
  const wrong = a.questionIds.find(id => id !== 'choice')!;
  transition(a,{type:'answer',questionId:wrong,value:'invalid number'},2100);
  transition(a,{type:'goto',index:2},2200);
  transition(a,{type:'goto',index:0},2300);
  assert.deepEqual(a.results,{});
  assert.equal(a.answers.choice,'yes');
  assert.equal(JSON.stringify(a.optionOrder),order);
  const result = transition(a,{type:'submit-exam'},2400);
  assert.deepEqual([result.summary!.correct,result.summary!.incorrect,result.summary!.unanswered],[1,1,1]);
  assert.equal(getReview(a)!.items.filter(item => item.result === null).length,1);
  assert.equal(transition(a,{type:'submit-exam'},2500).summary,result.summary);
});
test('deadline is checked before accepting an answer and finalisation is idempotent', () => {
  const p = pack();
  const a = startAttempt(p,{mode:'exam',blueprintId:'maths-practice'},context());
  assert.equal(a.deadlineAt,61000);
  const outcome = transition(a,{type:'answer',questionId:a.questionIds[0],value:'8'},61001);
  assert.equal(a.status,'complete');
  assert.deepEqual(a.answers,{});
  assert.equal(outcome.summary!.unanswered,2);
  const repeat = transition(a,{type:'tick'},62000);
  assert.equal(repeat.changed,false);
  assert.equal(repeat.summary,outcome.summary);
  assert.equal(getReview(a)?.summary.unanswered,2);
});

test('an attempt keeps the original questions and marks after a bank update', () => {
  const p = pack();
  p.questions = [numberQuestion()];
  const request = {mode:'practice',topicId:'percentages',levelId:'foundation'} as const;
  const draft = startAttempt(p,request,context());
  const updated = {...p,revision:'updated',questions:[numberQuestion({prompt:'Double 6.',expected:12})]};
  assert.equal(draft.content?.questions[0].prompt,'Double 4.');
  assert.equal(startAttempt(updated,request,context()).content.questions[0].prompt,'Double 6.');
  transition(draft,{type:'answer',questionId:'double-a',value:'8'},1500);
  assert.equal(transition(draft,{type:'submit-answer'},1600).changed,true);
  assert.equal(transition(draft,{type:'next'},1700).summary?.correct,1);
  assert.equal(getReview(draft)?.items[0].question.solution.answer,'8');
});
