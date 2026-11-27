# Programming in Cambridge pseudocode

A variable can change; a constant has a fixed literal value. The basic types are INTEGER, REAL, CHAR, STRING and BOOLEAN. For example `DECLARE Count : INTEGER` and `CONSTANT Limit ← 10`. Input assigns a value with `INPUT Count`; `OUTPUT Count` displays it. Sequence runs statements in order. IF and CASE select a branch. FOR repeats for a count, WHILE tests before each iteration and REPEAT tests after it. A REPEAT body runs at least once; a WHILE body may never run.

`DIV(17, 5)` is 3 and `MOD(17, 5)` is 2. Arithmetic also uses `+`, `-`, `*`, `/` and `^`. Relational operators `=`, `<>`, `<`, `<=`, `>` and `>=` produce Boolean values. Logical operators are AND, OR and NOT. Parentheses make the intended order clear. `ROUND(8.376, 2)` is 8.38: in syllabus version 6 the second argument is the number of decimal places. `RANDOM()` returns a value from 0 to 1 inclusive.

`LENGTH("Badge")` returns 5. `SUBSTRING(String, Start, Length)` starts at the given position and returns the given number of characters. With the first position numbered 1, `SUBSTRING("Badge", 2, 3)` returns `"adg"`. `UCASE("Gate")` returns `"GATE"` and `LCASE("Gate")` returns `"gate"`.

A one-dimensional array has a fixed range such as `DECLARE Score : ARRAY[1:4] OF INTEGER`. A two-dimensional array uses two indices, for example `DECLARE Grid : ARRAY[1:2, 1:3] OF INTEGER`. Nested FOR loops can visit every row and column. Variables can be used as indices. Keep nesting within the syllabus limit of three levels.

A procedure performs an operation and is called with CALL. A function returns a value, for example:

```text
FUNCTION Double(Number : INTEGER) RETURNS INTEGER
    RETURN Number * 2
ENDFUNCTION
OUTPUT Double(4)
```

Parameters transfer values into a subroutine. A local variable is limited to its subroutine; a global variable is available more widely. Use meaningful names and appropriate comments to help maintenance. The syllabus permits up to three parameters in a procedure or function.

Files retain information between program runs. Open a file for READ or WRITE, use READFILE or WRITEFILE, then CLOSEFILE. For example:

```text
OPENFILE "Scores.txt" FOR WRITE
WRITEFILE "Scores.txt", 6
CLOSEFILE "Scores.txt"
```

For a text line, use a string:

```text
DECLARE Line : STRING
OPENFILE "Notice.txt" FOR WRITE
WRITEFILE "Notice.txt", "Bring a pencil"
CLOSEFILE "Notice.txt"
OPENFILE "Notice.txt" FOR READ
READFILE "Notice.txt", Line
CLOSEFILE "Notice.txt"
OUTPUT Line
```

The output is `Bring a pencil`. The three words are one line, not three separate reads.

A write mode can replace existing file contents. Work on paper for these exercises; the trainer does not run your program.
