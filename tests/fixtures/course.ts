import type { CourseSource, CoursePack, NumberQuestion } from '../../src/content/types.ts';

export function numberQuestion(overrides: Partial<NumberQuestion> = {}): NumberQuestion {
  return {id:'double-a',familyId:'double',topicId:'percentages',objectiveIds:['percentages'],levelIds:['foundation','higher'],prompt:'Double 4.',type:'number',expected:8,tolerance:0,allowFraction:true,formatHint:'Enter a number.',sourceId:'original',solution:{answer:'8',steps:['Multiply 4 by 2.','4 × 2 = 8.']},...overrides};
}
export function source(): CourseSource {
  return {
    course:{id:'mathematics',title:'Mathematics',board:'Pearson Edexcel',syllabusCode:'4MA1',examYear:2027,syllabusUrl:'https://example.com/syllabus',levels:[{id:'foundation',title:'Foundation'},{id:'higher',title:'Higher'}],defaultLevelId:'foundation'},
    objectives:[{id:'percentages',title:'Percentages',levelIds:['foundation','higher'],assessment:'direct',sourceReference:'Specification section 1.6'},{id:'uncovered',title:'Another objective',levelIds:['foundation','higher'],assessment:'direct',sourceReference:'Specification section 1.7'}],
    topics:[{id:'percentages',title:'Percentages',objectiveIds:['percentages'],levelIds:['foundation','higher'],lessonSource:'lessons/percentages.md',assessment:'direct'}],
    questions:[numberQuestion(),numberQuestion({id:'double-b',prompt:'Double 5.',expected:10,solution:{answer:'10',steps:['Multiply 5 by 2.','5 × 2 = 10.']}}),numberQuestion({id:'half-a',familyId:'half',prompt:'Half of 8.',expected:4,solution:{answer:'4',steps:['Divide 8 by 2.','8 ÷ 2 = 4.']}}),numberQuestion({id:'half-b',familyId:'half',prompt:'Half of 10.',expected:5,solution:{answer:'5',steps:['Divide 10 by 2.','10 ÷ 2 = 5.']}})],
    exams:[{id:'maths-practice',title:'Mathematics practice mock',levelId:'foundation',durationMinutes:1,sections:[{title:'Numbers',familyIds:['double','half'],count:2}]}],
    audit:[{sourceId:'original',sourceReference:'Original authored fixture',decision:'rewritten',reason:'Independent fixture',objectiveIds:['percentages'],rights:'original'}],
  };
}
export function pack(): CoursePack {
  const {audit,...s} = source();
  return {...s,revision:'fixture-v1',lessons:[{topicId:'percentages',title:'Percentages',html:'<p>Divide by the remaining proportion.</p>'}],coverage:s.course.levels.flatMap(({id:levelId}) => [
    {objectiveId:'percentages',levelId,materialTopicId:'percentages',practiceTopicId:'percentages',selfCheckTopicId:null,status:'supported'},
    {objectiveId:'uncovered',levelId,materialTopicId:null,practiceTopicId:null,selfCheckTopicId:null,status:'missing'},
  ])};
}
