# Make your own catalogue

A catalogue is a public GitHub repository with a `lines/` folder. Anyone can make one, and anyone can install a line from it. Faboo keeps no copy: people's browsers and agents read your repository directly.

## 1. Put a line in it

```
lines/
  weekly-post/          the folder's name is the line's name
    line.yml            the plan: its steps, and who decides what (needed)
    card.yml            what people read before they install it (needed)
    README.md           a longer description
    steps/draft.md      the instructions for the step `draft`
    skills/voice/       a skill the line brings, with its SKILL.md
    examples/           examples a step points to
```

To share a line you already use, copy its folder from `.faboo/lines/<name>/` and **leave out `settings.yml`**. It holds your own choices and the line's id in your project.

`card.yml` needs a title and a version:

```yaml
title: Weekly post
version: 1.0.0
summary: Writes one post a week in your voice, and waits for your yes.
needs: [LinkedIn]
tags: [content]
settings:
  tone: { title: Tone, default: warm }
```

- **Raise the version with every change.** It is the only thing that tells people there is something new.
- **Give every setting a default,** so the line runs as it comes.
- **At most 64 files and 1 MB,** all of them text. Link to anything larger.
- **No secrets, names or addresses of your own.** The repository is public.

[`lines/weekly-video/`](lines/weekly-video) is a complete example. The exact format is in [`schema/faboo/`](schema/faboo).

## 2. Check it

Add `.github/workflows/check.yml`:

```yaml
name: check
on: [push, pull_request]
permissions:
  contents: read
jobs:
  lines:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: fabtend/home/check@main
```

Until Faboo 4 is released, write `check@next`.

The check also wants `lines/index.json`, which lets people see your lines quickly. Build it, from a copy of this repository beside yours, whenever a card or a step changes:

```sh
npm ci --prefix ../home/check
node ../home/check/check.mjs . --write
```

The check reads the shape of the files. Whether the line can run is for Faboo to say: before you share it, ask your agent to "check this line with `save_line` and `check: true`".

## 3. Share it

- **One line:** give people the address of its folder. They type `/faboo:build install https://github.com/<you>/<repository>/tree/<commit>/lines/<name>` in Claude Code.
- **All of them:** give the repository's address. An organization's admin can add it to its library.

Lines from your catalogue are marked "Not reviewed", and people see your files before they install. To have a line in Faboo's own catalogue, open a pull request here.
