# Open the pull request

The person agreed to this when they approved the plan: one branch pushed, and one pull request into the plan's base branch.

1. Push the branch. Never force it, and never push to the base branch.
2. Open the pull request with `gh pr create`, or update the one this run opened. Follow the repository's template if it has one. The text says what is different, why, how it was tested, and what a reviewer should look at first. Leave out the run's own business.
3. Wait for the repository's checks: `gh pr checks <number> --watch`. If one fails because of this change, repair it, commit, push and wait again. If one fails for another reason, say which and why.

If the repository has no checks of its own, say that in the check's note, and report the check `not_checked`.

Don't merge, don't turn on automatic merging, don't ask others for a review unless the person said so.

The step's result is the pull request's link.
