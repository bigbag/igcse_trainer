## Task

A club records three daily attendance counts. Design pseudocode to read the counts, reject negative inputs, output the total and output the maximum. Test your algorithm with 2, 0, 5 and with an invalid −1 followed by 3, 1, 2. Explain why zero is an important test.

For the same club, identify analysis, design, coding and testing activities. Decompose the attendance system into input, process, output and storage. Draw a structure diagram and a flowchart for the task.

Given values 7, 3, 5, 2, perform a complete ascending bubble sort and a linear search for 5. Calculate the count, total, minimum and average. A different algorithm starts `Total ← 0`, reads three inputs and sets `Total ← Value` after each. Explain its purpose if the assignment were corrected, find its error and correct it.

Write a double-entry verification algorithm for a membership code. If the two entries differ, ask for both again until they match. Trace a mismatch followed by a match. Explain how verification differs from validation.

## Model

```text
DECLARE Index, Value, Total, Maximum : INTEGER
Total ← 0
Maximum ← 0
FOR Index ← 1 TO 3
    REPEAT
        INPUT Value
    UNTIL Value >= 0
    Total ← Total + Value
    IF Value > Maximum
      THEN
        Maximum ← Value
    ENDIF
NEXT Index
OUTPUT Total, Maximum
```

For 2, 0, 5, the successive totals are 2, 2, 7 and the maximum is 5. For −1, 3, 1, 2, the first entry is rejected and the accepted total is 6 with maximum 3. Zero is the smallest accepted input. Maximum may start at zero because all accepted inputs are non-negative.

### Double-entry verification

```text
DECLARE FirstCode, SecondCode : STRING
REPEAT
    OUTPUT "Enter the membership code"
    INPUT FirstCode
    OUTPUT "Enter the membership code again"
    INPUT SecondCode
    IF FirstCode <> SecondCode
      THEN
        OUTPUT "Entries differ; enter both again"
    ENDIF
UNTIL FirstCode = SecondCode
OUTPUT "Entries match: ", FirstCode
```

| Attempt | FirstCode | SecondCode | Comparison | Output |
| --- | --- | --- | --- | --- |
| 1 | AB123 | AB132 | Different | Entries differ; enter both again |
| 2 | AB123 | AB123 | Equal | Entries match: AB123 |

The first comparison is false, so the loop asks for both entries again. The second is true, so the loop ends. Verification checks that two copies agree; it does not prove that both entries match the original if the same error is made twice. Validation checks whether a value follows a rule, such as two letters followed by three digits. A valid code can still be copied incorrectly.

Analysis identifies the need for three attendance values and a summary; abstraction leaves out irrelevant clothing colours. Design decomposes the task into input and validation, calculation and output. For storage, the system can retain accepted counts in an array while processing and a file if later access is required. Coding implements that design, with checks during development; testing compares expected and actual results. A structure diagram places the attendance system above those three sub-tasks. A flowchart uses start, input, a decision for a non-negative value with an invalid branch back to input, processes for total and maximum, a loop decision, output and stop; arrows show control flow.

One structure diagram is:

```text
Attendance
  ├── Read and validate
  ├── Calculate total and maximum
  └── Display results
```

One flowchart model, with each bracket naming the standard symbol to draw, is:

```text
[terminator: Start] → [process: Total ← 0; Maximum ← 0; Count ← 0]
    → [input/output: INPUT Value] → <decision: Value >= 0?>
      No → back to INPUT Value
      Yes → [process: update Total, Maximum and Count]
        → <decision: Count = 3?>
          No → back to INPUT Value
          Yes → [input/output: OUTPUT Total, Maximum] → [terminator: Stop]
```

Draw each decision as a diamond, each process as a rectangle, each input/output as a parallelogram and each terminator as a rounded shape. Update the maximum only when the input exceeds it.

The first bubble pass is 3, 5, 2, 7; the second is 3, 2, 5, 7; the third is 2, 3, 5, 7. Searching the original list in order compares 7, then 3, then finds 5 at position 3. There are four items, total 17, minimum 2 and average 17 / 4 = 4.25. The intended purpose of the last algorithm is to total three values. `Total ← Value` overwrites the prior sum; replace it with `Total ← Total + Value`.

## Criteria

Check that the loop accepts exactly three values, the validation repeats after a negative input, zero is accepted, and both total and maximum are updated only after validation. Compare both outputs with the traced results. Check that the design distinguishes analysis, design, coding and testing and identifies input, process, output and storage. Require labelled flowchart branches and a repeat path. For the algorithms, check each bubble pass and the stopping point of the search; check all four summary values and that the correction adds rather than overwrites.

For verification, check that a mismatch repeats both inputs, a match ends the loop and the accepted value is output. Distinguish agreement between entries from a validation rule and from correctness of the original.
