# fab0 home

The public home of fab0: the published JSON Schemas, served at `https://schema.fab0.dev/`, and the template library's public texts, the lines a person starts a project from.

Everything here is authored and tested in `fabtend/fab0`, and copied here by its engine release, on each tag `v<version>`. The release opens a pull request from `fab0-release[bot]` that a person reviews and merges. Don't edit these files by hand.

| Path | What it holds |
| --- | --- |
| `schema/` | the JSON Schemas (`pipeline.v3.json`, `project.v3.json`, `envelope.v7.json`, `openapi.json`) and `_headers`, the output directory Cloudflare Pages serves at `https://schema.fab0.dev/` |
| `templates/` | each template's line, `<name>.yml`, valid against `pipeline.v3.json`; this repository's CI validates them |

The release replaces `schema/` and `templates/` whole on each tag. This README and `.github/`, its CI, are this repository's own.
