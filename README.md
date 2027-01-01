# fab0 home

The public home of fab0, which is becoming Faboo: ready-made lines, and the published format of everything a line is made of.

| Path | What it holds |
| --- | --- |
| [`lines/`](lines) | ready-made lines, a folder each, and `index.json`, built from them |
| [`CATALOGUE.md`](CATALOGUE.md) | how to make a catalogue of your own |
| [`check/`](check) | the check of a catalogue, which any repository can run as a GitHub Action |
| [`schema/faboo/`](schema/faboo) | the JSON Schemas of a line's files, the project file and a catalogue's index |
| [`schema/`](schema) | the other JSON Schemas (`pipeline.v3.json`, `project.v3.json`, `envelope.v7.json`, `openapi.json`) and `_headers`, served at `https://schema.fab0.dev/` |

## Install a line

In Claude Code, with the Faboo plugin:

```
/faboo:build install https://github.com/fabtend/home/tree/<commit>/lines/<name>
```

Or copy the line's folder to `.faboo/lines/<name>/` in your project, and ask your agent to run it.

## Change something

`lines/`, `check/` and the guides are written here: open a pull request. After a change to a line, raise the version in its `card.yml` and build the index with `npm ci --prefix check && node check/check.mjs . --write`.

`schema/` is written in `fabtend/fab0` and copied here by its release, which replaces the whole folder. Don't edit it by hand.

Everything here is under the [MIT licence](LICENSE).
