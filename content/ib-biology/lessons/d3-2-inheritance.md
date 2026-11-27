# Inheritance

A diploid model usually has two copies of each autosomal gene, one set from each parent. Alleles are alternative forms of a gene. Gametes are haploid and their fusion usually gives a diploid zygote. A genotype such as PP or pp is homozygous; Pp is heterozygous. Phenotype is an observable result of genotype and environment. ABO blood-group phenotype is strongly determined by genotype; a scar can result from a physical injury; height is shaped by many genes and nutrition. Phenotypic plasticity occurs when the same genotype can develop different traits in different environments, sometimes reversibly, through changes in expression.

## Predict one-locus crosses

P denotes the parental generation, F1 their offspring and F2 offspring of F1 crosses or selfing. In peas a flower can supply both gamete types. Pollen carries male gametes and ovules lie in an ovary. Controlled pollination makes it possible to track parental contribution in varieties and breeding crosses. If true-breeding PP and pp parents are crossed, the F1 are Pp. For Pp × Pp, each parent supplies P or p with equal probability in the simple model.

| Gametes | P | p |
|---|---|---|
| P | PP | Pp |
| p | Pp | pp |

Genotype ratio is 1 PP : 2 Pp : 1 pp. If one copy of P gives the full dominant phenotype, the expected phenotype ratio is 3:1. Dominance does not describe allele frequency or which allele is “stronger” in every context. PKU illustrates an autosomal recessive condition involving reduced function in the conversion of phenylalanine to tyrosine. Clinical effects also depend on management; a genotype example is not personal medical advice.

A population can have many alleles, including variants at a single nucleotide, while a diploid individual ordinarily has two copies at an autosomal locus. At ABO use Iᴬ, Iᴮ and i. IᴬIᴮ gives AB through codominance; both markers appear. Iᴬi gives A and ii gives O in the simplified model. By contrast, in the four o’clock flower (Mirabilis jalapa), a heterozygote can have an intermediate pink colour instead of expressing separate red and white phenotypes. This is incomplete dominance.

## Sex-linked inheritance, pedigrees and continuous variation

In the usual XX/XY human model, an egg contributes X and a sperm contributes X or Y. X carries many more genes than Y. Some haemophilia variants are X-linked recessive. Use Xᴴ and Xʰ; a person with XʰY has no second X allele at that locus. For XᴴXʰ × XᴴY, half of sons are expected to inherit Xʰ in the simple model, not half of all births of every sex. Sex development and chromosomes can vary; use this as a model, not a rule for every individual.

![A model recessive pedigree alongside a boxplot of example height measurements.](assets/inheritance-pedigree-and-height.svg)

Two unaffected parents with an affected child can support a recessive model. In that model, both parents are inferred to carry the variant. Moving from observed cases to a model is induction; applying the model to predict a genotype is deduction. A pedigree alone rarely proves one model. Close relatives are more likely to share inherited recessive variants. This increases the probability that offspring receive two copies of some variants; it does not imply certainty of any condition.

Skin pigmentation varies continuously, influenced by multiple genes and factors such as UV exposure. ABO groups are discrete. For measured continuous heights, the mean is the total divided by count, the median is the middle in order, and a mode is a most frequent value, if present. For model heights 150, 151, 154, 158, 160, 162, 165, 169, 190 cm, median = 160 and mean ≈ 162.11. Using the median of each half, excluding the overall median, Q1 = 152.5, Q3 = 167 and IQR = 14.5 cm. The upper fence is 188.75. Plot 190 as an outlier, not as the end of the whisker. Whiskers reach 150 and 169; 190 is still the observed maximum.

## Higher level: two loci and a statistical test

Independent orientation of unlinked chromosome pairs gives AB, Ab, aB and ab gametes in equal expected proportions from AaBb. A self cross AaBb × AaBb can be worked as a 4 × 4 grid, or as independent probabilities: 3/4 × 3/4 = 9/16 for both dominant phenotypes, 3/4 × 1/4 = 3/16 for each one-dominant phenotype, and 1/4 × 1/4 = 1/16 for both recessive. An AaBb × aabb testcross gives 1:1:1:1 if the loci assort independently. Genes far apart on the same chromosome can appear unlinked when recombination approaches 50%.

| Example human gene | Cytogenetic location | Product |
|---|---|---|
| HBA1 | 16p13.3 | Alpha haemoglobin subunit |
| HBA2 | 16p13.3 | Alpha haemoglobin subunit |
| HBB | 11p15.4 | Beta haemoglobin subunit |

The [NCBI HBA1](https://www.ncbi.nlm.nih.gov/gene/3039), [HBA2](https://www.ncbi.nlm.nih.gov/gene/3040) and [HBB](https://www.ncbi.nlm.nih.gov/gene/3043) records give the real example. HBA1 and HBA2 are close on the same chromosome; HBB and HBA1 are on different chromosomes. This local table supplies the relevant observations without needing a database connection.

For a linked AB/ab heterozygote, represent one homologue as a vertical line with A and B and the other with a and b. Crossing over between loci can give Ab or aB. In a testcross to ab/ab, classify the offspring by the gamete inferred from the heterozygous parent. With 40 AB, 40 ab, 10 Ab and 10 aB (model counts), recombinant fraction is 20/100 = 20%. The excess of parental types fits linkage. Do not call every rare class a recombinant unless the parental phase is known.

For a simple F2 sample of 80, a 9:3:3:1 null model predicts 45, 15, 15 and 5. For observations 47, 17, 15 and 1, Pearson chi-squared is about 3.56. With three degrees of freedom the 5% critical value is 7.815; do not reject this null at that level. The alternative is that the proportions differ. Failure to reject is not proof that the assumptions are true. Small expected counts or related observations can limit the test.
