# Run the checks

Run what the setting `checks` says. For `project`, run what the repository asks of a change: look in its guides, its scripts and its CI file. Run independent checks side by side where that is safe, but not so many at once that tests run out of time.

- **A check fails because of this change:** repair it, commit, and run the failed check again, then every check once on the last commit.
- **A check fails without this change too:** show that on the base branch, change nothing, and say so in the check's note. The step passes only if the person's rules for the repository allow that. Otherwise report it failed.
- **A test fails now and then:** find out why. Running it until it passes isn't a pass.
- **A check can't run here,** such as one that needs a service you can't reach: name it.

Report the check `passed` only if you ran the commands on the last commit and saw them pass. Name the commands in its note. The step's result is that commit.
