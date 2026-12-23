# technique-skills

Technique skills for the [Tracer Spec Workflow](https://github.com/antora-tracer/tracer-spec).

A technique skill states *how* one workflow stage does its work: a prose standard, test-driven development, a stack practice. The workflow ships none of them, so a project installs the ones it attaches.

## Install

```bash
npx skills add antora-tracer/technique-skills@tdd
```

Then attach it in the project's `tspec.yml`, keyed by the shipped skill that owns the stage:

```yaml
stageSkills:
  tspec-apply-change: [tdd]
```

`npx tspec check --all` reports an attachment that does not resolve, and exits nonzero.

## The contract

An attached skill states how the stage does its work. It allocates no identifier, writes no traceability item, changes no status, and touches no ticket. The stage keeps its transitions, its approval gates, and its graph writes.

## Skills

| Skill | Stages | What it states |
| --- | --- | --- |
| `tdd` | `tspec-apply-change`, `tspec-archive` | Red-green, one behaviour at a time |

A skill attached to several stages declares no `stage:` in its frontmatter. A skill that belongs to exactly one stage may declare `stage: tspec-<name>` — the full stage key, which is what the check compares. A stamp that disagrees with the attachment is reported.

## Layout

```tree
skills/<name>/SKILL.md        # the skill; optional references/, examples/, scripts/
skills/<name>/evals/evals.json
evals/fixtures/<name>/        # fixture projects the scenario suites run against
scripts/validate-skills.js
```

`skills/<name>/` is the container the `skills` CLI walks. Scenario suites and fixtures follow the format the Tracer Spec evaluation runner reads, so a suite here becomes runnable once the runner can be pointed at a checkout other than its own.

## Checks

```bash
node scripts/validate-skills.js
```

Validates each skill's frontmatter, its name against its directory, its `stage:` stamp, and each scenario suite's shape and fixture paths.

## License

MIT.
