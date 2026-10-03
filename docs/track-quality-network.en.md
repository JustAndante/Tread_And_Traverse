---
layout: default
lang: en
page_kind: reference
title: "Track — Quality and Network"
description: "Choose track quality for local, remote, and server copies"
product: track
doc_section: quality-network
---

<p class="doc-breadcrumb">Run and ship</p>

# Quality and network

<div class="task-outcome" markdown="1">
**Result:** Local and remote vehicles use the appropriate visual quality independently.
</div>

## Before you start {#prerequisites}

A working single-player track; multiple vehicles for ownership and distance checks.
[Links and motion]({{ '/docs/track-links-motion.en.html' | relative_url }}).


Track quality is a local visual decision. It should not add replication or make
a dedicated server calculate cosmetic physics.

<a id="choose-a-policy"></a>

## Choose a policy {#quality-selection}

Separate the **quality level** from **how it is selected**.

`Full Physical` calculates the full physical track shape. `Cheap Remote` uses
a simpler, less expensive loop.

Choose a rule in `Quality Selection`:

| Rule | When to use |
| --- | --- |
| `Local Ownership` | Use `Locally Controlled Quality` for your vehicle and `Remote / Near Quality` for the others. |
| `Local Ownership + Distance` | Also change remote-vehicle quality with distance. |
| `Manual` | Keep the value in `Manual / Fallback Quality`. |
| `External` | Your Blueprint supplies quality through `Set External Runtime Quality`. |

Each client makes its own selection. This does not change chassis driving physics.

Example policy for a controlled vehicle and remote copies: `Local Ownership`,
`Locally Controlled Quality = Full Physical`, `Remote / Near Quality = Cheap Remote`.
This setup does not require distance-based switching.

{% include unreal-shot.html id='five-track-quality' %}

## Verify the roles

Start two-player PIE. Temporarily print each Solver's
`Get Effective Runtime Quality` Blueprint-node result on screen or in a log.
Label the vehicles by owner so the rows are unambiguous:

| Viewer | Player 1's vehicle | Player 2's vehicle |
| --- | --- | --- |
| Player 1 window | `Full Physical` | `Cheap Remote` |
| Player 2 window | `Cheap Remote` | `Full Physical` |

The **same vehicle** should have different quality in the two windows. This proves
local selection rather than replicated quality from the owner. Remove the
temporary Print String afterward. A dedicated server should not create visual
links or run the expensive cosmetic solve.

All fields: [Simulation and Runtime]({{ '/docs/track-settings-reference.en.html#simulation-runtime' | relative_url }}).

## If it does not work {#troubleshooting}

If both windows show `Full Physical`, check `Quality Selection` and then
`Remote / Near Quality`. If the owning vehicle gets `Cheap Remote`, check local
Pawn ownership and call `Refresh Runtime Quality Selection` after possession
changes.
[Symptom-based troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Links and motion]({{ '/docs/track-links-motion.en.html' | relative_url }})
[Next: troubleshooting →]({{ '/docs/track-troubleshooting.en.html' | relative_url }})
</div>

