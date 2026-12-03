# OpenDialogSpec

A format for describing game dialogue — who speaks, what they say, what the player can answer, and
the declarative conditions and effects that tie a conversation to the rest of the game.

| | |
|---|---|
| **Status** | Draft |
| **Version** | `0.1-draft` |
| **Repository** | <https://github.com/msmith-game-dev/OpenDialogSpec> |
| **Licence** | Apache 2.0 |
| **Kinds** | `speaker`, `dialog`, `dialog-node` ([ADR-0004](../adr/0004-cross-specification-references.md)) |

> **This page describes OpenDialogSpec. It does not define it.** The
> [repository](https://github.com/msmith-game-dev/OpenDialogSpec) is authoritative for every rule,
> every field, and the current version. Where this page and the specification disagree, this page is
> the bug.

> ⚠ **`0.1-draft` promises no compatibility between draft versions.** Build on it now only if you
> are willing to fix documents later. Semantic versioning begins at 1.0.

## What it is for

Dialogue is, after quests, the most-rebuilt content format in games, and the one where the game's
other content meets the writer's: a line that only appears once the well is fixed, an answer that
completes a quest objective, a farewell that opens a shop. OpenDialogSpec makes that a document a
validator can check without running the game, and a generator can turn into engine code.

## What it looks like

Illustrative only — the [specification](https://github.com/msmith-game-dev/OpenDialogSpec/blob/main/packages/schema/SPECIFICATION.md)
is authoritative.

```json
{
  "opendialog": "0.1-draft",
  "info": { "title": "Riverwood Dialogue" },
  "speakers": { "hesk": { "name": "Hesk", "title": "Well Keeper" } },
  "dialogs": {
    "hesk-everyday": {
      "speaker": "hesk", "everyday": true, "start": "greet",
      "nodes": {
        "greet": {
          "lines": [ { "text": "The water's low again.", "emotion": "sad" } ],
          "choices": [
            { "text": "I found the Sluice Key.", "when": { "has": { "ref": "item:sluice-key" } },
              "effects": [ { "complete": "quest-objective:wellspring/return-key" } ], "next": "thanks" },
            { "text": "Goodbye." }
          ]
        },
        "thanks": { "lines": [ { "text": "Then the well lives!", "emotion": "happy" } ] }
      }
    }
  }
}
```

## What it decided

Seven founding records in the repository, each argued against Yarn Spinner, Ink and Twine in a
written [prior-art survey](https://github.com/msmith-game-dev/OpenDialogSpec/blob/main/docs/prior-art-survey.md):

- **Conditions and effects are a declarative vocabulary**, not an expression language — portable and
  checkable, at the cost of anything arithmetic.
- **References** to quests and items defer to the family record (ADR-0004 here); a dialogue-only run
  reports them as unchecked.
- **Presentation:** emotion per line is core; portraits, camera, timing and voice are `x-` fields.
- **Localization:** text inline in one declared language; every line and choice has a stable key.
- **A normative execution model**, so two engines play the same document the same way.
- **The generated runner holds no saved state** — the game owns flags, quests and inventory.

It adopted the six family conventions, each in its own record — the third specification to do so.

## What exists today

- The normative JSON Schema, an exports declaration for its kinds, and specification prose with the
  boundary between schema validity and eight semantic rules.
- A conformance corpus (valid, schema-invalid and semantic-invalid cases).
- `@opendialog/core` (pure validator over a catalogue of documents), `@opendialog/cli`
  (`opendialog validate`, `opendialog generate`), and `@opendialog/generators` with a **Unity** target:
  self-contained C#, a dialog catalogue and a runner the game drives through two interfaces.
- A worked example: every dialog in Arcanus Legends, and its generated C#.

## Who uses it

Arcanus Legends (Arctic Flame Games) — its NPC dialogue is the example document,
and moving the game onto the generated runner is its next dialogue milestone.
