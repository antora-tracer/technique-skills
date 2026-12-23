#!/usr/bin/env node
// Validates every skill in this repository against the contract a Tracer Spec
// project relies on when it attaches one. Mirrors the structural rules of the
// Tracer Spec evaluation runner (tracer-spec: scripts/evaluate-skills.js), so a
// suite that passes here is one that runner can read.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const configurations = ["with_skill", "without_skill", "both"];
const expectationTypes = new Set([
  "assistant_contains",
  "assistant_not_contains",
  "assistant_matches",
  "transcript_contains",
  "workspace_unchanged",
  "workspace_changed_under",
  "new_file_contains",
  "file_exists",
  "file_not_exists",
  "file_contains",
  "directory_contains",
  "exit_code",
]);
const failures = [];

// A skill's frontmatter is a small YAML subset: `key: value` and `key:` followed
// by an indented block. Anything else is reported rather than guessed at.
function frontmatter(file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, "utf8"));
  if (!match) return null;
  const fields = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const field = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(lines[i]);
    if (!field) continue;
    let value = field[2].trim();
    if (value === ">" || value === "|" || value === "") {
      const block = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) block.push(lines[++i].trim());
      value = block.join(" ");
    }
    fields[field[1]] = value.replace(/^["']|["']$/g, "");
  }
  return fields;
}

function validateSuite(name, file) {
  let suite;
  try {
    suite = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    failures.push(`skills/${name}/evals/evals.json: ${error.message}`);
    return;
  }
  if (suite.skill_name !== name) failures.push(`skills/${name}/evals/evals.json: skill_name "${suite.skill_name}" does not match the directory name`);
  if (!Array.isArray(suite.evals) || suite.evals.length === 0) {
    failures.push(`skills/${name}/evals/evals.json: evals must be a non-empty array`);
    return;
  }
  const ids = new Set();
  for (const evaluation of suite.evals) {
    const where = `skills/${name}/evals/evals.json eval ${evaluation?.id}`;
    if (!Number.isInteger(evaluation?.id) || ids.has(evaluation.id)) {
      failures.push(`${where}: id must be a unique integer`);
      continue;
    }
    ids.add(evaluation.id);
    for (const field of ["name", "prompt", "fixture"]) {
      if (typeof evaluation[field] !== "string" || !evaluation[field]) failures.push(`${where}: ${field} is required`);
    }
    if (typeof evaluation.fixture === "string" && evaluation.fixture && !existsSync(resolve(repo, evaluation.fixture))) {
      failures.push(`${where}: fixture "${evaluation.fixture}" does not exist`);
    }
    if (!Array.isArray(evaluation.expectations)) {
      failures.push(`${where}: expectations must be an array`);
      continue;
    }
    for (const expectation of evaluation.expectations) {
      if (!expectationTypes.has(expectation?.type)) failures.push(`${where}: unknown expectation type "${expectation?.type}"`);
      if (typeof expectation?.text !== "string") failures.push(`${where}: expectation text is required`);
      if (expectation?.configuration && !configurations.includes(expectation.configuration)) {
        failures.push(`${where}: unknown configuration "${expectation.configuration}"`);
      }
    }
  }
}

const skillsDir = join(repo, "skills");
const names = existsSync(skillsDir)
  ? readdirSync(skillsDir).filter((name) => statSync(join(skillsDir, name)).isDirectory())
  : [];
if (names.length === 0) failures.push("skills/: no skill directory found");

for (const name of names) {
  const skillFile = join(skillsDir, name, "SKILL.md");
  if (!existsSync(skillFile)) {
    failures.push(`skills/${name}: no SKILL.md`);
    continue;
  }
  const fields = frontmatter(skillFile);
  if (!fields) {
    failures.push(`skills/${name}/SKILL.md: no frontmatter block`);
    continue;
  }
  if (!fields.name) failures.push(`skills/${name}/SKILL.md: frontmatter states no name`);
  else if (fields.name !== name) failures.push(`skills/${name}/SKILL.md: name "${fields.name}" does not match the directory name`);
  if (!fields.description) failures.push(`skills/${name}/SKILL.md: frontmatter states no description`);
  if (fields.stage && !/^tspec-[a-z-]+$/.test(fields.stage)) {
    failures.push(`skills/${name}/SKILL.md: stage "${fields.stage}" is not a full stage key (tspec-<name>)`);
  }
  const suiteFile = join(skillsDir, name, "evals", "evals.json");
  if (existsSync(suiteFile)) validateSuite(name, suiteFile);
}

if (failures.length) {
  for (const failure of failures) console.error(`✗ ${failure}`);
  console.error(`\n${failures.length} finding(s) across ${names.length} skill(s).`);
  process.exit(1);
}
console.log(`✓ ${names.length} skill(s) valid.`);
