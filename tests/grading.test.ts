import test from 'node:test';
import assert from 'node:assert/strict';
import { numberQuestion } from './fixtures/course.ts';
import { grade } from '../src/grading.ts';
import type { TextQuestion, MultiQuestion, SingleQuestion } from '../src/content/types.ts';

test('equivalent numeric forms preserve the answer value', () => {
  const q = numberQuestion({expected:0.5});
  for (const value of ['0.5','0,5','1/2','  +0.50  ']) assert.deepEqual(grade(q,value),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,'2'),{kind:'graded',correct:false});
});
test('invalid numeric forms do not consume a practice answer', () => {
  const q = numberQuestion();
  for (const value of ['1/0','Infinity','1.2.3','',' ','1e999','0x8','8kg']) assert.equal(grade(q,value).kind,'invalid');
  assert.equal(grade(numberQuestion({allowFraction:false}),'16/2').kind,'invalid');
});
test('overflow and underflow cannot turn a nonzero numeric answer into zero', () => {
  const q = numberQuestion({prompt:'Calculate 1 − 1.',expected:0,solution:{answer:'0',steps:['Subtract 1 from 1.']}});
  for (const value of [`1/${'9'.repeat(400)}`,`0.${'0'.repeat(400)}1`]) assert.equal(grade(q,value).kind,'invalid');
  for (const value of ['0/2','-0.0000']) assert.deepEqual(grade(q,value),{kind:'graded',correct:true});
});
test('explicit rounding target and tolerance boundaries are respected', () => {
  const q = numberQuestion({expected:0.33,tolerance:0});
  assert.deepEqual(grade(q,'0.330'),{kind:'graded',correct:true});
  assert.deepEqual(grade(q,'1/3'),{kind:'graded',correct:false});
  assert.deepEqual(grade(numberQuestion({expected:1,tolerance:0.1}),'1.1'),{kind:'graded',correct:true});
  assert.deepEqual(grade(numberQuestion({expected:1,tolerance:0.1}),'1.101'),{kind:'graded',correct:false});
});
test('case and accents retain subject meaning', () => {
  const allele: TextQuestion = {...numberQuestion(),type:'text',accepted:['Aa'],caseSensitive:true};
  assert.deepEqual(grade(allele,' Aa '),{kind:'graded',correct:true});
  assert.deepEqual(grade(allele,'aa'),{kind:'graded',correct:false});
  const spanish: TextQuestion = {...numberQuestion(),type:'text',accepted:['vivía'],caseSensitive:false};
  assert.deepEqual(grade(spanish,'  VIVI\u0301A '),{kind:'graded',correct:true});
  assert.deepEqual(grade(spanish,'vivia'),{kind:'graded',correct:false});
  const phrase: TextQuestion = {...spanish,accepted:['active transport']};
  assert.deepEqual(grade(phrase,'active   transport'),{kind:'graded',correct:true});
  assert.deepEqual(grade(phrase,'not active transport'),{kind:'graded',correct:false});
});
test('only the exact option set earns credit', () => {
  const q: MultiQuestion = {...numberQuestion(),type:'multi',options:[{id:'a',text:'A'},{id:'b',text:'B'},{id:'c',text:'C'}],correctOptionIds:['a','c']};
  assert.deepEqual(grade(q,['c','a']),{kind:'graded',correct:true});
  for (const values of [['a'],['a','b','c'],['a','a','c']]) assert.notDeepEqual(grade(q,values),{kind:'graded',correct:true});
  assert.equal(grade(q,[]).kind,'invalid');
  const single: SingleQuestion = {...q,type:'single',correctOptionId:'b'};
  assert.deepEqual(grade(single,'b'),{kind:'graded',correct:true});
  assert.deepEqual(grade(single,'a'),{kind:'graded',correct:false});
  assert.equal(grade(single,['b']).kind,'invalid');
});
