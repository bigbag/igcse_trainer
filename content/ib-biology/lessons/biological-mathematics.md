# Biological mathematics and graphs

## Quantities, units and rates

Use labelled axes and keep units with calculations. The prefixes milli (10⁻³), micro (10⁻⁶) and nano (10⁻⁹) refer to a base unit: 1 mm = 1000 µm. For magnification, first convert image and actual lengths to the same unit, then divide image by actual length. For a scale bar, use actual bar length × measured feature length / measured bar length. Density = count / area or volume. A rate is change / time; distinguish a slope from a final total. For 24 pores in 0.12 mm², density is 200 mm⁻². For a fitted model with inverse proportionality, doubling x halves y; under direct proportionality it doubles y. Not every rising curve is direct proportionality.

Percentage change is 100 × (new − old)/old. A symmetric percentage difference can be 100 × absolute change / mean magnitude for two positive quantities; state the convention. Going from a share of 10% to 12% is an increase of 2 percentage points and a 20% relative change. Use approximations where warranted. Scientific notation is useful for scales such as 3.5 × 10⁶. Retain unrounded working until the final reporting stage. Report an absolute uncertainty with the same decimal place as a measurement, such as 2.40 ± 0.05 g.

## Summaries and displays

| Question | Suitable summary or display |
|---|---|
| Typical size and spread | Mean uses all values, median is the central ordered value, and a mode is a most frequent value. Range, SD and IQR describe different aspects of spread. An SE represents precision of an estimated mean, not specimen variability. |
| Compare categories | Use a bar chart for discrete groups, with gaps between bars. For percentages of a complete whole a pie chart can show shares, but cannot compare estimates well when values are close. |
| Plot a frequency distribution | A histogram uses bins for continuous observations. With unequal widths, frequency density determines the bar height so area represents count. |
| Relationships and change | Use a scatter graph to show paired observations and a fitted line or curve if appropriate. Use a time axis for a time sequence. A semi-log plot can show an exponential region as a straight segment. |
| Quartiles and outliers | A boxplot shows median and quartiles; label the rule used for whiskers and show outliers individually. |

On a trend sketch label quantities even if unscaled. In a quantitative graph show units, meaningful scales and any chosen error bars with a legend. Use a line fit justified by the data, not a forced line through the origin. Identify rise and fall, gradient, intercept, maxima and minima. Interpolation stays within measured values; extrapolation beyond them can fail if the relationship changes. In a simple linear fit, r is signed and relates to direction and strength; R² describes the proportion of variation accounted for by the fitted model, not proof of cause.

For a sample of n independent observations x, calculate the mean x̄ = Σx/n, sample SD s = √[Σ(x − x̄)²/(n − 1)] and SE of the mean = s/√n. SD describes the spread of observations; SE estimates the uncertainty in the sample mean under independent sampling. Neither describes a causal effect.

For two independent groups under an equal-variance model, use pooled variance sₚ² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2), then t = (x̄₁ − x̄₂)/√[sₚ²(1/n₁ + 1/n₂)] with n₁ + n₂ − 2 degrees of freedom. These formulas are supplied for application, not memorisation. A small sample gives limited evidence about distribution and variance assumptions.

Dichotomous keys use two clear alternatives at each branch. Pedigrees show inheritance hypotheses across generations and need a symbol key. Arrows in an energy web point from food toward the consumer; an energy pyramid uses comparable area and time units at each level. They are not all the same kind of graph.

## Indices and statistical decisions

The Simpson reciprocal index in the finite-sample form is N(N−1)/sum[n(n−1)], with community total N and each species count n. For counts 6, 3 and 1, it is 90/(30+6+0) = 2.5. The Lincoln estimate is M × N/R, with initially marked M, later sample N and later marked R. If 24 were marked and 12 of a later sample of 36 were marked, estimate 72 subject to closed-population and catchability assumptions.

A Pearson chi-squared comparison sums (observed − expected)²/expected. Choose a null model and degrees of freedom first. For two groups of counts against a fixed expected 1:1 ratio, 31 and 19 versus 25 and 25 give 2.88 with one degree of freedom. At a 5% critical value of 3.84, do not reject the null; this is not proof it is true. For an association table use row × column totals / grand total for expected counts. Independent observations and adequate expected counts are important.

A two-sample t-test can compare means for independent groups. In an equal-variance example each group has 8 observations, SD 2 and means 14 and 11. The pooled standard deviation is 2, the SE of the difference is 2 × sqrt(1/8 + 1/8) = 1, and t = 3/1 = 3. With 14 degrees of freedom, this exceeds the approximate two-sided 5% critical value of 2.145. This comparison assumes independence, a suitable distribution and equal variances for this version. Different sampling designs call for paired or unequal-variance methods; statistical significance does not measure practical importance.
