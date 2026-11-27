import type { CourseId, CoursePack, Topic } from '../content/types.ts';

const sections: Record<CourseId, Record<string,string>> = {
  mathematics: {
    'Number': 'number integers decimals recurring-decimals standard-form bounds percentages ratio proportion rates finance revision-a-fractions revision-b-percentages revision-c-surds-powers revision-d-bounds-units revision-e-ratio-scale revision-n-factors-sequences revision-p-calculator revision-q-index-laws',
    'Algebra': 'algebra higher-algebra inequalities sequences functions graphs higher-graphs quadratics calculus revision-f-algebra revision-g-equations revision-h-quadratics revision-i-travel-graphs revision-j-quadratic-graphs revision-k-straight-lines revision-r-conversion-graphs revision-s-simultaneous-equations',
    'Geometry and measures': 'geometry polygons measurement constructions circle-geometry mensuration trigonometry higher-triangles bearings symmetry transformations vectors revision-l-transformations',
    'Statistics and probability': 'statistics data-presentation histograms cumulative-frequency probability sets revision-m-averages revision-o-venn',
    'Exam practice': 'revision-mixed paper-style-practice',
  },
  biology: {
    'Cells and life processes': 'classification cells biological-molecules exchange enzymes respiration',
    'Plants': 'plants plant-minerals plant-transport transpiration tropisms',
    'Human biology': 'human-biology digestion absorption circulation gas-exchange kidneys coordination temperature-control immunity drugs human-reproductive-anatomy human-reproduction-health',
    'Inheritance and variation': 'reproduction genetics inheritance adaptation',
    'Ecology and biotechnology': 'ecology food-webs populations water-ecosystems biotechnology',
    'Practical and exam skills': 'practical-skills theory-practice',
  },
  'ib-biology': {
    'Unity and diversity': 'a1-1-water a1-2-nucleic-acids a2-1-origins-of-cells a2-2-cell-structure a2-3-viruses a3-1-diversity-of-organisms a3-2-classification-and-cladistics a4-1-evolution-and-speciation a4-2-conservation-of-biodiversity',
    'Form and function': 'b1-1-carbohydrates-and-lipids b1-2-proteins b2-1-membranes-and-membrane-transport b2-2-organelles-and-compartmentalization b2-3-cell-specialization b3-1-gas-exchange b3-2-transport b3-3-muscle-and-motility b4-1-adaptation-to-environment b4-2-ecological-niches',
    'Interaction and interdependence': 'c1-1-enzymes-and-metabolism c1-2-cell-respiration c1-3-photosynthesis c2-1-chemical-signalling c2-2-neural-signalling c3-1-integration-of-body-systems c3-2-defence-against-disease c4-1-populations-and-communities c4-2-transfers-of-energy-and-matter',
    'Continuity and change': 'd1-1-dna-replication d1-2-protein-synthesis d1-3-mutation-and-gene-editing d2-1-cell-and-nuclear-division d2-2-gene-expression d2-3-water-potential d3-1-reproduction d3-2-inheritance d3-3-homeostasis d4-1-natural-selection d4-2-stability-and-change d4-3-climate-change',
    'Skills and exam practice': 'experimental-tools biological-mathematics scientific-investigation collaborative-sciences paper-1a-practice paper-1b-practice paper-2-practice',
  },
  spanish: {
    'Everyday activities': 'everyday-activities transport food health-routine',
    'Personal and social life': 'personal-social-life home friendships sport-leisure shopping',
    'The world around us': 'world-around-us environment weather technology',
    'The world of education and work': 'education-and-work education work career-plans',
    'The international world': 'international-world festivals-customs languages-exchange travel',
    'Language and paper skills': 'noun-phrases pronouns-and-questions comparison-and-quantity verb-foundations tense-and-voice mood-and-connections grammar paper-2-signs-and-pictures paper-2-factual-texts paper-2-listings-and-articles paper-1-listening listening-partner-scripts reading writing speaking',
  },
  english: {
    'Reading': 'close-reading inference summary writers-effects comparison evaluation paper-1-comprehension paper-1-summary-and-attitude paper-1-language-and-response paper-1-practice-a paper-1-practice-b',
    'Writing': 'audience accuracy structure writing directed-writing',
    'Coursework': 'coursework-preparation',
    'Speaking and listening': 'speaking-and-listening',
  },
  geography: {
    'Unit 1: Physical Geography': 'rivers coasts hazards river-fieldwork coastal-fieldwork hazardous-fieldwork physical-geographical-skills unit-1-paper',
    'Unit 2: Human Geography': 'economic-activity-and-energy rural-environments urban-environments energy-fieldwork rural-fieldwork urban-fieldwork fragile-environments-and-climate-change globalisation-and-migration development-and-human-welfare human-geographical-skills unit-2-paper',
  },
  'computer-science': {
    'Paper 1: Computer Systems': 'data-representation data-transmission hardware software internet-and-its-uses automated-and-emerging-technologies paper-1',
    'Paper 2: Algorithms, Programming and Logic': 'algorithm-design programming databases boolean-logic paper-2',
  },
};

export function topicSections(pack: CoursePack, levelId: string): {title: string; topics: Topic[]}[] {
  const topics = new Map(pack.topics.map(topic => [topic.id,topic]));
  return Object.entries(sections[pack.course.id]).flatMap(([title,ids]) => {
    const eligible: Topic[] = [];
    for (const id of ids.split(' ')) {
      const topic = topics.get(id);
      if (!topic) throw new Error(`Unknown catalogue topic: ${pack.course.id}/${id}`);
      if (topic.levelIds.includes(levelId)) eligible.push(topic);
    }
    return eligible.length ? [{title,topics:eligible}] : [];
  });
}
