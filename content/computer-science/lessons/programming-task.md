## Task

A 2 by 3 array `Marks` contains rows 2, 4, 3 and 1, 0, 5. Write pseudocode that outputs each row total. Write a function `IsPass` that returns TRUE when an integer mark is at least 3, otherwise FALSE. Give a test on each side of the boundary.

Write a program that inputs three integer scores from 0 to 5 inclusive, rejecting invalid inputs. Store them in a one-dimensional array, count the scores equal to 5 and write each accepted score to `Scores.txt`. Use a named constant for the limit. Use a CASE statement to output `None` for zero matching scores and `Some` otherwise. Define a procedure to show the count. Explain how meaningful names and an appropriate comment aid maintenance.

Write a second fragment that opens the same file for reading, reads its three items and displays each one, then closes it. State the output for the file produced by the example input.

Write `Meet at noon` as one text line in `Message.txt`. Close the file, reopen it for reading and display the whole line.

Write a WHILE loop that outputs 3, 2, 1 in that order, then stops. State what it outputs if the starting value is 0.

## Model

```text
DECLARE Row, Column, Total : INTEGER
FOR Row ← 1 TO 2
    Total ← 0
    FOR Column ← 1 TO 3
        Total ← Total + Marks[Row, Column]
    NEXT Column
    OUTPUT Total
NEXT Row
```

The outputs are 9 and 6. Define the function before the main algorithm:

```text
FUNCTION IsPass(Mark : INTEGER) RETURNS BOOLEAN
    RETURN Mark >= 3
ENDFUNCTION
```

`IsPass(2)` returns FALSE; `IsPass(3)` returns TRUE.

```text
PROCEDURE ShowCount(Count : INTEGER)
    OUTPUT Count
ENDPROCEDURE

CONSTANT Limit ← 5
DECLARE Scores : ARRAY[1:3] OF INTEGER
DECLARE Index, Score, Count : INTEGER
Count ← 0
OPENFILE "Scores.txt" FOR WRITE
FOR Index ← 1 TO 3
    REPEAT
        INPUT Score
    UNTIL Score >= 0 AND Score <= Limit
    Scores[Index] ← Score
    WRITEFILE "Scores.txt", Scores[Index]
    IF Scores[Index] = Limit
      THEN
        Count ← Count + 1
    ENDIF
NEXT Index
CLOSEFILE "Scores.txt"
CALL ShowCount(Count)
CASE OF Count
  0 : OUTPUT "None"
  OTHERWISE OUTPUT "Some"
ENDCASE
```

For inputs 5, 2, 5, the file receives 5, 2, 5; Count is 2 and the program displays 2 then `Some`. A rejected 6 is not stored or counted. `Scores` names the data and `Count` names its purpose; a short comment explaining why the file is replaced can warn a future maintainer of the intended behaviour. The count parameter is local to the procedure; the identically named main-program variable remains in the main program.

```text
OPENFILE "Scores.txt" FOR READ
FOR Index ← 1 TO 3
    READFILE "Scores.txt", Score
    OUTPUT Score
NEXT Index
CLOSEFILE "Scores.txt"
```

The fragment displays 5, 2, 5. It assumes that the file contains exactly the three items saved above.

```text
DECLARE Message : STRING
OPENFILE "Message.txt" FOR WRITE
WRITEFILE "Message.txt", "Meet at noon"
CLOSEFILE "Message.txt"
OPENFILE "Message.txt" FOR READ
READFILE "Message.txt", Message
CLOSEFILE "Message.txt"
OUTPUT Message
```

The output is `Meet at noon` with the spaces intact.

```text
Number ← 3
WHILE Number > 0 DO
    OUTPUT Number
    Number ← Number - 1
ENDWHILE
```

With a starting value of 0, it produces no output because the condition is false before the first iteration.

## Criteria

Reset the total inside the outer loop and visit all three columns for each row. Output one total per row. The function must return a Boolean and include 3 in the pass range. Check the boundary with both 2 and 3. For the file task, check declaration, constant, input and validation, three accepted entries, array storage, counting, file open/write/close, procedure call and correct CASE output. The file is overwritten; preserve existing contents only if the task specifies that requirement.

For the read fragment, check READ mode, three reads and outputs, and close. For the text file, check that the complete line is written and read into one STRING, and that the file is closed after each operation. For WHILE, check the condition before the output, the decrement and termination after 1. Starting at 0 must give no output.
