## Task

A single table `Tool` has rows `(1, "Saw", 4)`, `(2, "Drill", 7)` and `(3, "File", 4)`, in fields `Id`, `Name`, `Days`. Choose field types and a primary key. Write a query that returns the names of tools loaned for 4 days, in ascending name order. State the result.

Write two queries giving the count and total loan days for tools with `Days >= 4` and `Name <> 'Drill'`. Then list names in descending order if `Days = 7` or the tool is called `Saw`. State all three results.

## Model

Use INTEGER for Id and Days, and text for Name. Id is a suitable primary key because each value is present and different. A range check can reject negative Days.

```sql
SELECT Name FROM Tool WHERE Days = 4 ORDER BY Name ASC
```

The result is File, Saw.

```sql
SELECT COUNT(*) FROM Tool WHERE Days >= 4 AND Name <> 'Drill'
SELECT SUM(Days) FROM Tool WHERE Days >= 4 AND Name <> 'Drill'
SELECT Name FROM Tool WHERE Days = 7 OR Name = 'Saw' ORDER BY Name DESC
```

The first two queries use Saw and File: the count is 2 and the total is 8 days. The last query selects Saw and Drill and displays them in that order.

## Criteria

Check that the key uniquely identifies each row. The query must select Name from Tool, filter using Days = 4 and sort the matching names ascending. Do not include Drill in the output.

Both aggregate queries must keep the same two conditions with `AND` and use the correct aggregate. For the last query, either condition is sufficient, so use `OR`. The result order must be descending by name.
