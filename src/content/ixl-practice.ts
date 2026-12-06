interface IxlGroup {
  lesson: string;
  title: string;
  higher?: true;
  note?: string;
  skills: readonly (readonly [label: string, path: string])[];
}

interface IxlCourse {
  id: 'biology' | 'mathematics';
  title: string;
  priorities: readonly IxlGroup[];
  more: readonly IxlGroup[];
}

export const ixlPractice: readonly IxlCourse[] = [
  {id:'biology',title:'Biology · Cambridge IGCSE 0610',
    priorities:[
      {lesson:'classification',title:'Characteristics and classification',note:'Partial match. Use the trainer for dichotomous keys and binomial names. Cladograms are extension practice.',skills:[
        ['Characteristics of living things','science/biology/characteristics-of-living-things-are-bacteria-and-viruses-alive'],
        ['Classify and describe eukaryotic organisms','science/biology/classify-and-describe-eukaryotic-organisms'],
        ['Interpret cladograms','science/biology/interpret-cladograms'],
      ]},
      {lesson:'cells',title:'Organisation of the organism',note:'Practise specialised cells and magnification calculations in the trainer.',skills:[
        ['Cells and cell theory','science/biology/cells-and-cell-theory'],
        ['Plant cell parts: functions','science/biology/identify-functions-of-plant-cell-parts'],
        ['Animal cell parts: functions','science/biology/identify-functions-of-animal-cell-parts'],
        ['Plant cell diagrams','science/biology/plant-cell-diagrams-label-parts'],
        ['Animal cell diagrams','science/biology/animal-cell-diagrams-label-parts'],
        ['Compare cell types','science/biology/compare-cell-types-by-their-structures'],
        ['Parts of a light microscope','science/biology/identify-parts-of-a-light-microscope'],
      ]},
      {lesson:'exchange',title:'Movement into and out of cells',note:'For Extended, use the 0610 definitions of water potential and plasmolysis.',skills:[
        ['Cell membrane','science/biology/structure-and-function-of-the-cell-membrane'],
        ['Passive transport','science/biology/types-of-passive-transport'],
        ['Osmosis','science/biology/osmosis'],
        ['Tonicity in plant and animal cells','science/biology/how-does-tonicity-affect-plant-and-animal-cells'],
        ['Active transport','science/biology/active-transport'],
      ]},
      {lesson:'biological-molecules',title:'Biological molecules',note:'Use the trainer for food tests. DNA structure is Extended content.',skills:[
        ['Carbohydrates','science/biology/structure-and-function-carbohydrates'],
        ['Lipids','science/biology/structure-and-function-lipids'],
        ['Proteins','science/biology/structure-and-function-proteins'],
        ['Identify biomolecules','science/biology/identify-the-structures-and-functions-of-biomolecules'],
        ['Compare biomolecules','science/biology/compare-the-structures-and-functions-of-biomolecules'],
        ['Nucleic acids','science/biology/structure-and-function-nucleic-acids'],
      ]},
      {lesson:'enzymes',title:'Enzymes',note:'Use the trainer for the effects of temperature and pH and for rate graphs.',skills:[
        ['Enzymes and chemical reactions','science/biology/enzymes-and-chemical-reactions'],
      ]},
      {lesson:'plants',title:'Plant nutrition',note:'Partial match. Use the trainer for leaf structure and limiting factors.',skills:[
        ['The chemistry of photosynthesis','science/biology/the-chemistry-of-photosynthesis'],
      ]},
      {lesson:'practical-skills',title:'Paper 6 · Experimental design',note:'Partial match. Use the trainer for graphs, measurements, conclusions and evaluating methods.',skills:[
        ['Scientific inquiry','science/biology/the-process-of-scientific-inquiry'],
        ['Control and experimental groups','science/biology/identify-control-and-experimental-groups'],
        ['Independent and dependent variables','science/biology/identify-independent-and-dependent-variables'],
        ['Identify the experimental question','science/biology/identify-the-experimental-question'],
        ['Investigable questions','science/biology/identify-questions-that-can-be-investigated-with-a-set-of-materials'],
      ]},
    ],
    more:[
      {lesson:'transpiration',title:'Transport in plants',note:'Partial match. Cohesion helps explain transpiration pull in Extended.',skills:[
        ['Cohesion and adhesion','science/biology/properties-of-water-cohesion-and-adhesion'],
      ]},
      {lesson:'circulation',title:'Transport in animals',note:'Partial match. Revise blood components and blood vessels in the trainer.',skills:[
        ['The heart and the circulatory system','science/biology/organization-in-the-human-body-the-heart-and-the-circulatory-system'],
      ]},
      {lesson:'respiration',title:'Respiration',note:'Use the overview. Detailed steps in cellular respiration are not required.',skills:[
        ['The chemistry of cellular respiration','science/biology/the-chemistry-of-cellular-respiration'],
        ['Aerobic and anaerobic respiration','science/biology/aerobic-cellular-respiration-anaerobic-cellular-respiration-and-fermentation'],
      ]},
      {lesson:'human-biology',title:'Homeostasis and feedback',note:'Partial match. Negative feedback is Extended content. IXL does not replace revision of nerves, reflexes and hormones.',skills:[
        ['Homeostasis and feedback loops','science/biology/homeostasis-and-feedback-loops'],
      ]},
      {lesson:'reproduction',title:'Reproduction',note:'Partial match. Use the trainer for pollination, germination and asexual reproduction.',skills:[
        ['Sexual reproduction and genetic variation I','science/biology/sexual-reproduction-and-genetic-variation-part'],
        ['Part II','science/biology/sexual-reproduction-and-genetic-variation-part-ii'],
      ]},
      {lesson:'genetics',title:'Inheritance',note:'Phases of mitosis and meiosis are not required.',skills:[
        ['Genotype and phenotype','science/biology/genetics-vocabulary-genotype-and-phenotype'],
        ['Dominant and recessive','science/biology/genetics-vocabulary-dominant-and-recessive'],
        ['Mendel’s laws','science/biology/mendels-laws-of-heredity'],
        ['Mendelian Punnett squares','science/biology/punnett-squares-mendelian-inheritance'],
        ['Introduction to cell division','science/biology/introduction-to-cell-division'],
      ]},
      {lesson:'inheritance',title:'Inheritance · Extended',note:'Codominance, ABO inheritance and sex linkage match 0610. Incomplete dominance is not required.',skills:[
        ['Codominance','science/biology/punnett-squares-incomplete-dominance-and-codominance'],
        ['Multiple alleles','science/biology/punnett-squares-multiple-alleles'],
        ['Sex-linked genes','science/biology/sex-linked-genes'],
      ]},
      {lesson:'adaptation',title:'Variation and selection',note:'Partial match. Use the trainer for selective breeding and continuous and discontinuous variation.',skills:[
        ['Construct explanations of natural selection','science/biology/construct-explanations-of-natural-selection'],
        ['Darwin’s theory: source analysis','science/biology/source-analysis-darwin-s-theory-of-evolution-by-natural-selection'],
        ['Gene mutations','science/biology/gene-mutations'],
      ]},
      {lesson:'food-webs',title:'Food webs and nutrient cycles',note:'The nitrogen cycle and energy pyramids are Extended content.',skills:[
        ['Serengeti food web','science/biology/interpret-a-serengeti-food-web'],
        ['Antarctic food web','science/biology/interpret-an-antarctic-food-web'],
        ['Trophic levels and energy pyramids','science/biology/trophic-levels-and-energy-pyramids'],
        ['Carbon cycle: biosphere','science/biology/the-carbon-cycle-biosphere-processes-and-interactions'],
        ['Carbon cycle: geosphere','science/biology/the-carbon-cycle-geosphere-processes-and-interactions'],
        ['Nitrogen cycle — Extended','science/biology/the-nitrogen-cycle'],
      ]},
      {lesson:'populations',title:'Population growth',skills:[
        ['Patterns of population growth','science/biology/patterns-of-population-growth'],
        ['Carrying capacity','science/biology/factors-affecting-carrying-capacity'],
        ['Yellowstone bison population dynamics','science/biology/factors-affecting-yellowstone-bison-population-dynamics'],
      ]},
      {lesson:'ecology',title:'Human influences on ecosystems',note:'Partial match. Use the trainer for habitat loss and conservation.',skills:[
        ['Kelp forest biodiversity','science/biology/kelp-forests-factors-affecting-biodiversity'],
      ]},
      {lesson:'water-ecosystems',title:'Aquatic pollution and eutrophication',note:'The full mechanism of eutrophication is Extended content.',skills:[
        ['Lake biodiversity and eutrophication','science/biology/lake-biodiversity-and-eutrophication-explore-a-problem'],
        ['Lake eutrophication: evaluate solutions','science/biology/lake-eutrophication-evaluate-solutions'],
      ]},
    ],
  },
  {id:'mathematics',title:'Mathematics A · Pearson Edexcel 4MA1',
    priorities:[
      {lesson:'probability',title:'Probability',note:'Use the trainer for expected frequency. For Venn diagrams, open Revision O in All course topics.',skills:[
        ['Simple events','math/grade-8/probability-of-simple-events'],
        ['Experimental probability','math/grade-8/experimental-probability'],
        ['Sample spaces','math/grade-8/sample-spaces-for-compound-events'],
      ]},
      {lesson:'probability',title:'Combined and conditional probability',higher:true,note:'Use the trainer to practise tree diagrams and questions without replacement.',skills:[
        ['Independent and dependent events','math/algebra-2/probability-of-independent-and-dependent-events'],
        ['Conditional probability from two-way tables','math/algebra-2/find-conditional-probabilities-using-two-way-frequency-tables'],
      ]},
      {lesson:'mensuration',title:'Area, surface area and volume',skills:[
        ['Area of compound figures','math/geometry/area-of-compound-figures'],
        ['Surface area of prisms and cylinders','math/geometry/surface-area-of-prisms-and-cylinders'],
        ['Volume of prisms and cylinders','math/geometry/volume-of-prisms-and-cylinders'],
      ]},
      {lesson:'mensuration',title:'Sectors, spheres and cones',higher:true,note:'Use degrees for sectors. The trainer also covers sector perimeters and compound solids.',skills:[
        ['Arc length','math/geometry/arc-length'],
        ['Area of sectors','math/geometry/area-of-sectors'],
        ['Volume of spheres','math/geometry/volume-of-spheres'],
        ['Volume of pyramids and cones','math/geometry/volume-of-pyramids-and-cones'],
        ['Volume of compound solids','math/geometry/volume-of-compound-figures'],
      ]},
      {lesson:'proportion',title:'Direct proportion',skills:[
        ['Proportional relationships','math/grade-8/write-and-solve-equations-for-proportional-relationships'],
        ['Direct variation','math/algebra-1/write-and-solve-direct-variation-equations'],
      ]},
      {lesson:'proportion',title:'Direct and inverse proportion',higher:true,note:'Use the trainer for powers and roots in proportion problems.',skills:[
        ['Inverse variation','math/algebra-1/write-and-solve-inverse-variation-equations'],
        ['Direct or inverse?','math/algebra-1/identify-direct-variation-and-inverse-variation'],
      ]},
      {lesson:'polygons',title:'Polygon angles',skills:[
        ['Interior and exterior angles of polygons','math/geometry/interior-and-exterior-angles-of-polygons-mixed-practice'],
      ]},
      {lesson:'circle-geometry',title:'Circle angles and theorems',higher:true,note:'Use the trainer for the alternate segment theorem and other 4MA1 circle theorems.',skills:[
        ['Central angles and arcs','math/geometry/central-angles-and-arc-measures'],
        ['Inscribed angles','math/geometry/inscribed-angles'],
        ['Angles in inscribed right triangles','math/geometry/angles-in-inscribed-right-triangles'],
        ['Cyclic quadrilaterals','math/geometry/angles-in-inscribed-quadrilaterals'],
        ['Tangent lines','math/geometry/tangent-lines'],
      ]},
      {lesson:'circle-geometry',title:'Inscribed and circumscribed circles',note:'Extension practice. Some constructions are outside 4MA1.',skills:[
        ['Inscribed and circumscribed circles','math/geometry/checkpoint-inscribed-and-circumscribed-circles'],
      ]},
      {lesson:'revision-e-ratio-scale',title:'Similar shapes',skills:[
        ['Side lengths and angles in similar figures','math/geometry/side-lengths-and-angle-measures-in-similar-figures'],
        ['Similar triangles and indirect measurement','math/geometry/similar-triangles-and-indirect-measurement'],
      ]},
      {lesson:'revision-e-ratio-scale',title:'Area and volume scale factors',higher:true,skills:[
        ['Areas of similar figures','math/geometry/areas-of-similar-figures'],
        ['Surface area and volume of similar solids','math/geometry/surface-area-and-volume-of-similar-solids'],
      ]},
    ],
    more:[
      {lesson:'integers',title:'Integer operations',skills:[
        ['Integer operations','math/algebra-1/add-subtract-multiply-and-divide-integers'],
      ]},
      {lesson:'revision-a-fractions',title:'Fractions and decimals',skills:[
        ['Fractions and decimals','math/algebra-1/convert-between-decimals-and-fractions'],
        ['Adding and subtracting rational numbers','math/algebra-1/add-and-subtract-rational-numbers'],
        ['Multiplying and dividing rational numbers','math/algebra-1/multiply-and-divide-rational-numbers'],
      ]},
      {lesson:'revision-c-surds-powers',title:'Squares, cubes and roots',skills:[
        ['Square and cube roots','math/grade-8/checkpoint-square-and-cube-roots'],
      ]},
      {lesson:'revision-q-index-laws',title:'Index laws',skills:[
        ['Exponent rules','math/algebra-1/power-rule-for-exponents'],
      ]},
      {lesson:'standard-form',title:'Standard form',note:'IXL calls this scientific notation.',skills:[
        ['Scientific notation','math/grade-8/checkpoint-scientific-notation'],
      ]},
      {lesson:'percentages',title:'Percentages and compound interest',skills:[
        ['Percent change','math/grade-8/percent-of-change-word-problems'],
        ['Reverse percentages','math/grade-8/percent-of-change-find-the-original-amount-word-problems'],
        ['Compound interest','math/algebra-1/compound-interest-word-problems'],
      ]},
      {lesson:'algebra',title:'Expand and simplify expressions',skills:[
        ['Expand and collect like terms','math/algebra-1/simplify-variable-expressions-involving-like-terms-and-the-distributive-property'],
      ]},
      {lesson:'revision-s-simultaneous-equations',title:'Linear simultaneous equations',skills:[
        ['Linear simultaneous equations: substitution','math/algebra-1/solve-a-system-of-equations-using-substitution'],
        ['Elimination','math/algebra-1/solve-a-system-of-equations-using-elimination'],
      ]},
      {lesson:'quadratics',title:'Factor a quadratic',skills:[
        ['Factor quadratics with leading coefficient 1','math/algebra-1/factor-quadratics-with-leading-coefficient-1'],
      ]},
      {lesson:'higher-algebra',title:'Factor a quadratic with a leading coefficient other than 1',higher:true,skills:[
        ['Factor quadratics with other leading coefficients','math/algebra-1/factor-quadratics-with-other-leading-coefficients'],
      ]},
      {lesson:'quadratics',title:'Linear and quadratic simultaneous equations',higher:true,skills:[
        ['Linear and quadratic simultaneous equations','math/algebra-1/solve-a-system-of-linear-and-quadratic-equations'],
      ]},
      {lesson:'inequalities',title:'Quadratic inequalities',higher:true,skills:[
        ['Quadratic inequalities','math/algebra-2/solve-quadratic-inequalities'],
      ]},
      {lesson:'sequences',title:'Sequences',skills:[
        ['Arithmetic sequences','math/grade-8/arithmetic-sequences'],
        ['Write an expression for a sequence','math/grade-8/write-variable-expressions-for-arithmetic-sequences'],
      ]},
      {lesson:'graphs',title:'Straight-line gradients',skills:[
        ['Find the gradient from two points','math/algebra-1/find-the-slope-from-two-points'],
      ]},
      {lesson:'functions',title:'Function notation, composition and inverses',higher:true,skills:[
        ['Evaluate a function','math/algebra-2/evaluate-functions'],
        ['Composition of functions','math/precalculus/composition-of-functions'],
        ['Inverse functions','math/precalculus/find-inverse-functions-and-relations'],
      ]},
      {lesson:'statistics',title:'Averages and spread',skills:[
        ['Mean, median, mode and range','math/grade-8/interpret-charts-and-graphs-to-find-mean-median-mode-and-range'],
      ]},
      {lesson:'data-presentation',title:'Scatter plots · Extension',note:'Scatter plots are not listed in 4MA1. The related lesson covers other data displays.',skills:[
        ['Interpret scatter plots','math/grade-8/interpret-scatter-plots'],
        ['Trends and predictions','math/grade-8/predictions-and-trends-in-scatter-plots'],
      ]},
      {lesson:'histograms',title:'Histograms',higher:true,note:'Use the trainer for frequency density and unequal class widths.',skills:[
        ['Read histograms','math/algebra-1/interpret-histograms'],
      ]},
      {lesson:'geometry',title:'Pythagoras',skills:[
        ['Find a missing side','math/grade-8/pythagorean-theorem-find-the-missing-leg-or-hypotenuse-length'],
        ['Word problems','math/grade-8/pythagorean-theorem-word-problems'],
        ['Converse','math/geometry/converse-of-the-pythagorean-theorem'],
      ]},
      {lesson:'trigonometry',title:'Right-triangle trigonometry',skills:[
        ['sin, cos and tan','math/geometry/trigonometric-ratio-sin-cos-and-tan'],
        ['Find a side','math/geometry/trigonometric-ratios-find-a-side-length'],
        ['Find an angle','math/geometry/trigonometric-ratios-find-an-angle-measure'],
        ['Word problems','math/geometry/trigonometric-ratios-word-problems'],
      ]},
      {lesson:'higher-triangles',title:'Sine rule and cosine rule',higher:true,note:'Use the trainer for 3D trigonometry and the angle between a line and a plane.',skills:[
        ['Law of Sines','math/precalculus/law-of-sines'],
        ['Law of Cosines','math/precalculus/law-of-cosines'],
        ['Triangle area using sine','math/geometry/area-of-a-triangle-law-of-sines'],
      ]},
      {lesson:'transformations',title:'Reflections and translations',skills:[
        ['Translations','math/geometry/translations-graph-the-image'],
        ['Reflections','math/geometry/reflections-graph-the-image'],
      ]},
      {lesson:'revision-l-transformations',title:'Rotations and enlargements',note:'IXL calls enlargements dilations.',skills:[
        ['Rotations','math/geometry/rotations-graph-the-image'],
        ['Enlargements (dilations)','math/geometry/dilations-find-the-scale-factor-and-center-of-the-dilation'],
      ]},
      {lesson:'vectors',title:'Vectors',higher:true,skills:[
        ['Magnitude','math/precalculus/find-the-magnitude-of-a-vector'],
        ['Add','math/precalculus/add-vectors'],
        ['Subtract','math/precalculus/subtract-vectors'],
        ['Multiply by a scalar','math/precalculus/multiply-a-vector-by-a-scalar'],
      ]},
      {lesson:'calculus',title:'Differentiation',higher:true,note:'Use integer powers only. Limits, integration and the chain rule are outside 4MA1.',skills:[
        ['Power rule I','math/calculus/power-rule'],
        ['Power rule II','math/calculus/power-rule-ii'],
        ['Derivatives of polynomials','math/calculus/find-derivatives-of-polynomials'],
        ['Velocity as a rate of change','math/calculus/velocity-as-a-rate-of-change'],
      ]},
    ],
  },
];
