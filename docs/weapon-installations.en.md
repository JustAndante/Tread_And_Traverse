---
layout: default
lang: en
page_kind: reference
title: "Weapon — Installation Patterns"
description: "Configure main, coaxial, independent, and fixed weapons"
product: weapon
doc_section: installations
---

<p class="doc-breadcrumb">Build the system · Step 1 of 3</p>

# Installation patterns

<div class="task-outcome" markdown="1">
**Result:** Your installation uses the intended axes and its own muzzle.
</div>

## Before you start {#prerequisites}

A working profile setup from Quick start; exact component and socket names.
[Quick start]({{ '/docs/vehicle-weapon-system.en.html' | relative_url }}).


Choose the mechanical pattern first. It determines whether the weapon needs its
own axis group and which muzzle binding it uses.

| Pattern | Configuration |
| --- | --- |
| Main + coaxial | One Axis Group, separate Weapon IDs and muzzle points. |
| Independent turret | A separate Axis Group and its bound installations. |
| Parent-mounted weapon | `Parent Mounted (Limited Cone)` and a mechanical cone. |
| Fixed weapon | Disable `Weapon Is Aimed By An Axis Group`; keep the muzzle definition. |
| Multiple independently controlled weapons | Separate installation and muzzle definition for each Weapon ID. |
| Multiple launcher sockets in one salvo | One Weapon ID, socket lists in its Loadout `Launcher Banks`; [salvo example]({{ '/docs/vehicle-weapon-reference.en.html#smoke-banks' | relative_url }}). |

## Configure the weapon entry {#configure-installation}

### Separate-axis example: T‑80 {#supplied-tanks}

`Weapon ID` is a key, not a mechanical description. Here the saved `CoaxMG`
uses a separate `MachineGunAxes`, while `InTowerMG` uses `InTowerMGAxes`.
For truly coaxial weapons, bind the same group as the main gun.

{% include unreal-shot.html id='t80-installations' %}

### Add your own installation

1. Open your `DA_VWS_MyVehicle` copy — the `Aiming / Turret Setup` profile.
2. Add an entry with a new `Weapon ID` in `Weapon Installations`.
   A coaxial MG shares the main gun's Axis Group; an independent turret needs
   its own group first. Disable `Weapon Is Aimed By An Axis Group` for a fixed weapon.
3. Add the same ID in `Muzzles / Traces`, then bind the real weapon
   component and muzzle socket. Keep `Ignore Owning Vehicle` enabled.
4. Add matching firing and ammunition entries to your Weapon Loadout copy and
   `AmmoSystem → Ammo Type Definitions`. An installation describes geometry;
   it does not give the weapon ammunition by itself.
5. Reinitialize after changing the profile and run
   `Validate Vehicle Weapon System Configuration`.

### Fixed-socket example: T‑90 {#fixed-socket-example}

This installation has no own axes. It illustrates this option, not a required
layout for every vehicle.

{% include unreal-shot.html id='t90-fixed-mg' %}

{% include unreal-shot.html id='t90-fixed-mg-muzzle' %}

## Verify

- every `Weapon ID` is unique and stable;
- the installation references the intended Axis Group;
- the muzzle point starts from the correct component and socket;
- a coaxial weapon does not duplicate the same physical axes.

Detailed patterns: [Installation Patterns]({{ '/docs/vehicle-weapon-reference.en.html#installations' | relative_url }}).

## If it does not work {#troubleshooting}

Check one installation and one Weapon ID before adding another.
[Symptom-based troubleshooting]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Guide]({{ '/docs/vehicle-weapon-system.en.html' | relative_url }})
[Next: aiming →]({{ '/docs/weapon-aiming.en.html' | relative_url }})
</div>

