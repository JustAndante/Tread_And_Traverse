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

## Choose a policy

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

{% include unreal-shot.html id='t80-track-quality' %}

## Verify the roles

1. The local vehicle uses the intended full quality.
2. A remote vehicle switches independently of its owner.
3. Cosmetic quality is not replicated.
4. A dedicated server creates no visual links and runs no expensive solve.

All fields: [Simulation and Runtime]({{ '/docs/track-settings-reference.en.html#simulation-runtime' | relative_url }}).

## If it does not work {#troubleshooting}

Check the quality policy and vehicle role before changing spline-physics settings.
[Symptom-based troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Links and motion]({{ '/docs/track-links-motion.en.html' | relative_url }})
[Next: troubleshooting →]({{ '/docs/track-troubleshooting.en.html' | relative_url }})
</div>

