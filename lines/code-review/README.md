# Review a code change

One run reviews one pull request or branch. It changes no code.

1. **Your agent reads the change:** what it is for, and which rules of your project it must keep.
2. **Four agents review it side by side:** does it work, is it safe, is it tested, is it as simple as it can be.
3. **Another agent tries to prove each finding wrong.** What falls is taken out.
4. **You decide:** keep the report, or post it.
5. **If you said post,** the findings go on the pull request as one review, from your own account. It is a comment, never an approval or a refusal.

Give your agent the link of a pull request, or the name of a branch, and ask it to run this line in the repository's folder.

The settings are what to look at most closely, the least serious finding to show, and the folder for reports. An empty report is a good result: the line doesn't look for something to say.
