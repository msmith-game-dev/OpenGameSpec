# OpenNPCSpec

A format for describing game NPCs — who they are, the services they offer, where they live, and where
they are at each hour of the day.

| | |
|---|---|
| **Status** | Draft |
| **Version** | `0.1-draft` |
| **Repository** | <https://github.com/msmith-game-dev/OpenNPCSpec> |
| **Licence** | Apache 2.0 |
| **Kinds** | `npc`, `npc-service`, `place` ([ADR-0004](../adr/0004-cross-specification-references.md)) |

> **This page describes OpenNPCSpec. It does not define it.** The repository is authoritative for
> every rule, every field, and the current version. Where this page and the specification disagree,
> this page is the bug.

> ⚠ **`0.1-draft` promises no compatibility between draft versions.** Semantic versioning begins at
> 1.0.

## What it is for

An NPC is what the rest of a game's content points at: the speaker of a dialogue line, the target of
a quest step, the person behind a shop. Their daily routine is content designers tune constantly, and
it usually lives in engine assets nobody can diff. OpenNPCSpec makes it a document: identity,
services, places and schedules, validated without running the game, generated into engine code.

## What it looks like

Illustrative only — the specification is authoritative.

```json
{
  "opennpc": "0.1-draft",
  "info": { "title": "Riverwood NPCs" },
  "places": { "counter": { "anchor": "x-arcanus-anchor:merchant-house/station" }, "pool": {}, "house": {} },
  "npcs": {
    "penny": {
      "name": "Penny", "title": "Merchant", "speaker": "speaker:penny",
      "services": { "shop": { "type": "merchant", "station": "counter", "provides": ["item:health-potion"] } },
      "schedule": {
        "fallback": "house",
        "blocks": [
          { "from": 8,  "activity": "work",    "place": "counter" },
          { "from": 12, "activity": "meeting", "place": "pool" },
          { "from": 23, "activity": "sleep",   "place": "house", "interruptible": false }
        ]
      }
    }
  }
}
```

## What it decided

Six founding records in the repository:

- **Scope:** identity, services, places and schedules — not behaviour, AI, stock or what an NPC says.
- **Places are opaque ids** the game resolves; the format never holds coordinates.
- **Services** are keyed per NPC with an open type vocabulary, and point at what they offer
  (`recipe:`, `item:`) with family references.
- **Schedules** are blocks by start hour that wrap past midnight, with five activities and an
  `interruptible` flag; generated code answers "which block applies now" as a pure function.
- It adopted the six family conventions (the fourth specification to do so) and the family's
  reference record by deferral.

## What exists today

The normative schema, an exports declaration, specification prose, a conformance corpus,
`@opennpc/core`, `@opennpc/cli`, and `@opennpc/generators` with a self-contained **Unity** target.
A worked example holds Arcanus Legends' village NPCs.

**The repository is local only** as of 2026-12-03: the URL above is where it will be published once
the project owner approves a public repository.

## Who uses it

Arcanus Legends (Arctic Flame Games) — its village NPCs are the example document; moving the game's
NPC data onto the generated code is its *NPCs & Dialog from the Specs* milestone.
