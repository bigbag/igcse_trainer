import type { CourseId } from './types.ts';

interface RevisionGroup {
  note: string;
  links: readonly [topicId: string, label: string][];
}

interface RevisionCourse {
  id: Exclude<CourseId,'ib-biology'>;
  title: string;
  syllabus: string;
  mock: RevisionGroup;
  final: RevisionGroup;
}

export const examRevision: readonly RevisionCourse[] = [
  {id:'mathematics',title:'Mathematics A · 4MA1',
    syllabus:'https://qualifications.pearson.com/content/dam/pdf/International%20GCSE/Mathematics%20A/2016/Specification%20and%20sample%20assessments/international-gcse-in-mathematics-spec-a.pdf',
    mock:{note:'Start with the five topics in the Year 11 revision booklet and October practice papers. The grade targets on those papers do not confirm your entry tier.',links:[
      ['probability','Probability'],['mensuration','Mensuration: arcs, sectors, surface area and volume'],
      ['proportion','Direct and inverse proportion'],['polygons','Angle properties: polygons'],
      ['circle-geometry','Angle properties: circles'],['revision-e-ratio-scale','Similar shapes and scale factors'],
    ]},
    final:{note:'Both papers can test the full syllabus for your tier. Use All course topics with Foundation or Higher selected to see the full list for your entry.',links:[
      ['number','Number: factors, multiples and powers'],['percentages','Percentages and growth'],['ratio','Ratio and scale'],
      ['bounds','Accuracy and bounds'],['algebra','Algebra and equations'],['sequences','Sequences'],['graphs','Coordinates and graphs'],
      ['geometry','Geometry and Pythagoras'],['mensuration','Area, surface area and volume'],['trigonometry','Trigonometry'],
      ['revision-l-transformations','Transformations'],['statistics','Statistics'],['probability','Probability'],
    ]}},
  {id:'biology',title:'Biology · 0610',syllabus:'https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf',
    mock:{note:'Start with the school revision materials for Units 1–6. Then use the final list for Units 7–18 and 21. The school plan schedules Units 19–20 and parts of Unit 1 after mocks, but this does not exclude them from the mock.',links:[
      ['classification','1. Characteristics and classification'],['cells','2. Organisation of the organism'],
      ['exchange','3. Movement into and out of cells'],['biological-molecules','4. Biological molecules'],
      ['enzymes','5. Enzymes'],['plants','6. Plant nutrition'],['practical-skills','Paper 6: experimental design and data'],
    ]},
    final:{note:'Revise all 21 units for your entry tier. Extended includes Core and Supplement. The school lists Paper 6 for both tiers; confirm your entry.',links:[
      ['classification','1. Characteristics and classification'],['cells','2. Organisation of the organism'],
      ['exchange','3. Movement into and out of cells'],['biological-molecules','4. Biological molecules'],
      ['enzymes','5. Enzymes'],['plants','6. Plant nutrition'],['digestion','7. Human nutrition'],
      ['plant-transport','8. Transport in plants'],['circulation','9. Transport in animals'],['immunity','10. Diseases and immunity'],
      ['gas-exchange','11. Gas exchange in humans'],['respiration','12. Respiration'],['kidneys','13. Excretion in humans'],
      ['coordination','14. Coordination and response'],['drugs','15. Drugs'],['reproduction','16. Reproduction'],
      ['inheritance','17. Inheritance'],['adaptation','18. Variation and selection'],
      ['food-webs','19. Organisms and their environment'],['ecology','20. Human influences on ecosystems'],
      ['biotechnology','21. Biotechnology concepts'],['practical-skills','Experimental skills'],['theory-practice','Written theory practice'],
    ]}},
  {id:'geography',title:'Geography · 4XGE1',
    syllabus:'https://qualifications.pearson.com/content/dam/pdf/International%20GCSE/Geography/2023/specification-and-sample-assessments/international-gcse-in-geography-modular-specification.pdf',
    mock:{note:'Use your own Bangkok urban fieldwork. Prepare a method, a measured result, a limitation, an improvement and a comparison with a secondary source.',links:[
      ['urban-fieldwork','Bangkok urban fieldwork'],['human-geographical-skills','Human geographical skills'],['unit-2-paper','Unit 2 written practice'],
    ]},
    final:{note:'Confirm the units and options you study. In Unit 2, answer two Human Geography topics, one fieldwork question and one global issue. In Unit 1, answer two Physical Geography topics and one fieldwork question. Use the fieldwork environment you studied.',links:[
      ['economic-activity-and-energy','Unit 2: Economic activity and energy'],['rural-environments','Unit 2: Rural environments'],
      ['urban-environments','Unit 2: Urban environments'],['urban-fieldwork','Unit 2: Urban fieldwork'],
      ['fragile-environments-and-climate-change','Global issue: Fragile environments and climate change'],
      ['globalisation-and-migration','Global issue: Globalisation and migration'],
      ['development-and-human-welfare','Global issue: Development and human welfare'],
      ['rivers','Unit 1: River environments'],['coasts','Unit 1: Coastal environments'],['hazards','Unit 1: Hazardous environments'],
      ['river-fieldwork','Unit 1: River fieldwork'],['physical-geographical-skills','Physical geographical skills'],
    ]}},
  {id:'computer-science',title:'Computer Science · 0478',syllabus:'https://www.cambridgeinternational.org/Images/697167-2026-2028-syllabus.pdf',
    mock:{note:'The school materials support cyber security revision. They do not define the rest of the mock.',links:[
      ['internet-and-its-uses','Internet use and cyber security'],['paper-1','Paper 1 written practice'],['paper-2','Paper 2 written practice'],
    ]},
    final:{note:'Paper 1 covers Computer Systems. Paper 2 covers Algorithms, Programming and Logic. Write and trace full answers as well as doing interactive practice.',links:[
      ['data-representation','Data representation'],['data-transmission','Data transmission'],['hardware','Hardware'],['software','Software'],
      ['internet-and-its-uses','The internet and its uses'],['automated-and-emerging-technologies','Automated and emerging technologies'],
      ['algorithm-design','Algorithm design and problem-solving'],['programming','Programming'],['databases','Databases'],['boolean-logic','Boolean logic'],
    ]}},
  {id:'english',title:'First Language English · 0500',syllabus:'https://www.cambridgeinternational.org/Images/718783-2027-2029-syllabus.pdf',
    mock:{note:'No school mock list is available. Start with the four Paper 1 questions.',links:[
      ['paper-1-comprehension','Question 1: Comprehension'],['paper-1-summary-and-attitude','Question 2: Summary and attitude'],
      ['paper-1-language-and-response','Questions 3 and 4: Language and extended response'],['paper-1-practice-a','Full Paper 1 written practice'],
    ]},
    final:{note:'Paper 1 assesses reading. The school handbook describes the coursework route. Confirm your entry before preparing for Paper 2 or the separate speaking and listening endorsement.',links:[
      ['paper-1-comprehension','Reading: Comprehension'],['paper-1-summary-and-attitude','Reading: Summary and attitude'],
      ['paper-1-language-and-response','Reading: Language and extended response'],['coursework-preparation','Component 3: Coursework portfolio'],
      ['directed-writing','Paper 2 option: Directed writing'],['writing','Paper 2 option: Composition'],['speaking-and-listening','Component 4: Speaking and listening'],
    ]}},
  {id:'spanish',title:'Spanish · 0530',syllabus:'https://www.cambridgeinternational.org/Images/664626-2025-2027-syllabus.pdf',
    mock:{note:'No school mock list is available. Start with longer texts and look for reasons, conditions and opinions.',links:[
      ['paper-2-factual-texts','Factual texts and short answers'],['paper-2-listings-and-articles','Matching and longer articles'],
    ]},
    final:{note:'Revise the five theme areas. Practise all four skills. Reading a script does not count as listening. Practise role plays aloud and write complete timed answers.',links:[
      ['everyday-activities','A. Everyday activities'],['personal-social-life','B. Personal and social life'],['world-around-us','C. The world around us'],
      ['education-and-work','D. The world of education and work'],['international-world','E. The international world'],
      ['grammar','Grammar in context'],['paper-1-listening','Paper 1: Listening'],['reading','Paper 2: Reading'],
      ['speaking','Paper 3: Speaking'],['writing','Paper 4: Writing'],
    ]}},
];
