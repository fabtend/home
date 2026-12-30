# Deliver a feature

One run takes one change from an idea to a pull request.

1. **Your agent plans it,** after reading your code and your project's rules.
2. **You approve the plan.** Your yes also lets it push a branch and open one pull request.
3. **It builds the change** on a branch of its own, tests first.
4. **It runs your project's checks.**
5. **Another agent reviews the change** against the plan. What it finds goes back to the build.
6. **Your agent opens the pull request,** and waits for the repository's own checks. If one finds a fault in the change, the repair goes through steps 3 to 5 again before you see it.
7. **You decide:** merged, ready to merge later, changes, a new plan, or drop.

Your agent never merges, pushes to the base branch or force-pushes.

Start it in the repository's folder, and say what you want or give the link of an issue. It suits a change that fits in one pull request. The plan says so when a change is larger.

The settings are the base branch, the command that checks the project, and the folder for plans. As it comes, the line uses the repository's default branch, and the checks your repository names itself.

To have a pull request read more closely, by several reviewers, use the line `code-review`.
