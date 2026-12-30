import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, test } from "node:test";
import { check } from "./check.mjs";

const LINE = `version: 3
name: note
executors: { me: { type: session } }
start: [{ on: api }]
states:
  draft: { title: Draft, run: me, on: { done: review, failed: over } }
  review: { on: { approve: { to: over, by: [owner] } } }
  over: { end: succeeded }
`;
const CARD = `title: A note
version: 1.0.0
settings: { tone: { title: Tone, default: warm } }
`;
const GOOD = { "line.yml": LINE, "card.yml": CARD, "steps/draft.md": "Write it." };

const made = [];
afterEach(() => {
  for (const folder of made.splice(0)) rmSync(folder, { recursive: true });
});
function catalogue(files, name = "note") {
  const root = mkdtempSync(join(tmpdir(), "catalogue-"));
  made.push(root);
  for (const [path, text] of Object.entries(files)) {
    const file = join(root, "lines", name, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  return root;
}
const errors = (files, name) => check(catalogue(files, name), { write: true }).errors;

test("a good line passes, and the index holds its card and steps", () => {
  const root = catalogue(GOOD);
  assert.match(check(root).errors[0], /index\.json isn't current/);
  assert.deepEqual(check(root, { write: true }), { errors: [], warnings: [], lines: 1 });
  assert.deepEqual(check(root).errors, []);
  assert.deepEqual(JSON.parse(readFileSync(join(root, "lines/index.json"), "utf8")), {
    version: 1,
    lines: [
      {
        name: "note",
        title: "A note",
        version: "1.0.0",
        steps: [
          { title: "Draft", kind: "step" },
          { title: "review", kind: "decision" },
        ],
      },
    ],
  });
});

test("the index holds the steps a run usually takes, in their order, and not where it goes when one fails", () => {
  const line = `version: 3
name: note
executors: { me: { type: session } }
start: [{ on: api }]
states:
  draft: { title: Draft, run: me, on: { failed: stuck, done: [{ to: wait }] } }
  stuck: { title: Needs attention, on: { retry: { to: draft, by: [owner] }, stop: { to: dropped, by: [owner] } } }
  review: { title: Approve, on: { changes: { to: draft, by: [owner] }, approve: { to: child, by: [owner] } } }
  wait: { title: Wait for Monday, until: '2027-01-04T09:00:00Z', on: { due: review } }
  child: { title: Send it, starts: { pipeline: send }, on: { done: over, failed: stuck } }
  over: { end: succeeded }
  dropped: { end: failed }
`;
  const root = catalogue({ ...GOOD, "line.yml": line });
  assert.deepEqual(check(root, { write: true }).errors, []);
  assert.deepEqual(JSON.parse(readFileSync(join(root, "lines/index.json"), "utf8")).lines[0].steps, [
    { title: "Draft", kind: "step" },
    { title: "Wait for Monday", kind: "step" },
    { title: "Approve", kind: "decision" },
    { title: "Send it", kind: "line" },
  ]);
});

test("a changed card makes the index old", () => {
  const root = catalogue(GOOD);
  check(root, { write: true });
  writeFileSync(join(root, "lines/note/card.yml"), CARD.replace("1.0.0", "1.1.0"));
  assert.match(check(root).errors[0], /isn't current/);
});

for (const [what, files, wanted, name] of [
  ["no line.yml", { "card.yml": CARD }, /line\.yml: missing/],
  ["no card.yml", { "line.yml": LINE }, /card\.yml: missing/],
  ["another name than its folder's", GOOD, /its name is note, and its folder's is other/, "other"],
  ["a settings.yml", { ...GOOD, "settings.yml": "settings: {}\n" }, /no settings\.yml/],
  ["a setting with no default", { ...GOOD, "card.yml": CARD.replace(", default: warm", "") }, /default/],
  ["a version read as a number", { ...GOOD, "card.yml": CARD.replace("1.0.0", "1.2") }, /version must be string/],
  ["a version with a space", { ...GOOD, "card.yml": CARD.replace("1.0.0", "1 2") }, /version must match/],
  ["an unknown key", { ...GOOD, "card.yml": `${CARD}price: 1\n` }, /price/],
  ["a key twice", { ...GOOD, "card.yml": `${CARD}title: B\n` }, /unique/],
  ["a long title", { ...GOOD, "card.yml": CARD.replace("A note", "a".repeat(81)) }, /81, at most 80/],
  ["a file of secrets", { ...GOOD, ".env": "A=1" }, /no such place/],
  ["a file at the top", { ...GOOD, "run.sh": "ls" }, /no such place/],
  ["a file that isn't text", { ...GOOD, "examples/a.bin": Buffer.from([0xff, 0xfe]) }, /not a text file/],
  [
    "too many files",
    { ...GOOD, ...Object.fromEntries(Array.from({ length: 62 }, (_, i) => [`examples/${i}.md`, "x"])) },
    /65 files/,
  ],
  ["too large", { ...GOOD, "examples/a.md": "a".repeat(1024 * 1024) }, /bytes, at most/],
])
  test(`refuses ${what}`, () => {
    assert.match(errors(files, name).join("\n"), wanted);
  });

test("refuses a link, and follows none", () => {
  const root = catalogue(GOOD);
  mkdirSync(join(root, "lines/note/examples"));
  symlinkSync("/etc/hosts", join(root, "lines/note/examples/hosts.md"));
  assert.match(check(root).errors[0], /a link/);
});

test("warns of a step's file for no step, and a skill with no SKILL.md", () => {
  const { errors, warnings } = check(catalogue({ ...GOOD, "steps/over.md": "x", "skills/voice/a.md": "x" }), {
    write: true,
  });
  assert.deepEqual([errors, warnings.length], [[], 2]);
});

test("needs a lines/ folder", () => {
  const root = mkdtempSync(join(tmpdir(), "catalogue-"));
  made.push(root);
  assert.match(check(root).errors[0], /no folder lines/);
});
