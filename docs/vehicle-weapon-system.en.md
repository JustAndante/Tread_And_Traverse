---
layout: default
lang: en
page_kind: reference
title: "Vehicle Weapon System — Guide"
description: "Profile-first setup and practical Vehicle Weapon System tasks"
product: weapon
doc_section: guide
---

# Vehicle Weapon System

Cannons, machine guns, and smoke launchers use one configuration system.
Start with one working gun; add other installations, reticles, and networking
after that first check succeeds.

<div class="task-outcome" markdown="1">
**Result:** the vehicle fires from the intended muzzle, consumes the selected
ammunition, and becomes ready to fire again after reloading.
</div>

## Before you start {#before-you-start}

You need your Actor/Pawn, muzzle meshes/sockets, a projectile class and an
ammunition system. Add `Vehicle Weapon System`; no particular tank or
`BP_Tank_Master` is a plugin dependency.

Connect profiles, aim sources, runtime updates and a shot-request consumer.
The ammo system authorizes shots, consumes ammunition and completes reloads.
`BPC_AmmoSystem` in VehicleCore is an example, not a required implementation.

Screenshots use T‑80 as the labelled primary example. Reuse existing integration
graphs if you choose that example; do not duplicate its update or ammo paths.

<div class="guide-callout" markdown="1">
**Current-version boundary:** the server-side ammo bridge uses the internal
`Report Configured Weapon Trigger Result`, hidden from the Blueprint Palette.
The supplied integration already contains this call. A custom ammo system can
use a C++ adapter; rebuilding that bridge from scratch using only searchable
Palette nodes is not currently supported. The steps below explain profile
setup and the bridge contract, not an entirely Blueprint-only blank-graph workflow.
[Details]({{ '/docs/vehicle-weapon-reference.en.html#shot-approval' | relative_url }}).
</div>

## Quick start

<a id="1-add-the-component"></a>

### 1. Prepare your vehicle {#prepare-vehicle}

Add `Vehicle Weapon System` to your vehicle. Identify yaw/pitch components
(for example `TurretPivot` and `GunPivot`) and create a muzzle socket.
Component name and socket name are separate fields.

For AnimBP-driven motion use the axis group's animation output; for component
motion bind the pivots. [Installation options]({{ '/docs/weapon-installations.en.html' | relative_url }}).

<a id="2-select-one-configuration-source"></a>

### 2. Create and connect profiles {#profiles}

Create Data Assets of the classes below, or duplicate the **T‑80 example**
and replace its bindings. `Tank Variant Profile` is the actual API class/field
name, not a requirement to use a tank.

| Asset / class to create | What to configure |
| --- | --- |
| `DA_VWS_MyVehicle` — Vehicle Weapon System Profile | Turret axes, installations, and muzzle points. |
| `DA_WeaponLoadout_MyVehicle` — Vehicle Weapon Loadout Setup | Weapons, reload, recoil, effects, and sound. |
| `DA_ArmamentProfile_MyVehicle` — Vehicle Armament Profile | `Aiming / Turret Setup` → your VWS copy; `Weapon Loadouts` → your Loadout copy. |
| `DA_TankVariant_MyVehicle` — Tank Variant Profile | Assign your Armament Profile copy. |

Select your `Vehicle Weapon System` component and assign
`Tank Variant Profile = DA_TankVariant_MyVehicle`. Keep
`Use Aiming / Turret Setup From Tank Profile` enabled and both
`Direct Weapon System Profile (Advanced)` and `Direct Armament Profile (Fallback)`
fields empty. Local configuration is a different workflow,
described in the [reference]({{ '/docs/vehicle-weapon-reference.en.html#authoring-path' | relative_url }}).

{% include unreal-shot.html id='t80-weapon-profile' %}

{% include unreal-shot.html id='t80-armament-links' %}

<a id="3-keep-ownership-and-ids-unambiguous"></a>

### 3. Configure one gun and its ammunition {#first-weapon}

Start with `Weapon ID = MainGun`. This shared identifier must match in the
installation, muzzle, Loadout, and Ammo Type. Do not replace it with a mesh name.

1. In `DA_VWS_MyVehicle`, check your yaw/pitch pivots, weapon
   component, and exact muzzle socket name. The installation references its Axis Group.
2. In `DA_WeaponLoadout_MyVehicle`, find `MainGun`. For a conventional gun use
   `Ammo Feed Mode = Chamber / Ready Round`. Set `Reload Duration` and
   `Initial Ammo Type ID`. That ammo type must exist in the next step.
3. Add a type in your ammo system (the example uses `AmmoSystem → Ammo Type Definitions`). For the same
   `Weapon ID + Ammo Type ID` pair, assign `Projectile Class` and a positive
   initial reserve. For example: `MainGun + APFSDS`.
4. Set launch speed in the Projectile Blueprint:
   `Class Defaults → Projectile → Tuning → Initial Speed` in the supplied
   projectile classes. Do not duplicate it in a vehicle profile.

Do not add new MGs or salvos yet. However, **every enabled entry** in the
copied profile must have valid links and assets: do not leave half the example
configured. Other mechanical layouts have a
[separate task page]({{ '/docs/weapon-installations.en.html' | relative_url }}).

{% include unreal-shot.html id='t80-ammo-type' %}

{% include unreal-shot.html id='t80-projectile-speed' %}

<a id="4-initialize-and-connect-runtime"></a>

### 4. Check readiness and input {#initialize-input}

Call `Initialize Vehicle Armament Profile` at startup. Maintain one runtime
path: `Update Weapon Traces And Ballistics` → `Update Vehicle Aim Sources` →
`Update Vehicle Weapon System`. Pass current inputs and Delta Time rather than
recreating mechanical definitions every frame.

On the server, the supplied bridge consumes `On Configured Weapon Trigger Pulse`:
the ammo system accepts/rejects the shot, the internal
`Report Configured Weapon Trigger Result` sends feedback to the scheduler,
and an accepted shot calls `Execute Configured Standard Weapon Shot`
and starts the ammo-system reload.
`Schedule Configured Weapon Reload Completion` takes only `Weapon ID`:
it reads `Reload Duration` from the active Loadout. The ammo system must use
that same duration, not an independently configured time.
`On Configured Weapon Reload Due` must complete reload in the ammo system.
Trigger input alone is insufficient without these consumers.
[Contract and real graph example]({{ '/docs/vehicle-weapon-reference.en.html#shot-approval' | relative_url }}).

Use `Validate Vehicle Weapon System Configuration` and resolve the first
blocking error. An invalid assigned profile disables configured armament as a
whole; the previous profile is not retained as a hidden fallback.
After correcting settings during play, call
`Initialize Vehicle Armament Profile` with `Force Reinitialize`.

For a custom input event, send **both press and release** to
`Request Configured Weapon Trigger State(Weapon ID, Trigger Held)`.
`Single Shot On Press` requires a new press;
`Repeat After Reload While Held` fires again after reloading while held.

<a id="5-verify-in-pie"></a>

### 5. Get the first result in PIE {#verify-first-result}

1. Configuration validation has no blocking errors.
2. A projectile appears at your muzzle and ammunition decreases.
3. After reloading, the next shot works again.
4. Releasing the button stops repeated shots.

Test single-player first. Reticles, additional installations, and networking
are next tasks, not extra systems required for that first shot. Turn debug
drawing off after setup.

## If it does not work {#first-troubleshooting}

| Symptom | Start here |
| --- | --- |
| No shot | Initialization result, matching Weapon ID, and ammo type. |
| Projectile appears in the wrong place | VWS component and muzzle socket bindings. |
| Holding does not repeat fire | Trigger Behavior and press/release input. |
| Validation names another weapon | Check every enabled entry in the copied profile. |

Use [symptom-based troubleshooting]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }})
instead of changing all settings at once.

## Choose the next task

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/weapon-installations.en.html' | relative_url }}"><strong>1. Installation patterns</strong><span>Main, coaxial, independent, parent-mounted, or fixed weapons.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-aiming.en.html' | relative_url }}"><strong>2. Aiming and stabilization</strong><span>Aim sources, axis modes, and mechanical drive.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-ui.en.html' | relative_url }}"><strong>3. Reticle and UI</strong><span>Cached traces, ballistics, and arbitrary Weapon IDs.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-replication.en.html' | relative_url }}"><strong>4. Replication</strong><span>Owning client, authority, simulated proxy, and firing.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-troubleshooting.en.html' | relative_url }}"><strong>Fix a problem</strong><span>Short checks organized by visible symptom.</span></a>
</div>

## How this section is organized

- **Guide** — the first profile-driven turret and weapon.
- **Build the system** — installations, aiming, and UI on separate pages.
- **Run and ship** — a dedicated replication check.
- **Reference** — detailed integration and the curated Blueprint API.

<div class="guide-next" markdown="1">
**Continue in order:** [choose an installation pattern]({{ '/docs/weapon-installations.en.html' | relative_url }}).
</div>
