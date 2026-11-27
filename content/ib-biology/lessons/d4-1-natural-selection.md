# Natural selection

Natural selection gives a mechanism for evolutionary change. Darwin helped shift scientific explanation from ideas such as deliberate use or disuse of body parts inherited by offspring to a model in which inherited differences affect reproductive success. A paradigm shift is a fundamental change in explanatory framework. Modern evolutionary biology combines selection with genetics and also recognises other processes, such as drift and gene flow.

Mutation supplies new alleles. Sexual reproduction can rearrange alleles through crossing over, assortment and gamete fusion. Individuals often produce more offspring than can all survive or reproduce successfully. Food, nest sites and other resources are limited. Competition within a species can affect which variants leave more offspring. Abiotic factors such as heat or freezes can also change survival independent of population density. Fitness is relative reproductive success in the specified environment, not strength alone. If part of the difference is heritable, an associated allele can become more common. An acquired scar or training effect does not change the genes that offspring inherit simply because it is useful.

Mate choice and competition for mates can also produce selection. A conspicuous bird-of-paradise display can raise mating success even if the feature has other costs. In [Endler’s guppy study](https://doi.org/10.1111/j.1558-5646.1980.tb04790.x), male colour patterns responded to predator treatments and background. The reported tendencies included fewer conspicuous spots under stronger predation and more conspicuous patterns without that pressure. Colour also relates to mating success. Matching pattern scale to the background can improve crypsis. Do not assume a single trait has the same fitness advantage under all conditions.

| Direction of mean spot-number change after treatment comparison | Qualitative interpretation of Endler’s pool results |
|---|---|
| Strong predation: reduction following predator introduction | Conspicuous patterns can be more costly under strong visual predation. |
| Weak or no large visual predator: spot number higher than under strong predation at later observations | Reduced predator cost can allow mating-related benefits to affect the pattern. |

These summaries describe observed directions rather than new measurements or a reproduction of a published figure. A separate illustrative dataset in the model task is simulated. Compare treatments after a shared starting period and distinguish background and mating effects.

## Higher level: genes and population models

The gene pool is all gene copies and alleles in a population. Allele frequency is copies of the allele divided by all sampled copies at the locus. Here are two samples from the same human variant record, [Ensembl rs4988235](https://www.ensembl.org/Homo_sapiens/Variation/Population?v=rs4988235), with Phase 3 1000 Genomes counts. A and G are the alleles as shown in that record. Orientation can differ in other sources.

| Database sample | A copies | G copies | A frequency |
|---|---:|---:|---:|
| CEU, Utah residents with northern and western European ancestry | 146 | 52 | 73.74% |
| CHB, Han Chinese in Beijing | 0 | 206 | 0.00% in this sample |

Different histories, separation, migration, drift and selection can contribute to different sampled frequencies. Sample frequencies do not determine any person’s genotype, do not describe all people in a region and do not prove which process caused the difference. Genetic isolation is relative, and a zero in a finite sample does not establish total absence.

![Three model plots place favoured phenotypes toward one side, in the middle, or toward both ends.](assets/selection-distribution-models.svg)

Directional selection favours one end and can move the mean. Stabilising selection favours intermediate phenotypes and can reduce variation. Disruptive selection favours more than one extreme over the intermediate in the model. Where phenotype differences are heritable, these can alter allele frequencies; a phenotype plot by itself is not a genotype count.

For a two-allele Hardy–Weinberg model, p + q = 1. Expected genotype frequencies are p², 2pq and q². If a recessive genotype frequency is 0.09 and assumptions hold, q = 0.30, p = 0.70 and the expected heterozygote fraction is 0.42. The model assumes a large population, random mating at the locus, and no appreciable selection, migration or mutation across the comparison. A departure can have multiple causes and sampling error matters. You cannot take a square root of a phenotype frequency unless it reliably identifies the relevant genotype and the model applies.

Artificial selection chooses parents for breeding, for example to increase crop yield or select a trait in domestic animals. Accidental selection favouring existing resistance during antibiotic use is natural selection in an altered environment, not deliberate breeding. The lesson does not give methods for producing or selecting resistant organisms.
