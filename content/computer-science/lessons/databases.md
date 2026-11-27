# Databases

A single-table database stores records in rows and fields in columns. Define a field name and an appropriate type for each item: integer for a whole-number quantity, real for a fractional measurement, character for one character, text for a name, Boolean for yes/no, and date/time for a date or time. A primary key uniquely identifies each record and must not be empty. A book title is not necessarily unique; a unique book ID is a better key. Validation can restrict a quantity to a non-negative range but cannot guarantee that an entry is true.

For `Book(Id, Title, Cost)` with rows `(1, Oak, 4.0)`, `(2, Elm, 7.0)` and `(3, Ash, 4.0)`, the query below selects only the matching titles and sorts them alphabetically:

```sql
SELECT Title FROM Book WHERE Cost = 4.0 ORDER BY Title ASC
```

The output is Ash, then Oak. DESC reverses the sort. AND requires both conditions, while OR requires at least one. `SELECT COUNT(*) FROM Book` returns 3; `SELECT SUM(Cost) FROM Book` returns 15.0. Read a query in the order of its table, filter, selection and ordering, then check the result against every row.
