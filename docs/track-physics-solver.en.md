---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — overview"
description: "Plugin scope, track components, demo-project structure, and integration with your own vehicle"
product: track
doc_section: guide
guide_quickstart: true
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder</p>

<a id="quick-start"></a>

# Overview {#overview}

<p class="track-guide-lead">The system builds a visual track from a correctly configured <a href="{{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}">Skeletal Mesh</a>. After connecting the components and assigning the link mesh, configure the running-gear bones, counts and radii. Solver calculates the loop and Builder places the links; you do not need to edit the spline by hand.</p>

The plugin builds and animates the visual track. It does not calculate vehicle dynamics. Integration with another vehicle system is possible in principle if it supplies wheel positions and speed for each side.

## Track components {#system}

- **Skeletal Mesh** provides the wheel bones used to read their current positions.
- **[Solver]({{ '/docs/track-terms.en.html#solver' | relative_url }})** calculates the closed [spline]({{ '/docs/track-terms.en.html#track' | relative_url }}) from wheel positions and ground contact. The result is stored in a Spline Component.
- **[Builder]({{ '/docs/track-terms.en.html#builder' | relative_url }})** places links and connectors along the spline and advances them using wheel rotation or a supplied side speed.

The left and right sides each have their own Solver, Spline, and Builder.
The demo vehicles use [Chaos Vehicles]({{ '/docs/track-chaos-vehicle.en.html' | relative_url }})
for movement and suspension.

## Demo project {#examples}

The plugin includes five preconfigured demo layouts without a separate suspension rig.
Their content is under `TreadAndTraverseDemo`, with a shared map at `DemoShared/Maps/VehicleDemo`.

All five vehicles inherit from `BP_TrackVehicle_Master`, which contains the shared
movement logic, camera, and track components. Child Blueprints supply their
Skeletal Mesh, Anim Blueprint, Physics Asset, and running-gear settings.

| Pawn Blueprint | Layout |
| --- | --- |
| `BP_T34` | Five large wheels; no return rollers. |
| `BP_PanzerIV` | Eight wheels and four return rollers. |
| `BP_Panther` | Overlapping road wheels. |
| `BP_Churchill` | A long lower run. |
| `BP_Sherman` | Wheels arranged in pairs. |

[How the five examples work]({{ '/docs/track-five-examples.en.html' | relative_url }}) · [Run the demo in Play]({{ '/docs/track-demo-play.en.html' | relative_url }})

## Demo input and collisions {#demo-setup}

<a id="input-assets"></a>

**Input.** [Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine?application_version=5.4)
mappings are stored in `VehicleCore/Blueprint/Input/IMC_TrackDemo` within the demo's content.
The context is added to the local player when a vehicle receives control
and removed when `BP_LayoutPlayerController` ends play.
No mappings need to be copied into `DefaultInput.ini`, and the project's input classes can remain unchanged.
The `VehicleDemo` map has `BP_LayoutGameMode` assigned.

**Collisions.** Chassis settings are stored on `VehicleMesh` in the Blueprint.
Track links and connectors have collision disabled. No project channels
or profiles need to be added to `DefaultEngine.ini`.

## Your own vehicle {#own-vehicle}

For your own layout, prepare a [Skeletal Mesh]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}), [Physics Asset](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingandeditingaphysicsasset), [Anim Blueprint](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingananimationblueprintwiththewheelcontrollernode), and the physical wheels of a configured [Chaos Vehicle](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

[Integrate your own Pawn]({{ '/docs/track-manual-integration.en.html' | relative_url }})
