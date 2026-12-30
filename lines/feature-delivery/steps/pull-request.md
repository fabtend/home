# Open the pull request

The person agreed to this when they approved the plan: one branch pushed, and one pull request into the plan's base branch.

1. Push the branch. Never force it, and never push to the base branch.
2. Open the pull request with `gh pr create`, or update the one this run opened. Follow the repository's template if it has one. The text says what is different, why, how it was tested, and what a reviewer should look at first. Leave out the run's own business.
3. Wait for the repository's checks: `gh pr checks <number> --watch`. Change no code in this step.
4. Give the step's `verdict`:
   - **`fix`**: a check failed because of this change. Say which and why in the check's note, since the build starts from it. The repair is then checked and reviewed like the rest, and you come back here to push it.
   - **`ready`**: every check passed, or one failed for a reason that isn't this change. Say which and why.

If a check failed, the step's check is `failed`, with either verdict.

If the repository has no checks of its own, say that in the check's note, and report the check `not_checked`.

Don't merge, don't turn on automatic merging, don't ask others for a review unless the person said so.

If anything was changed after the first review, tell the person what and why before they decide.

The step's result is the pull request's link.
