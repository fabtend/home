# Try to prove each finding wrong

Give the findings to a sub-agent that reported none of them. With more than about eight, share them out among several. It gets the two commits and the findings, and one task: show that each is wrong.

For each finding it reads the code at the head commit, follows what calls it, and looks for what already prevents the case. Where a test or a small script would settle it, it writes one outside the repository and runs it, if the code is safe to run. Then it says:

- **holds**: with what it saw that shows it;
- **falls**: with what prevents it;
- **unclear**: with what would settle it.

In the report, keep those that hold. Move those that fall to a short list at the end, with the reason, so that nobody finds them again. Mark the unclear ones as unclear. Then leave out what is below the setting `lowest`, and say how many that were. Put the most serious first, and number them.

If you can't start a sub-agent, do it yourself, say so, and report the check `not_checked`: the finder has then judged its own findings.

Show the person the findings themselves, in short, not only the path of the report.
