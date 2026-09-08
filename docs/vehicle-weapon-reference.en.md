---
layout: default
lang: en
page_kind: reference
title: "Vehicle Weapon System — Detailed Reference"
description: "Profiles, loadouts, ammo, firing, HUD, and replication"
product: weapon
doc_section: reference
---

# Vehicle Weapon System: detailed reference

`TurretSystemRuntime` is independent from Track Spline Builder. A vehicle uses
one `Vehicle Weapon System` component for aiming, muzzle traces, ballistics,
firing, effects and optional axis replication.

Use the [short guide]({{ '/docs/vehicle-weapon-system.en.html' | relative_url }})
for the first setup. This page explains where settings live and how to connect your own Pawn. The [Blueprint node reference]({{ '/docs/vehicle-weapon-blueprint-nodes.en.html' | relative_url }})
contains the exact searchable Core and Advanced API names.

## Runtime contract

Connect your Pawn’s Weapon System to ammunition, profiles, aim sources and input;
adding the component alone does not perform that integration. `BP_Tank_Master`
is an example consumer of this contract, not a required parent class.

The normal Blueprint frame has three calls in a fixed order:

1. `Update Weapon Traces And Ballistics`;
2. `Update Vehicle Aim Sources`;
3. `Update Vehicle Weapon System`.

The component caches detailed results. Normal graphs do not rebuild registries,
copy large definition arrays, submit legacy trace samples, or apply pending
axis commands every Tick.

`Set Weapon System Active` enables or disables armament as a whole — for
example, when a vehicle is destroyed or repaired. When inactive, the component skips aim, trace,
ballistic, UI, stabilization, and native replication work even if the owner
continues to call the compact update nodes.

## One owner for every setting

The recommended full vehicle chain is:

```text
Tank Variant Profile
└─ Armament Profile
   ├─ Aiming / Turret Setup (Vehicle Weapon System Profile)
   └─ Weapon Loadouts (Vehicle Weapon Loadout Setup)

Vehicle Ammo System
└─ Ammo Type Definitions
```

| Location | Owns |
| --- | --- |
| Aiming / Turret Setup | axes, installations, muzzle component/socket bindings, traces |
| Weapon Loadout | trigger, feed, cadence, reload, heat, recoil, launcher banks, ejection, effects and audio |
| Ammo Type Definition | projectile class, reserve, prediction settings except launch speed, icon and input |
| Projectile Blueprint | `Initial Speed`, damage, impact/trail and optional sabot |

Projectile speed has one owner: `Initial Speed` on the loaded Projectile Class. In the supplied projectiles,
open `Class Defaults → Projectile → Tuning`. Ballistic prediction reads that value. There is no
second fallback velocity in the vehicle profile.

Smoke is a normal `Weapon ID`. Its launcher geometry and timing belong to the
loadout; its projectile and reserve belong to an Ammo Type. It does not need a
special Smoke profile or compatibility getter.

{% include unreal-shot.html id='t80-tank-profile' %}

<a id="authoring-path"></a>

<a id="choose-one-authoring-path"></a>

## Choose the settings source

With a `Tank Variant Profile` assigned, keep
`Use Aiming / Turret Setup From Tank Profile` enabled. The component imports
axis, installation, and muzzle/trace definitions from the nested profile and
hides the local override arrays.

Turn the toggle off only for a rig whose local arrays must own those three
definition sets. The Tank Variant may still supply loadouts and the rest of the
vehicle configuration. Do not populate both paths as competing production
sources.

`Direct Weapon System Profile (Advanced)` is for direct profile authoring and
compatibility. `Direct Armament Profile (Fallback)` is used only when no Tank
Variant is assigned. Keep both empty on the normal Tank Variant path.

Run `Initialize Vehicle Armament Profile`, then
`Validate Vehicle Weapon System Configuration`. Profile assets and physical
bindings are resolved and cached during initialization. Firing does not load
assets or rescan actor components.

{% include unreal-shot.html id='t80-weapon-profile' %}

## Stable IDs

| Term | Plain-language meaning |
| --- | --- |
| `Axis Group ID` | One mechanical yaw/pitch pair, possibly shared by several weapons. |
| `Weapon ID` | One logical weapon with its own ammunition, cadence and state. |
| `Ammo Type ID` | An ammunition type within a weapon; combine it with Weapon ID for selection. |
| `Weapon Channel` | A selection/fire group containing one or more Weapon IDs, not an axis group. |
| `Loadout` | Firing settings, not a physical component or the live ammunition count. |

Use role IDs that do not depend on one skeletal mesh:

- Axis Group IDs: `MainTurretAxes`, `AuxTurretAxes`, `InTowerMGAxes`;
- Weapon IDs: `MainGun`, `CoaxMG`, `InTowerMG`, `Smoke`;
- Ammo Type IDs: `APFSDS`, `HE`, `HEAT`, `Default`.

The same Weapon ID connects its installation, muzzle, loadout, ammo types, HUD
queries, and optional selectable channel. Component, bone, and socket names are
model-specific bindings and may differ between vehicles.

Weapon IDs do not define mechanics. For example, saved `CoaxMG` in T‑80
binds a separate commander installation. Coaxial weapons must share an Axis Group.
See the [binding example]({{ '/docs/weapon-installations.en.html#supplied-tanks' | relative_url }}).

<a id="installations"></a>

## Installation patterns

### Main gun plus coaxial MG

- one shared axis group, normally `MainTurretAxes`;
- separate `MainGun` and `CoaxMG` installations;
- one muzzle entry per weapon, even when both use the same component.

They share the physical pose but retain independent traces, ammo, cadence,
heat, presentation, and HUD state.

{% include unreal-shot.html id='t80-main-muzzle' %}

### Independent commander turret

Create a separate Axis Group with its own yaw/pitch pivots and commander aim
source. Bind the commander weapon and muzzle to that group.

{% include unreal-shot.html id='t80-commander-axes' %}

### Parent-mounted or pitch-only MG

Use `Parent Mounted (Limited Cone)` when both planes are mechanically limited
relative to a parent. Disable the unused drive plane for a pitch-only or
yaw-only mount. Parallax between a separate muzzle and the main gun is normal.

### Fixed weapon

Disable `Weapon Is Aimed By An Axis Group` and keep a valid muzzle definition. A fixed weapon
still uses the same loadout, trigger, ammo, presentation, and HUD APIs.

There is no fixed weapon count. Add one installation, muzzle, and loadout per
new Weapon ID instead of extending the C++ or master Blueprint API.

## Loadout, ammo, and firing

### Fire mode and reload {#fire-reload}

Typical feed and trigger combinations:

| Weapon | Feed | Trigger behavior |
| --- | --- | --- |
| Main gun | `Chamber / Ready Round` | `Single Shot On Press` or `Repeat After Reload While Held` |
| MG/autocannon | `Magazine / Belt` | `Automatic While Held` |
| Smoke launcher | `Round Bank / Launcher Bank` | single or automatic while held |

Set `Initial Ammo Type ID`, ready capacity, `Time Between Shots`, and
`Reload Duration` in the loadout.

{% include unreal-shot.html id='t80-main-trigger' %}

### Shot approval and ammunition {#shot-approval}

**Internal bridge, not a Palette recipe.** The current API marks
`ReportConfiguredWeaponTriggerResult` as `BlueprintInternalUseOnly`.
It therefore appears in the authored master screenshot but cannot be added
through search in a new graph. Retain the supplied bridge; a custom ammo
implementation needs a C++ adapter calling this function after authoritative
validation. The component does not depend on `BP_Tank_Master`; the limitation
is building a new ammo bridge using only the public Blueprint Palette.

Send press and release through
`Request Configured Weapon Trigger State(Weapon ID, Trigger Held)`. In the
supplied master, `On Configured Weapon Trigger Pulse` asks `BPC_AmmoSystem`
to run `Try Fire Weapon`, reports the result to Weapon System, and calls
`Execute Configured Standard Weapon Shot` only for an accepted shot. That node
handles the projectile or launcher bank, recoil, effects and audio; it does not
consume ammunition itself. The master starts the reload and schedules its
completion; `On Configured Weapon Reload Due` calls `Complete Weapon Reload`
and synchronizes ammunition. Keep this existing route; do not add a second
fire or reload Timeline.

`Schedule Configured Weapon Reload Completion` has no duration pin:
it takes only Weapon ID and reads `Reload Duration` from the Loadout.
Do not configure a different duration for the corresponding ammo reload.

{% include unreal-shot.html id='master-trigger-approval' %}

{% include unreal-shot.html id='master-reload-completion' %}

`Blueprint Custom` is for your own shot implementation. That Blueprint fires
on the server and plays configured effects only after the shot succeeds.

### MG heat {#heat}

Enable `Use Heat / Overheat` only for weapons that need it. Heat, cooling and
overheat lockout do not replace magazine reloading.

{% include unreal-shot.html id='t80-mg-heat' %}

### Smoke salvos {#smoke-banks}

Each entry in `Smoke → Launcher Banks` is one salvo with its own socket list.
Choose `Automatic While Held` and set `Time Between Shots` to repeat salvos
from held input. One press is enough while ready salvos remain; releasing the
input stops repetition.

{% include unreal-shot.html id='t80-smoke-banks' %}

### Selectable weapon channels {#weapon-channels}

Selectable groups use `Set Active Weapon Channel`,
`Set Weapon Channel Active`, `Set Active Weapon Channels`, or
`Cycle Weapon Channel`. `Request Weapon Channel Trigger State` applies one
press/release to every weapon assigned to the selected channel.

{% include unreal-shot.html id='t80-weapon-channels' %}

### Recoil and effects {#shot-effects}

`Vehicle Body Recoil Strength` is the per-weapon physical kick applied to the
vehicle body; zero disables it. Sound, muzzle flash and camera shake are in
`Effects & Audio`. They are separate effects, not reload-mechanism settings.

{% include unreal-shot.html id='t80-shot-presentation' %}

Case-spawn and animation delays are explained using the
[actual T‑90 example]({{ '/docs/weapon-troubleshooting.en.html#t90-ejection-timing' | relative_url }}).

<a id="aiming-stabilization"></a>

## Aiming and stabilization

`Update Vehicle Aim Sources` prepares the configured External, Gunner,
Commander, and auxiliary aim sources. Call
`Configure Weapon Axis Aim And Stabilization` when the camera/weapon mode
or stabilization setting changes in your own Pawn. The supplied
`BP_Tank_Master → EventTick` already resolves and configures these channels
before the weapon update; do not add a second route. Configuration assets and
definition arrays do not need rebuilding every Tick.

For manual player drive, call `Submit Manual Weapon Axis Input` from the input
event. Keep yaw-only and pitch-only input on separate lanes. The values arm the
corresponding mechanical plane; they are not added as an angle or as a second
stabilization correction.

An AnimBP or Control Rig may consume `Get Configured Axis Group Rotations`, but
only one system should write a given physical pivot. Do not layer a second hull
rotation compensation over the component's world stabilization.

{% include unreal-shot.html id='t80-anim-axis-consumer' %}

<a id="ui-frame"></a>

## HUD and reticles

Widgets read the coherent cache and never run their own muzzle trace or
ballistic simulation.

- `Get Weapon HUD Screen Data` — complete screen data for one Weapon ID;
- `Get Weapon Muzzle Trace HUD Data` — that weapon's physical muzzle trace;
- `Get Weapon Ballistic Aim HUD Data` — its ballistic aim solution;
- `Get Aim Source HUD State` — any configured camera, sight, or AI source;
- `Get Active View Aim HUD Screen Data` — the currently selected view source;
- `Get Vehicle Weapon HUD Snapshot` — a scalable snapshot for any weapon count.

Use `Refresh Vehicle Weapon HUD Cache (Advanced)` only for an explicit custom
Player Controller, projection mode, or independent UI schedule.

{% include unreal-shot.html id='master-hud-screen-data' %}

## Performance rules

- enable continuous traces only for weapons or HUD elements that need them;
- keep debug drawing off outside setup;
- do not scan components or load assets on the fire path;
- do not poll reload/replenishment or inactive heat state in a second Blueprint
  Tick when the configured runtime already owns those states;
- gate vehicle-specific camera/UI preparation with
  `Should Evaluate Local Weapon Runtime` on proxies.

## Replication

Native axis replication is enabled by `Enable Optimized Axis Replication` on
the component.
`Set Optimized Turret Replication Enabled` changes this at runtime when needed.
Do not run a second rotation RPC path for the same axes.

First check [Actor replication and network ownership]({{ '/docs/weapon-replication.en.html#network-prerequisites' | relative_url }}).

Verify in this order:

1. single-player;
2. owning client and authority copy on a listen server;
3. the other player's simulated proxy;
4. dedicated server when the project supports it.

Stable Axis Group and Weapon IDs must match on every copy. Authority reapplies
mechanical limits; proxies receive physical pose without evaluating the local
camera runtime. Authoritative firing uses the server's current physical muzzle
socket rather than a client-provided projectile transform.

## Final preflight

- all referenced profiles validate and every configured binding resolves;
- main gun, every MG, smoke, ammo selection, reload, heat, replenish, recoil,
  ejection, effects, and audio work independently per Weapon ID;
- projectile flight and ballistic marker use the same class speed;
- held-fire behavior survives reload and sequential launcher banks;
- no duplicate FX, RPC spam, Blueprint runtime errors, or debug draw remains;
- listen server plus one client completes the same firing and axis checks.

<div class="page-nav" markdown="1">
[← Guide]({{ '/docs/vehicle-weapon-system.en.html' | relative_url }})
[Blueprint nodes →]({{ '/docs/vehicle-weapon-blueprint-nodes.en.html' | relative_url }})
</div>
