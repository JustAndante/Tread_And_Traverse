---
layout: default
lang: en
page_kind: reference
title: "Weapon — Aiming and Stabilization"
description: "Configure target sources, axis modes, and mechanical drive"
product: weapon
doc_section: aiming
---

<p class="doc-breadcrumb">Build the system · Step 2 of 3</p>

# Aiming and stabilization

<div class="task-outcome" markdown="1">
**Result:** The weapon follows its selected target while respecting mechanical limits.
</div>

## Before you start {#prerequisites}

An installation with assigned axes, a working muzzle, and an aim source such as a camera or your targeting logic.
[Installation patterns]({{ '/docs/weapon-installations.en.html' | relative_url }}).


Choose which camera or target drives each axis. The main and commander turrets
can follow different sources.

## Normal order

1. Refresh traces/ballistics through `Update Weapon Traces And Ballistics`.
2. Submit your camera/target sources to `Update Vehicle Aim Sources`.
3. When the mode changes, set axis groups and stabilization with
   `Configure Weapon Axis Aim And Stabilization`.
4. Call `Update Vehicle Weapon System` with current Delta Time.

`Submit Manual Weapon Axis Input` identifies axes with manual input; it does
not add an angle itself. The selected target sets direction.
Submit yaw and pitch separately: `(YawDelta, 0)` and `(0, PitchDelta)`.

Do not recreate axis definitions every frame. Mechanical settings stay in VWS;
changing cameras and input stay in the vehicle graph.

{% include unreal-shot.html id='t80-main-axes' %}

{% include unreal-shot.html id='t80-main-limits' %}

{% include unreal-shot.html id='master-aim-axis-update' %}

## Verify

- each physical axis moves only in its allowed direction;
- mechanical limits survive camera changes;
- stabilization is not applied a second time in Blueprint;
- coaxial installations share one physical pose.

Details: [Aiming and Stabilization]({{ '/docs/vehicle-weapon-reference.en.html#aiming-stabilization' | relative_url }}).

## If it does not work {#troubleshooting}

Check the aim source and axis owner first; do not change sensitivity and limits together.
[Symptom-based troubleshooting]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Installation patterns]({{ '/docs/weapon-installations.en.html' | relative_url }})
[Next: reticle and UI →]({{ '/docs/weapon-ui.en.html' | relative_url }})
</div>

