---
layout: default
lang: en
page_kind: reference
title: "Weapon — Troubleshooting"
description: "Troubleshoot Vehicle Weapon System by visible symptom"
product: weapon
doc_section: troubleshooting
---

<p class="doc-breadcrumb">Help</p>

# Quick troubleshooting

<div class="task-outcome" markdown="1">
**Result:** identify the first testable cause and change one setting group,
not the entire configuration at once.
</div>

## Before you start {#prerequisites}

Record the plugin version, exact symptom, and reproduction steps. For a
network issue, record the role: server, owner, or observing client.


## Start with the symptom {#symptoms}

| Symptom | Check first |
| --- | --- |
| Runtime is not ready | Tank Variant/Armament links, duplicate IDs, missing bindings, and profile initialization. |
| Held fire does not repeat | Loadout `Trigger Behavior` and `Trigger Held` on both input press and release. |
| Ammo is consumed but no shot or reload follows | The shared `On Configured Weapon Trigger Pulse` route; do not add a second ammo-consumption path. |
| Turret does not move | Axis Group ID, yaw/pitch pivots, axis mode, and runtime call order. |
| Reticle drifts after camera switch | Active aim source and `Aim Target Policy`. |
| Coaxial weapon aims independently | Both installations must reference one Axis Group. |
| UI shows an old point | Runtime update order and cache reads after it. |
| Client sees a different pose | Axis replication, stable IDs, and matching configuration. |

## When the first check is not enough

1. Run `Validate Vehicle Weapon System Configuration`.
2. Fix the first error instead of changing the entire list at once.
3. Find the exact node with plugin-wide search.
4. Compare configured and ready counts after profile initialization.

[Open the Blueprint node reference]({{ '/docs/vehicle-weapon-blueprint-nodes.en.html' | relative_url }}).

If the checks above do not explain a reproducible problem,
[open a structured bug report](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).

{% include unreal-shot.html id='t80-main-trigger' %}

## T‑90 case appears at the wrong time {#t90-ejection-timing}

There are two different delays. In `DA_WeaponLoadout_T90 → MainGun`,
`Ejection Delay` measures shot-to-case-spawn time. In
`BP_T90_Variant → Variant Main Gun Fire`, the first `Delay` starts the animation.
The current values are 2 s and 1 s respectively: the case appears one second
after the animation begins. The second `Delay = 3 s` resets the animation flag;
it does not control case spawning.

{% include unreal-shot.html id='t90-case-timing' %}

{% include unreal-shot.html id='t90-ejection-animation' %}

Reinitializing, changing profiles or deactivating armament cancels pending
delayed ejection. Releasing the fire input normally does not cancel it.

## Verify the change {#verify-fix}

Repeat the same steps and confirm that the original symptom is gone.
If it remains, attach the relevant settings and checks above to your report;
do not mask the issue by changing several parameters together.

<div class="page-nav" markdown="1">
[← Replication]({{ '/docs/weapon-replication.en.html' | relative_url }})
[Detailed integration →]({{ '/docs/vehicle-weapon-reference.en.html' | relative_url }})
</div>

