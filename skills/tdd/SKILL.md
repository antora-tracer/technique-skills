---
name: tdd
description: "Use when implementing or changing behaviour in a project that has, or should have, automated tests: building a feature test-first, fixing a bug with a regression test, or when the user says red-green-refactor, test-first, or write the failing test. Resolves the test seam from the change's requirements and design instead of asking for one, records the verification item at the red step, and runs one test file at a time. Not for exploratory spikes, config-only changes, or wiring with no independent source of truth to assert against."
metadata:
  version: 0.1.0
---

# Test-Driven Development

Red, then green, one behaviour at a time. The failing test is evidence that the test can fail; the passing run is evidence the change works. Neither can be claimed without running something.

This skill states how a stage does its work. It allocates no identifier, writes no traceability item, changes no status, and touches no ticket. The stage keeps its transitions, its approval gates, and its graph writes; items go through `tspec-write-item`.

## The loop

1. **Red.** Write one failing test for one behaviour. Run it. Confirm it fails for the intended reason. A test that passes on the first run proves nothing, and a test that fails for another reason is not yet a test of this behaviour.
2. **Green.** Write the smallest change that makes it pass, and nothing for the test after next.
3. **Next behaviour.** Repeat. One seam, one test, one minimal implementation per cycle.

There is no refactor phase in the loop. Refactoring changes the design, so it changes the design item the stage records, and it belongs with review rather than with the cycle that is trying to reach green.

## The seam comes from the graph, not from a question

A **seam** is the public boundary you observe behaviour at without reaching inside. Tests live at seams.

Do not stop to ask which seam to use. The change already names it:

- the requirements it `addresses` state the behaviours, one obligation each;
- the design item it `records` states the interface those behaviours are reached through.

Read both, state the seam you are taking and the requirement it serves, and start. Ask only when a requirement states no observable behaviour: an obligation with no input, no output, and no observable effect is not testable, and that is a finding about the requirement rather than a question about the seam.

## The school is a choice, and it is yours to state

TDD has more than one school. Pick one deliberately and say which, because the choice decides what a test is allowed to assert.

| School | Tests assert | Use when |
| --- | --- | --- |
| Classicist (default) | State, through real collaborators you own | Almost always; survives refactors |
| London | Interactions with a collaborator you do not own | The collaborator is an external boundary and its protocol is the contract |
| Outside-in | The outermost observable behaviour first, then inward | The entry point is fixed and you are filling in behind it |

Assert on a call only when the collaborator is a boundary you do not own: an external API, the clock, randomness. Never assert that your own module called your own module. That test breaks when you rename a function, though behaviour did not change.

Outside-in is the same loop with the first seam chosen further out. Do not start at a browser or end-to-end seam: those are slow enough that the red-green loop stops paying for itself. Get the behaviour working at a fast seam first, and let the end-to-end test come after.

## Record the verification at the red step

A change records a verification for each requirement it addresses. Write it when you write the test, not after the implementation:

- the requirement the test verifies, as `verifies=REQ-NNN`;
- the test file the item names.

The stage performs the write. State what the item must carry and let the stage record it.

## Run one file, not the suite

Run the test file you just wrote, in the narrowest form the project's runner offers:

```bash
node --test test/<file>.test.js
```

Never run the whole suite to check one behaviour. A full run is slow, it buries the failure you are looking for among unrelated ones, and it tells you nothing the single file did not. Read `package.json` for the script the project already uses and narrow it to the file under test.

## Anti-patterns

- **Implementation-coupled.** The test mocks an internal collaborator, reaches a private method, or verifies through a side channel such as querying the database instead of using the interface. The tell: the test breaks when you refactor, though behaviour did not change.
- **Tautological.** The expected value is computed the way the code computes it, so the test passes by construction. `expect(total(items)).toBe(items.reduce(...))` asserts nothing. Expected values come from an independent source: a known-good literal, a worked example, the requirement.
- **Horizontal slicing.** All the tests first, then all the implementation. Bulk tests verify imagined behaviour, and they commit you to a test structure before you understand the implementation. Work in vertical slices: one test, one implementation, repeat.

## When not to run the loop

Skip it, and say why, when there is no independent source of truth to assert against: config, wiring, glue, type annotations, straight delegation. A test written there restates the implementation, which is the tautological anti-pattern reached from the other direction.

Skip it for an exploratory spike the user names as such. A spike is for learning; delete it afterwards, or drive it properly.
