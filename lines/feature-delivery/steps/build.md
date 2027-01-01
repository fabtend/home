# Build it

**The branch.** In the first round, fetch the plan's base branch and make a branch from it, named as the repository names its branches. If the folder is already on a fresh branch made for this change, use that. If there are changes in the folder that aren't yours, leave them alone, and ask if they are in the way. In a later round, go on with the same branch.

**The work.** For each result in the plan:

1. Write the test, and see it fail for the reason you expect.
2. Make it pass with the least code, in the style of the code around it.
3. Commit, with a message that says what is different now. Add files by name: never the plan, the `.faboo/` folder or somebody else's changes.

Where a result can't have a test, such as a text, say how you looked at it instead.

Do what the plan says and no more. If the plan turns out wrong in a small way, do what is right and say so in the report. In a large way, report the step failed with the reason, so that the person can decide.

Never weaken, skip or delete a test to make it pass. Never commit a secret.

**In a later round,** change what the review, a check on the pull request or the person asked for, as new commits. What came before is reviewed already.

The step's result is the branch's name with its last commit.
