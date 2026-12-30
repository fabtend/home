# Review the change

Give the review to a sub-agent that didn't build the change. It gets the plan, the repository's rules and the two commits to compare, the base and the branch's last one, and not your own opinion of the change. If you can't start one, review it yourself and say so in the report.

It answers:

1. Is each result in the plan there, and would its test fail without the change?
2. What input, order of events or failure makes the new code do something wrong?
3. Does it break something that called the old code, or data that is stored already?
4. Does it let anybody see or do what they shouldn't?
5. Is anything there that the plan doesn't ask for?

Each finding names the file and the line, and says what goes wrong and when. A matter of taste isn't a finding.

Look at each finding yourself, and drop one that isn't so. Then give the step's `verdict`:

- **`pass`**: nothing is left that has to change.
- **`fix`**: something has to change. Say what in the check's note, since the build starts from it.
- **`ask`**: only the person can decide, or this is the third round and there are still faults. Tell them what is open.

With `fix` or `ask`, the check is `failed`. The step's result is the commit that was reviewed.
