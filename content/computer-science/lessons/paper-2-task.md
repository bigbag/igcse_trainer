## Task

### Paper 2: Algorithms, Programming and Logic

Time: 1 hour 45 minutes. Total: 75 marks. Answer all questions on paper. Do not use a calculator. This original practice paper is not a Cambridge paper. The interactive mock gives a separate one-point score and is not marked out of 75. Write coding answers in Cambridge pseudocode except in the final scenario. For that scenario only, Cambridge also accepts Python, Visual Basic or Java. Allow about 30 minutes for the final question.

1. A process receives 2, 4 and 3, in that order. Initially Total is 0. For each value X it performs `Total ← Total + X` then outputs Total. (10)
   a. Give each output in order. (3)
   b. Describe one normal, one abnormal, one extreme and one boundary test for an input restricted to integers 1 to 10. (4)
   c. Explain the difference between validation and verification, with one example of each. (3)
2. A list contains 7, 3, 5, 2. (10)
   a. Show the list after one left-to-right bubble-sort pass in ascending order. (4)
   b. Describe a linear search for 5 and state the position found when the first position is 1. (3)
   c. Write pseudocode to find the maximum of the four values in `Value[1:4]`. (3)
3. Programming (10)
   a. State the result of `DIV(17, 5)`, `MOD(17, 5)` and `ROUND(8.376, 2)`. (3)
   b. Explain why a REPEAT loop executes at least once, whereas a WHILE loop may not. (2)
   c. Write a function `Double` that takes an integer and returns twice its value; show a call. (3)
   d. Give two reasons for using meaningful identifiers. (2)
4. Files and arrays (10)
   a. Explain why data may need to be saved in a file after a program ends. (2)
   b. Write pseudocode that opens `"Scores.txt"` for writing, writes the integer 6, then closes it. (3)
   c. Given `Grid[1,1]=2`, `Grid[1,2]=5`, `Grid[2,1]=1`, `Grid[2,2]=4`, write a nested-loop algorithm to output the sum of each row, and state the outputs. (5)
5. Databases and logic (10)
   A table `Book` contains `Id` INTEGER, `Title` STRING, `Cost` REAL. Its rows are (1, "Oak", 4.0), (2, "Elm", 7.0), (3, "Ash", 4.0).
   a. Identify a suitable primary key and explain why. (2)
   b. Write a query returning titles where Cost equals 4.0, ordered by Title ascending. State the output. (4)
   c. Complete the four-row truth table for `(A OR B) AND NOT B`. (4)
6. Algorithm design and correction (10)
   a. Describe abstraction and decomposition for a system that records books borrowed and returned. (4)
   b. The algorithm below should accept every integer from 1 to 5 inclusive, but rejects both endpoints. Correct the condition. (2)
   c. Draw a flowchart that inputs one number and outputs `"HIGH"` when it exceeds 5 and `"LOW"` otherwise. Use standard symbols and label both decision branches. (4)

```text
INPUT Number
IF Number > 1 AND Number < 5
  THEN
    OUTPUT "Accepted"
ENDIF
```

7. Scenario: equipment loans (15 marks)
   A club records exactly four integer loan durations. Valid durations are 1 to 7 days inclusive. For each loan, repeatedly request an input until it is valid. Store all four valid durations in an array. Output their total, the number of durations equal to 7, and the largest duration. Then output `"LONG"` if the total is greater than 15, otherwise output `"SHORT"`. Write a complete algorithm. Include variable declarations. No calculator or code execution is required.

## Model

1. a. 2, 6, 9. b. Normal: 5; abnormal: 11; extreme: 1; boundary pair: 10 accepted, 11 rejected. c. Validation checks that input is plausible, for example a 1–10 range check. Verification checks accurate copying, for example double entry; neither proves the original value is true.
2. a. Compare and swap adjacent values: 3, 7, 5, 2; 3, 5, 7, 2; 3, 5, 2, 7. b. Compare the target with each value from the start; stop on a match or the end. The third value is 5, so position 3. c.

```text
Max ← Value[1]
FOR Index ← 2 TO 4
    IF Value[Index] > Max
      THEN
        Max ← Value[Index]
    ENDIF
NEXT Index
OUTPUT Max
```

3. a. 3, 2, 8.38. `ROUND` uses the number of decimal places in version 6. b. REPEAT tests after its body; WHILE tests before it. c.

```text
FUNCTION Double(Number : INTEGER) RETURNS INTEGER
    RETURN Number * 2
ENDFUNCTION
OUTPUT Double(4)
```

d. Names show purpose to a reader and reduce confusion when a program is changed.
4. a. A file provides persistent data for later runs, after volatile working data is lost. b.

```text
OPENFILE "Scores.txt" FOR WRITE
WRITEFILE "Scores.txt", 6
CLOSEFILE "Scores.txt"
```

c.

```text
FOR Row ← 1 TO 2
    Total ← 0
    FOR Column ← 1 TO 2
        Total ← Total + Grid[Row, Column]
    NEXT Column
    OUTPUT Total
NEXT Row
```

Outputs are 7 and 5.
5. a. Id: it is unique and identifies each record. b. `SELECT Title FROM Book WHERE Cost = 4.0 ORDER BY Title ASC` returns Ash, Oak. c. In input order 00, 01, 10, 11, the outputs are 0, 0, 1, 0.
6. a. Abstraction keeps relevant details, such as the book ID and whether it is on loan, while omitting details that do not affect borrowing, such as the colour of its shelf. Decomposition divides the problem into smaller tasks, such as recording a loan and recording a return. b. Use `IF Number >= 1 AND Number <= 5`. c. A start terminator leads to an input/output parallelogram for `INPUT Number`, then a decision diamond for `Number > 5`. Its true branch goes to an output parallelogram for `"HIGH"`; its false branch goes to an output parallelogram for `"LOW"`. Both branches lead to a stop terminator. Connect the shapes with arrows.
7.

```text
DECLARE Duration : ARRAY[1:4] OF INTEGER
DECLARE Index, InputDays, Total, CountSeven, Maximum : INTEGER
Total ← 0
CountSeven ← 0
Maximum ← 0
FOR Index ← 1 TO 4
    REPEAT
        OUTPUT "Enter duration from 1 to 7"
        INPUT InputDays
    UNTIL InputDays >= 1 AND InputDays <= 7
    Duration[Index] ← InputDays
    Total ← Total + Duration[Index]
    IF Duration[Index] = 7
      THEN
        CountSeven ← CountSeven + 1
    ENDIF
    IF Duration[Index] > Maximum
      THEN
        Maximum ← Duration[Index]
    ENDIF
NEXT Index
OUTPUT Total, CountSeven, Maximum
IF Total > 15
  THEN
    OUTPUT "LONG"
  ELSE
    OUTPUT "SHORT"
ENDIF
```

Hand checks: inputs 1, 1, 1, 1 produce total 4, count 0, maximum 1, SHORT. Inputs 7, 7, 7, 7 produce 28, 4, 7, LONG. Inputs 0, 1, 7, 3, 4, 7 reject 0, then accept 1, 7, 3, 4: total 15, count 1, maximum 7, SHORT; the final 7 is not consumed. Inputs 1, 7, 4, 4 produce 16, 1, 7, LONG. These cover rejected and accepted boundaries and the classification boundary.

## Criteria

Questions 1–6: award distinct valid points or steps up to each part's allocation. For 2(b), award sequential comparison, termination and correct position. For 4(c), award nested iteration, reset per row, accumulation, output per row and both numerical outputs. Assess 5(c) as four output entries. For 6(a), award one mark for each explanation and one for each appropriate example; for 6(b), award one mark for each inclusive comparison; for 6(c), award marks for input, decision with labelled branches, correct outputs and connected start/stop symbols.

Scenario, 15 marks: declarations and four-element array (2); loop for exactly four accepted durations (2); repeat input and enforce both inclusive bounds (3); store each accepted value (1); initialise and calculate total (2); initialise and count sevens (2); initialise and update maximum (1); output three results and classify total with correct strict boundary (2). Accept another logically equivalent method. Do not award credit for rejected inputs being counted or a total of 15 being classified LONG. Maximum for the whole paper: 75 marks.
