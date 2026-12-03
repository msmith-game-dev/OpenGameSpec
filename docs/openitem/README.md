# OpenItemSpec

A format for describing game item content — currencies, item definitions, recipes and loot tables —
independently of any engine.

| | |
|---|---|
| **Status** | Draft |
| **Version** | `0.1-draft` |
| **Repository** | <https://github.com/msmith-game-dev/OpenItemSpec> |
| **Licence** | Apache 2.0 |

> **This page describes OpenItemSpec. It does not define it.** The
> [repository](https://github.com/msmith-game-dev/OpenItemSpec) is authoritative for every rule,
> every field, and the current version. Where this page and the specification disagree, this page is
> the bug.

> ⚠ **`0.1-draft` promises no compatibility between draft versions.** It was written against one
> game, Arcanus Legends, on 2026-12-03, and its founding decisions were accepted without a
> line-by-line review on the owner's instruction to approve now and ask for changes later. Expect a
> second game to find things it got wrong.

## What it is for

Items are the family's shared vocabulary. A quest rewards one, a loot table drops one, a recipe
consumes several, a merchant sells them. In most projects the definitions live in engine assets and
the rules around them — how many levels a weapon has, what a recipe accepts, how a drop is rolled —
live in hand-written code that drifts from the data.

OpenItemSpec makes that content a **document**: diffable in review, valid or invalid without running
the game, and generated into engine code together with the rules that read it.

## What it covers, and what it leaves out

It describes **definitions, never instances** — what a Flame Wand *is*, not the one in a player's
bag. Inventories and saves stay with the game. Stats are an open vocabulary combined by addition
only; percentage and conditional modifiers are deliberately out of scope, as are weight, equip slots
and durability. Recipes and loot tables are part of the format rather than separate specifications,
because they are almost nothing but references to items.

The [specification](https://github.com/msmith-game-dev/OpenItemSpec/blob/main/packages/schema/SPECIFICATION.md)
says exactly what is in; its [decision records](https://github.com/msmith-game-dev/OpenItemSpec/tree/main/docs/adr)
say why, and what each choice costs.

## How it relates to the rest of the family

OpenItemSpec is the first specification written under
[ADR-0004](../adr/0004-cross-specification-references.md), and so its first real test. It defines the
kinds `currency`, `item`, `recipe` and `loot-table` (allocated in [`specs.json`](../specs.json)),
publishes where their ids live, and validates several documents together as one catalogue. A
reference it holds to another specification's entity — a crafting station that belongs to a future
NPC specification, say — is reported as unchecked rather than failing, unless the run is declared
complete.

It adopts the conventions OpenQuestSpec established — JSON with a normative schema, draft
versioning, a self-certified corpus, `x-` extensions, Apache 2.0, DCO — each recorded as its own
decision. That makes it the second adopter the family's
[conventions table](../../ARCHITECTURE.md#shared-conventions-across-specifications) was waiting for,
though no family record ratifies them yet.

## What exists

- A normative JSON Schema, specification prose and a conformance corpus.
- A pure validator core and a command-line tool.
- A Unity generator: self-contained C# with the data and the rules — levels from experience, recipe
  checks, independent loot rolls — compiled in tests and once against Unity 7's own compiler.

None of it is published to npm yet. See the repository's
[`MILESTONES.md`](https://github.com/msmith-game-dev/OpenItemSpec/blob/main/MILESTONES.md) for what
was verified and how.
