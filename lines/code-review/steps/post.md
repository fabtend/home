# Post the findings

The person said "post". Their comment may name which findings, or change their words: post exactly those. With no comment, post each numbered finding that holds, and none marked unclear.

If what was reviewed is a branch with no pull request, there is nowhere to post: report the step failed and say so.

1. See that the pull request's head is still the commit that was reviewed. If it has moved, tell the person and ask before you post.
2. Look for a review this run posted already, so that nothing is posted twice.
3. Show the person the exact text once, and wait for their yes. It goes out under their name.
4. Post one review of the kind `COMMENT`, with a comment on the line of each finding: `gh api repos/<owner>/<repository>/pulls/<number>/reviews`. Put a finding whose line isn't in the difference in the review's own text. Never approve, never request changes, never merge.
5. Read the review back, and count its comments.

The text is short and speaks of the code, not of its author. It holds nothing private, and no path of the person's computer.

The step's result is the review's link.
