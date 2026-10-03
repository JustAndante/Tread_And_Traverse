---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — how the five examples are built"
description: "Five demo running-gear layouts compared by wheels, Solver, Builder, and Chaos setup"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Examples</p>

# How the five examples are built

The demo contains five running-gear layouts. They share the hull, [track links and connectors]({{ '/docs/track-terms.en.html#links-connectors' | relative_url }}).
Each layout has its own Skeletal Mesh, Animation Blueprint, Physics Asset and component settings.
Chaos Vehicles moves the vehicle; [Solver]({{ '/docs/track-terms.en.html#solver' | relative_url }}) builds the track loop and [Builder]({{ '/docs/track-terms.en.html#builder' | relative_url }}) places and advances the links.

Vehicle-movement preparation is covered by [Epic's official Chaos Vehicles setup guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

## Shared structure {#shared}

- All five Pawns inherit from `BP_TrackVehicle_Master` under
  `TreadAndTraverseDemo/VehicleCore/Blueprint/Pawn`.
- The master contains input, camera, movement, and one Spline → Solver → Builder chain per side.
- Child Blueprints live under `TreadAndTraverseDemo/<variant folder>/Blueprint/Pawn`;
  each supplies its own rig, assets, and running-gear settings.

{% include unreal-shot.html id='five-browser-master' %}

### Full Physical and Cheap Remote {#runtime-quality}

Both Solvers in all five variants already use **Local Ownership**:
the locally controlled vehicle uses **Full Physical**, while other vehicles use **Cheap Remote**.
Your own vehicle therefore has the full visual track calculation; another player's vehicle has the simplified loop.
This policy depends on Pawn control, not distance, and does not change Chaos movement physics.
[Quality modes and policy setup]({{ '/docs/track-quality-network.en.html#quality-selection' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-quality-context' %}

## T-34 {#t34}

Blueprint: `01_T34_Demo/Blueprint/Pawn/BP_T34`.

- Running gear: five large road wheels per side. Return rollers are disabled, leaving the upper run free.
- Solver: road-wheel contact radius **56 cm**; front and rear end-wheel wrap radii **47/51 cm**.
- Builder: **107 links** per side.

{% include unreal-shot.html id='five-layout-t34' %}

## Panzer IV {#panzer-iv}

Blueprint: `02_PanzerIV_Demo/Blueprint/Pawn/BP_PanzerIV`.

- Running gear: eight road wheels and four return rollers per side.
- Solver: road-wheel contact radius **33 cm**, return-roller radius **18 cm**; front and rear end-wheel wrap radii **51/45 cm**.
- Builder: **101 links** per side.

{% include unreal-shot.html id='five-layout-panzer-iv' %}

## Panther {#panther}

Blueprint: `03_Panther_Demo/Blueprint/Pawn/BP_Panther`.

- Running gear: nine road-wheel positions per side with overlapping discs. Return rollers are disabled, leaving the upper run free.
- Solver: road-wheel contact radius **44 cm**; front and rear end-wheel wrap radii **56/49 cm**.
- Builder: **107 links** per side.

{% include unreal-shot.html id='five-layout-panther' %}

## Churchill {#churchill}

Blueprint: `04_Churchill_Demo/Blueprint/Pawn/BP_Churchill`.

- Running gear: eleven road wheels and six return rollers per side.
- Solver: road-wheel contact radius **26 cm**, return-roller radius **15 cm**; front and rear end-wheel wrap radii **48/52 cm**.
- Builder: **110 links** per side.

{% include unreal-shot.html id='five-layout-churchill' %}

## Sherman {#sherman}

Blueprint: `05_Sherman_Demo/Blueprint/Pawn/BP_Sherman`.

- Running gear: six road wheels in three pairs and three return rollers per side. Bone positions form the pairs.
- Solver: road-wheel contact radius **39 cm**, return-roller radius **19 cm**; front and rear end-wheel wrap radii **53/44 cm**.
- Builder: **99 links** per side.

{% include unreal-shot.html id='five-layout-sherman' %}

## System structure {#setup}

The master already contains a spline, Solver, Builder, and link and connector
output components for each side. A shared Chaos Vehicle Movement component
drives the vehicle. Its setup is covered in [Epic's vehicle guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

{% include unreal-shot.html id='five-master-components' %}

<a id="solver"></a><a id="builder"></a>

Each vehicle already has a Skeletal Mesh, Physics Asset, Animation Blueprint
and Chaos movement. Solver reads the animated running-gear bones to shape the
loop; Builder places links and connectors on it. The current demo uses
**Skeletal Bone** travel so links follow the visible wheel rotation.

The step-by-step Panzer IV setup and every changed example setting are in the
three Own-Pawn chapters: [preparation]({{ '/docs/track-manual-integration.en.html' | relative_url }}),
[Solver]({{ '/docs/track-own-pawn-solver.en.html' | relative_url }}) and
[Builder and checks]({{ '/docs/track-own-pawn-builder.en.html' | relative_url }}).
The counts and radii above compare the layouts; they are not complete presets for a different rig.

## Reusing the examples {#reuse}

For your own rig, follow [Integrate your own Pawn]({{ '/docs/track-manual-integration.en.html' | relative_url }}).
Those chapters cover component links, startup order and adapting a new rig.
When replacing the Skeletal Mesh, update the bone names and radii; Solver refreshes
its generated bindings automatically when the generation inputs change.
[Rig replacement and explicit regeneration]({{ '/docs/track-wheel-shape.en.html#runtime-wheel-change' | relative_url }}).

[Run the five examples in Play]({{ '/docs/track-demo-play.en.html' | relative_url }}).
