---
layout: default
lang: en
page_kind: reference
title: "Weapon — Reticle and UI"
description: "Connect cached aiming points to the user interface"
product: weapon
doc_section: ui
---

<p class="doc-breadcrumb">Build the system · Step 3 of 3</p>

# Reticle and UI

<div class="task-outcome" markdown="1">
**Result:** The reticle displays cached data for the intended weapon without recalculating it in the widget.
</div>

## Before you start {#prerequisites}

Working aiming, a known Weapon ID, and your local UMG widget.
[Aiming]({{ '/docs/weapon-aiming.en.html' | relative_url }}).


UI should read the prepared runtime cache. Do not start a second trace or
ballistic calculation from a widget.

## Connect the widget {#connect-widget}

Connect your widget to the intended vehicle's system; no specific UI Blueprint
is required. The screenshot shows one consumer example in `BP_UI_Base`.

1. Use `Find Vehicle Weapon System` for the intended vehicle. Cache that
   reference and refresh it when the controlled vehicle changes.
2. After the Weapon System update, request the chosen `Weapon ID` through
   `Get Weapon HUD Screen Data`.
3. Pass the returned screen points and availability flags to your UMG widget.
   Do not present a marker as valid when its corresponding data is unavailable.

## Use prepared data

- `Get Weapon HUD Screen Data` — complete screen data for one Weapon ID;
- `Get Weapon Muzzle Trace HUD Data` — that weapon's physical muzzle trace;
- `Get Weapon Ballistic Aim HUD Data` — its ballistic point;
- `Get Vehicle Weapon HUD Snapshot` — a scalable all-weapon snapshot;
- `Find Vehicle Weapon System` — component lookup without a hard reference.

`Refresh Vehicle Weapon HUD Cache (Advanced)` is only needed by a project with
an explicit Player Controller or an independent UI schedule.

{% include unreal-shot.html id='master-hud-screen-data' %}

## Verify

1. Runtime updates before the UI cache is read.
2. Camera switching changes the source instead of creating another trace path.
3. The widget does not break large runtime structs every Tick.
4. A simulated proxy does not use the owner's local camera.

Details: [Modular UI Frame]({{ '/docs/vehicle-weapon-reference.en.html#ui-frame' | relative_url }}).

## If it does not work {#troubleshooting}

If the point is stale, check update order and the selected Weapon ID.
[Symptom-based troubleshooting]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Aiming]({{ '/docs/weapon-aiming.en.html' | relative_url }})
[Next: replication →]({{ '/docs/weapon-replication.en.html' | relative_url }})
</div>

