# ADR-0004: Reference another specification's entities by kind-qualified id, resolved across a catalogue

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided:** 2026-12-03, by the project owner (the Patron), through the Guild Hall
- **Deciders:** Project owner (@msmith-game-dev)
- **Driven by:** Arcanus Legends — its quest document today, and the village design that needs items,
  dialogue, NPC services and loot to point at each other (listed under *Context*)

## Context

The family's thesis is that a quest, a dialogue line and an item are separate formats that still
describe **one game**. That only holds if a document in one specification can name an entity defined
in another, and if a tool can tell whether that name means anything. Today nothing says how.

The initiative backlog warned that this decision should be *pulled by a second real specification,
not guessed at from one*. That has not happened: OpenItemSpec and OpenDialogSpec are scaffolds with no
schema. What pulls instead is a real game whose content already crosses the boundaries. That is
weaker evidence than the warning asked for, and it is why the decision below constrains other
specifications as little as it can — kinds, ids-in-keyed-maps and an exports declaration, nothing
about their structure.

### What OpenQuestSpec does today

`0.1-draft` has exactly one kind of reference it understands: `requires`, which names objectives **in
the same quest** (SEM-1). Everything else is an opaque string in `params`, which OpenQuestSpec
deliberately does not interpret yet (its ADR-0012). The specification also reserves every delimiter
character in ids "so a qualified form can be added later without breaking anything" — the room this
record uses.

### What Arcanus Legends needs

Arcanus generates all of its quest code from one OpenQuestSpec document
(`content/quests/arcanus.quests.json`, pinned to OpenQuestSpec `2a2c011`). Its village design
(`docs/game_design/living_village.md`, 2026-12-03) adds an economy, NPC services, schedules and two
new NPCs. Every arrow below is a reference from one kind of content to another; the left column is
the document that holds the reference.

| # | From | To | Arcanus today | Owning specification of the target |
|---|---|---|---|---|
| N1 | quest objective (`collect`) | item | `"params": { "item": "spellbook" }`; next: Fire I cores, the Sluice Key | OpenItemSpec (no schema yet) |
| N2 | quest reward | item, currency, building rune | none authored; the Forge and Well House runes are rewards in the design | OpenItemSpec / none |
| N3 | dialogue effect | quest, quest objective | Hesk's dialogue starts the Wellspring quest line; talking completes a `talk` objective | OpenQuestSpec |
| N4 | dialogue condition | item, quest state | "has the Sluice Key", "Wellspring quest done" | OpenItemSpec, OpenQuestSpec |
| N5 | NPC service | recipe set, shop stock | Ysolde's Forge crafts every wand tier; Penny sells potions and T1 bases; Willow brews tonics | none (no craft or NPC specification) |
| N6 | loot table | item | Imp → Fire I 100%, Fire Wood 10%; Matriarch → Crown Crystal; chests | OpenItemSpec or an unstarted OpenLootSpec |
| N7 | wand recipe | item (material) | Basic/Fire wand recipes consume material items | none (OpenCraftSpec is an idea) |
| N8 | quest objective | game-only content | `spellModule: "ProjectileShape"`, `target: "eldros"`, `location: "library.eldros-room"`, NPC `zone2hesk` | none, and possibly never |

Three things fall out of that table, and each constrains the decision:

1. **Most targets have no owner yet.** N5–N8 point at kinds no specification defines, and some never
   will (a spell module is Arcanus's own design). A reference scheme that only works between two
   existing specifications would leave most of the table as opaque strings forever.
2. **Owners move.** Loot (N6) could live in OpenItemSpec or in a separate loot specification; recipes
   (N7) could be items or crafting. A reference that names the *owning specification* breaks when the
   family decides the other way.
3. **The game stores ids, not documents.** Arcanus saves quest progress as quest and objective id
   strings. Whatever a reference looks like on disk, the runtime value is a string id, and renaming a
   shipped id loses progress.

## Decision

### 1. Entities have a kind; a reference names a kind and an id

Every entity a specification lets other documents point at has a **kind**: a short kebab-case name
such as `quest`, `quest-objective` or `item`. Each kind is defined by exactly one specification, and
kind names are **allocated family-wide** so two specifications can never define the same kind. A kind
name, once allocated, is never reused or renamed.

The reference grammar is a **JSON string**:

```
reference  = [ kind ":" ] id-path
kind       = family kind  (kebab-case, allocated here)  |  "x-" vendor kind  (e.g. x-arcanus-npc)
id-path    = id *( "/" id )            ; a nested entity names its parents: quest-id/objective-id
```

- **Typed slot** — a field whose schema says what kind it holds (a future `collect` objective's
  `params.item`, a loot entry's item): the value is the **bare id**, `"spellbook"`. The kind comes
  from the field.
- **Open slot** — a field that may hold several kinds or is not yet typed (OpenQuestSpec `params` on
  a custom type, a dialogue effect that may grant an item or start a quest): the value is
  **qualified**, `"item:spellbook"`, `"quest-objective:tutorial-1/open-chest"`.
- **Unqualified strings in open slots stay opaque.** `"library.eldros-room"` remains host data that no
  family tool interprets — every `0.1-draft` document stays valid and means what it meant.
- **Vendor kinds** (`x-<vendor>-<kind>:`) let a project name its own content (N5–N8 today:
  `x-arcanus-npc:zone2hesk`, `x-arcanus-spell-module:ProjectileShape`). Family tools never resolve
  them; a project may. Their ids are opaque — only family kinds' ids follow a specification's id
  grammar.

### 2. References are version-free; specifications and toolchains are pinned, not references

A reference carries **no specification version**. What a reference depends on is the kind name and
the id grammar, and this record fixes both at family level: changing either is a new family ADR, not
a specification release. Each document still declares its own specification version (OpenQuestSpec's
root `"openquest": "0.1-draft"`), and is validated against that version alone.

Pinning *content* — which item document a quest was written against — is the project's concern, done
the way Arcanus already pins OpenQuestSpec: by pinning the toolchain commit and keeping its documents
in its own repository.

### 3. Identity is per kind across a catalogue, not per file

A **catalogue** is the set of documents a tool is given in one run — for Arcanus, its quest document
and (later) its item and dialogue documents. A document's specification is identified by its version
root field, which is named after its registry id (`openquest`, `openitem`, `opendialog`).

- An id is unique **per kind across the catalogue**. The same `item` id in two item documents is an
  error. This is also the definition OpenQuestSpec needs to generate several quest documents into one
  catalogue.
- References never name a file or a JSON path. Moving an item between documents breaks nothing.

### 4. Each specification publishes where its ids live

Each specification ships, beside its schema, a small machine-readable **exports declaration**: for
each kind it defines, the keyed map(s) holding those entities, per specification version. (For
OpenQuestSpec `0.1-draft`: `quest` → the keys of `/quests`; `quest-objective` → the keys of
`/quests/{quest}/objectives`.) It has zero dependencies, like the schema. This is what lets a quest
tool index an item document without understanding the item format, and it is why the family's
id-keyed-map habit (OpenQuestSpec ADR-0011) becomes a requirement for any entity that can be
referenced.

### 5. Validation is layered, and a missing document is not an error

Two existing layers stay as they are: **structural** (the schema) and **semantic** (rules inside one
document). This record adds a third:

**Layer 3 — cross-document.** A reference to a family kind resolves to an entity of that kind in the
catalogue.

| Situation | Behaviour every family validator follows |
|---|---|
| A single document, no catalogue | Check the reference **grammar** only. Never fail because another document is absent. |
| Catalogue holds documents defining the kind, id not found | **Error** — a dangling reference. |
| Catalogue holds no document defining the kind | **Unchecked, not an error.** Reported as a count of unchecked references, exit status unaffected. |
| A *closed* run (the tool's flag for "this catalogue is complete") | Unchecked references become errors. |
| A document whose specification or version the tool has no exports for | Not indexed; its kinds count as absent (unchecked), with the reason reported. |
| Vendor kind (`x-…`) or unqualified open-slot string | Never resolved by family tools. |

Open by default because a quest author must be able to validate a quest before the item document
exists, and because a tool that understands only one specification must still be useful. Closed on
request because a game's CI wants the opposite guarantee. Flag names are each CLI's choice; the
behaviour is not.

### 6. Generators emit foreign references as kind + id strings, never as another generator's symbols

A generator emits **typed constants for the ids its own specification defines** (OpenQuestSpec's
Unity output already emits `Tutorial_1Quest.Id` and `OpenChestObjective`). A reference to another
specification's entity is emitted as **data: the kind and the id as strings** (in C#, something like
`new EntityRef("item", "spellbook")`), never as a symbol from the other specification's generated
code.

Each specification's generated code therefore compiles alone, at its own version, with nothing else
generated — the property OpenQuestSpec ADR-0008 relies on. The cross-document check happens at
validation (Layer 3), not at compile time. Game code that wants typed item ids gets them from the
item generator's own constants.

### 7. Shipped ids are permanent

Because saves and references both store ids, renaming a shipped id of a referenceable kind is a
breaking content change for the project — the same rule Arcanus already follows for quest ids. The
family recommends specifications say so in their prose; it is not something a validator can check.

## Alternatives considered

### Keep opaque strings, and let each game resolve them (status quo)

Zero cost and no migration. Rejected because it makes cross-document validation impossible: nothing
can tell `"spellbock"` from `"spellbook"` until the game runs, which is the failure OpenQuestSpec
ADR-0006 exists to prevent inside one document. It also makes the family three formats sharing a
prefix. Kept as the meaning of an *unqualified* open-slot string, so nobody is forced off it.

### JSON Reference / URI with a file and pointer (`"items.json#/items/spellbook"`)

Precise, standard, and resolvable by generic tooling. Rejected because it binds a reference to a file
name and to the target specification's document structure: splitting an item document, or
OpenItemSpec moving items under another key in its next draft, breaks every quest. It is also easily
confused with schema `$ref`, which validators resolve. N2 and N6 in the table would break the first
time Arcanus reorganised its items.

### Name the owning specification (`"openitem:spellbook"`, `urn:opengamespec:openitem:…`)

Unambiguous and needs no kind allocation. Rejected because owners move: if loot tables (N6) leave
OpenItemSpec for a loot specification, every loot reference changes, although the entity did not.
Kinds decouple *what* is referenced from *which repository* defines it. The cost is a family-level
allocation table that has to be maintained.

### A reference object (`{ "kind": "item", "id": "spellbook" }`)

Validatable by a stock JSON Schema validator, with no string parsing. A strong contender. Rejected
because in typed slots the kind is redundant, the runtime value Arcanus stores is a string anyway,
and an object would make every reference in OpenQuestSpec's `params` a structural change rather than
a value convention. The cost of the string form: the grammar is parsed by tools rather than checked by
the schema (the schema can still check it with a `pattern`), and an unqualified host string that
happens to contain a colon reads as qualified — host ids with colons must be written as vendor kinds.

### Declare referenced versions per document (`"references": { "openitem": "0.1-draft" }`)

Tells a validator which item format the author expected. Rejected because, with version-free kinds
and ids, the declaration adds nothing a validator can act on except refusing to run — and it is a
third place to update on every release, beside the document version and the toolchain pin.
Revisit if a specification ever needs to change what an id means between versions.

### Generators emit typed cross-specification symbols (`OpenItem.Items.Spellbook` inside quest code)

The most type-safe option: a renamed item breaks the build. Rejected because it couples generator
versions and makes quest code uncompilable until item code is generated, by a compatible generator
version, into a known namespace — against OpenQuestSpec ADR-0008. The same guarantee is available one
step earlier from a closed Layer 3 validation in CI.

## Consequences

**Positive**

- Every reference in Arcanus's table (N1–N8) has a form today, including the targets nobody owns
  (vendor kinds), and moves to a family kind by changing a prefix when an owner appears.
- No `0.1-draft` document becomes invalid, and nothing in OpenQuestSpec's schema has to change for
  this record to be adopted.
- OpenItemSpec and OpenDialogSpec are unblocked: they know they must name their kinds, key their
  entities by id, and publish an exports declaration — and nothing else about their structure is
  constrained.
- Validation is useful with one specification installed and strict when a project asks for it.
- Generated code stays self-contained per specification.

**Negative**

- **The family gains a registry it must maintain**: kind names, allocated here, defined elsewhere.
  It is a second deliberate duplication beside `status`/`version` in `docs/specs.json`, and it can be
  wrong in the same silent way.
- **Two forms of the same reference** (bare in typed slots, qualified in open slots) is a real
  learning cost, and authors will qualify where they need not or forget where they must. Tools
  should accept a redundant qualifier that matches the slot's kind.
- **Open-by-default validation can hide a missing document.** A project that forgets to pass its item
  document gets "12 unchecked" and exit 0. Only the closed mode catches it, and someone has to turn it
  on.
- **Moving a vendor kind to a family kind is a content migration** (`x-arcanus-npc:` → a dialogue
  specification's speaker kind). Arcanus will pay it once per kind.
- **Cross-specification changes stay non-atomic** (ADR-0001's standing cost): adopting this record is
  one change per specification repository, with a window in which they disagree.
- The exports declaration is a new artifact per specification and per version, and a resolver is new
  code; the first one will live in OpenQuestSpec's pure core until a second specification makes a
  shared package worthwhile.

**Follow-up (on acceptance)**

- Allocate kinds in `docs/specs.json` (a `kinds` list per entry: `quest`, `quest-objective` for
  OpenQuestSpec) and teach `scripts/validate-registry.mjs` to reject a kind allocated twice.
- **OpenQuestSpec:** publish the exports declaration; accept the reference grammar in open `params`;
  implement Layer 3 and the open/closed behaviour in `core` and `cli`; emit references as kind + id in
  the Unity generator; define identity across several documents (unblocks its multi-document idea).
- **OpenItemSpec:** define `item` (and any other kinds) with id-keyed maps and an exports declaration
  in its first schema; decide whether loot tables are its own kind or another specification's.
- **OpenDialogSpec:** record that it adopts this record instead of its own cross-reference ADR; its
  effects and conditions are open slots (qualified references).
- **Arcanus Legends:** keep N8 as unqualified strings until it wants them checked; adopt `item` when
  OpenItemSpec ships; run closed validation in its CI once a second document exists.
- Promote *A single reference syntax* and *Cross-spec validation* in `docs/idea-backlog.md` to this
  record when it is accepted.

## Review notes

Accepted 2026-12-03 by the project owner, who approved the record as written and reserved the right
to ask for changes once it has been used ("approve; worst case I will ask for changes after"). The
decision was not contested. Recorded honestly, because it bears on how much weight the record can
carry: **no line-by-line review changed the text before acceptance.** The first real test is
OpenItemSpec's 0.1-draft, written straight after acceptance — the first specification to define
kinds under this record. Anything it finds wrong is a new record that supersedes this one, not an
edit here.

What acceptance did, in the same change:

- **Kinds allocated** in `docs/specs.json`: `quest` and `quest-objective` to OpenQuestSpec. A kind
  is allocated to a specification when its schema defines it, not before — a scaffolded
  specification has no schema to define a kind in. `scripts/validate-registry.mjs` rejects a kind
  allocated twice, a kind that is not kebab-case, a family kind using the vendor prefix `x-`, and
  kinds on a specification with no version.
- **Rules moved** into `ARCHITECTURE.md` (*Cross-specification references*), stated prescriptively.
- **Adoption tracked** in OpenQuestSpec's `MILESTONES.md` (*Adopt cross-specification references*,
  now unblocked). The registry check is the only family code this record asks for; resolvers belong
  to each specification's toolchain (Follow-up above).

Two points the first adopters should watch, left open on purpose:

- **Allocation order.** A kind is allocated when the defining schema ships. Two specifications
  drafting in parallel could both want `npc`; the first registry commit wins. Cheap at three
  specifications; revisit if contention appears.
- **Redundant qualifiers.** The record says tools *should* accept `item:spellbook` in a typed `item`
  slot. The first two validators must agree on that, or authors learn two dialects.
