#!/usr/bin/env node
// Checks a catalogue of Faboo lines: every folder under lines/, and that lines/index.json is built from them.
//
//   node check.mjs [folder]            check
//   node check.mjs [folder] --write    build lines/index.json first
//
// It checks the shape of the files against the schemas in schema/faboo. Whether a line can run, such as whether each
// step can be reached, is checked by Faboo itself: ask your agent to call save_line with check: true.

import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import { parseDocument } from "yaml";

const LIMITS = { files: 64, bytes: 1024 * 1024, path: 200, title: 80, text: 1000, needs: 32, tags: 16, settings: 32 };
const TOP = ["line.yml", "card.yml", "README.md"];
const NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]*$/;

const schemas = join(import.meta.dirname, "../schema/faboo");
const ajv = new Ajv2020({ strict: false, allErrors: true });
const shape = (name) => ajv.compile(JSON.parse(readFileSync(join(schemas, `${name}.json`), "utf8")));
const shapes = { "line.yml": shape("line.v3"), "card.yml": shape("card.v1") };
const indexShape = shape("index.v1");

// Every path under a folder, a link among them, which is never followed.
function walk(folder, under = "") {
  return readdirSync(join(folder, under), { withFileTypes: true }).flatMap((entry) => {
    const path = under === "" ? entry.name : `${under}/${entry.name}`;
    return entry.isDirectory() ? walk(folder, path) : [{ path, link: !entry.isFile() }];
  });
}

function isPlace(path) {
  const [folder, ...rest] = path.split("/");
  if (path.length > LIMITS.path || !path.split("/").every((part) => NAME.test(part))) return false;
  if (rest.length === 0) return TOP.includes(path);
  if (folder === "steps") return rest.length === 1 && path.endsWith(".md");
  return folder === "examples" || (folder === "skills" && rest.length > 1);
}

function read(file, text, problem) {
  const doc = parseDocument(text, { uniqueKeys: true });
  if (doc.errors.length > 0) {
    for (const { message } of doc.errors) problem(file, message.split("\n")[0]);
    return undefined;
  }
  const value = doc.toJS();
  const valid = shapes[file];
  if (valid(value)) return value;
  for (const { instancePath, message, params } of valid.errors ?? []) {
    const extra = params?.additionalProperty ?? params?.unevaluatedProperty;
    problem(file, `${instancePath || "/"} ${message}${extra === undefined ? "" : `: ${extra}`}`);
  }
  return undefined;
}

// The limits a schema doesn't say.
function limits(card, problem) {
  const over = (what, n, most) => n > most && problem("card.yml", `${what}: ${n}, at most ${most}`);
  const length = (text) => [...String(text ?? "")].length;
  over("characters of title", length(card.title), LIMITS.title);
  over("characters of author", length(card.author), LIMITS.title);
  over("characters of summary", length(card.summary), LIMITS.text);
  for (const key of ["needs", "tags"]) {
    over(`entries of ${key}`, card[key]?.length ?? 0, LIMITS[key]);
    for (const entry of card[key] ?? []) over(`characters of an entry of ${key}`, length(entry), LIMITS.title);
  }
  const settings = Object.entries(card.settings ?? {});
  over("settings", settings.length, LIMITS.settings);
  for (const [name, setting] of settings) {
    over(`characters of ${name}'s title`, length(setting.title), LIMITS.title);
    over(`characters of ${name}'s about`, length(setting.about), LIMITS.text);
    over(`characters of ${name}'s default`, length(setting.default), LIMITS.text);
  }
}

const kindOf = (state) =>
  state.starts !== undefined ? "line" : state.run !== undefined || state.until !== undefined ? "step" : "decision";

// Where a state leads, in the file's order.
const leadsTo = (state) =>
  Object.values(state?.on ?? {})
    .flat()
    .map((branch) => (typeof branch === "string" ? branch : branch.to));

// The steps a run usually takes, as Faboo draws and counts them: from the first state, each time the first branch that
// can still reach a successful end without coming back, or failing that the first that leads somewhere new. What a run
// takes only when something goes wrong isn't among them.
function usualWay(states) {
  const passed = new Set();
  const succeeds = (name) => {
    const seen = new Set([...passed, name]);
    const queue = [name];
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      if (states[at]?.end === "succeeded") return true;
      for (const to of leadsTo(states[at])) {
        if (!seen.has(to)) queue.push(to);
        seen.add(to);
      }
    }
    return false;
  };
  for (let name = Object.keys(states)[0]; name !== undefined; ) {
    passed.add(name);
    const onward = leadsTo(states[name]).filter((to) => !passed.has(to) && Object.hasOwn(states, to));
    name = onward.find(succeeds) ?? onward[0];
  }
  return [...passed];
}

function checkLine(folder, name) {
  const errors = [];
  const warnings = [];
  const problem = (file, message) => errors.push(`lines/${name}/${file}: ${message}`);
  const files = walk(folder);
  let bytes = 0;
  const texts = {};
  const seen = new Set();
  if (files.length > LIMITS.files) problem("", `${files.length} files, at most ${LIMITS.files}`);
  for (const { path, link } of files) {
    if (path === "settings.yml") {
      problem(path, "a line in a catalogue has no settings.yml: it belongs to whoever installs the line");
      continue;
    }
    if (link) {
      problem(path, "a link, and a line holds only files");
      continue;
    }
    if (!isPlace(path)) problem(path, "a line's folder has no such place");
    if (seen.has(path.toLowerCase())) problem(path, "two files whose names differ only in upper and lower case");
    seen.add(path.toLowerCase());
    const data = readFileSync(join(folder, path));
    bytes += data.length;
    try {
      texts[path] = new TextDecoder("utf-8", { fatal: true }).decode(data);
      if (texts[path].includes("\0")) throw new Error();
    } catch {
      problem(path, "not a text file in UTF-8");
    }
  }
  if (bytes > LIMITS.bytes) problem("", `${bytes} bytes, at most ${LIMITS.bytes}`);
  const [line, card] = ["line.yml", "card.yml"].map((file) => {
    if (texts[file] !== undefined) return read(file, texts[file], problem);
    if (!files.some(({ path }) => path === file)) problem(file, "missing");
    return undefined;
  });
  if (card !== undefined) limits(card, problem);
  if (line !== undefined) {
    if (line.name !== name) problem("line.yml", `its name is ${line.name}, and its folder's is ${name}`);
    for (const path of Object.keys(texts)) {
      const step = /^steps\/([^/]+)\.md$/.exec(path)?.[1];
      if (step !== undefined && line.states[step]?.run === undefined)
        warnings.push(`lines/${name}/${path}: line.yml has no step ${step} that somebody works`);
    }
  }
  for (const skill of new Set(Object.keys(texts).flatMap((path) => /^skills\/([^/]+)\//.exec(path)?.[1] ?? [])))
    if (texts[`skills/${skill}/SKILL.md`] === undefined)
      warnings.push(`lines/${name}/skills/${skill}: there is no SKILL.md`);
  if (errors.length > 0 || line === undefined || card === undefined) return { errors, warnings, entry: undefined };
  const { title, version, summary, needs, author, tags } = card;
  const steps = usualWay(line.states)
    .filter((state) => line.states[state].end === undefined)
    .map((state) => ({ title: line.states[state].title ?? state, kind: kindOf(line.states[state]) }));
  return { errors, warnings, entry: { name, title, version, summary, needs, author, tags, steps } };
}

export function check(root, { write = false } = {}) {
  const lines = join(root, "lines");
  if (!existsSync(lines)) return { errors: ["there is no folder lines/"], warnings: [], lines: 0 };
  const errors = [];
  const warnings = [];
  const entries = [];
  const names = readdirSync(lines).sort();
  for (const name of names) {
    if (name === "index.json" || name === "README.md") continue;
    if (!lstatSync(join(lines, name)).isDirectory()) {
      errors.push(`lines/${name}: only folders, index.json and README.md stand in lines/`);
      continue;
    }
    const found = checkLine(join(lines, name), name);
    errors.push(...found.errors);
    warnings.push(...found.warnings);
    if (found.entry !== undefined) entries.push(found.entry);
  }
  if (errors.length > 0) return { errors, warnings, lines: entries.length };
  const index = JSON.parse(JSON.stringify({ version: 1, lines: entries }));
  if (!indexShape(index)) throw new Error(`the index doesn't fit its own schema: ${ajv.errorsText(indexShape.errors)}`);
  const text = `${JSON.stringify(index, null, 2)}\n`;
  const file = join(lines, "index.json");
  if (write) writeFileSync(file, text);
  else if (!existsSync(file) || readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text)
    errors.push("lines/index.json isn't current: run the check with --write, and commit the file");
  return { errors, warnings, lines: entries.length };
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const { errors, warnings, lines } = check(args.find((arg) => !arg.startsWith("--")) ?? ".", {
    write: args.includes("--write"),
  });
  for (const warning of warnings) console.log(`warning: ${warning}`);
  for (const error of errors) console.error(`error: ${error}`);
  console.log(errors.length === 0 ? `${lines} line${lines === 1 ? "" : "s"} checked` : `${errors.length} to fix`);
  process.exitCode = errors.length === 0 ? 0 : 1;
}
