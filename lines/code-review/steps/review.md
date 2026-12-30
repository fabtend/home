# Review it from four sides

Start four sub-agents side by side, one for each part. Each gets the report so far, the two commits, how to read them, the setting `focus`, and its own part of this list. None is told what the others find. If you can't start sub-agents, do the four in turn and say so in the report.

- **`correctness`**: What input, order of events or failure makes it do something wrong? What called the old code and now gets something else? What about data stored before the change? Read the code around the change, not only the lines that differ.
- **`security`**: Who can reach this, and with what? Look for input that is trusted, a missing check of who may do it, a secret or private data in a log or an answer, and new dependencies.
- **`tests`**: Which behaviour of the change would nobody notice if it broke? Would each new test fail without the change? Is one likely to fail now and then?
- **`simplicity`**: What could be left out? What exists already in this repository and was written again? Which rule of the project isn't kept?

Each finding has:

- the file and the line, at the head commit;
- what goes wrong, and when: a case somebody could try;
- how serious: `high` for lost data, a way in or a broken main path; `medium` for a fault people will meet; `low` for the rest;
- what would repair it, in a sentence.

No praise, no matters of taste, and nothing that was wrong before and that the change doesn't touch. Finding nothing is an answer.

Put the findings together in the report. Join two that are the same, and keep the higher severity. The report's path is the step's result.

After "again", the person's comment says what to look at. Do only the parts it needs, and report the others as skipped.
