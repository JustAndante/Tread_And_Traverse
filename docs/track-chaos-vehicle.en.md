---
layout: default
lang: en
page_kind: reference
title: "Track — Chaos Vehicles integration"
description: "The Chaos data required by the track: animated bones, wheel indices, and travel speed"
product: track
doc_section: chaos
---

<p class="doc-breadcrumb">Track · Vehicle data sources</p>

# Chaos Vehicles integration

<div class="task-outcome" markdown="1">
**This page covers how tracks use vehicle data.** For chassis, Physics Asset,
suspension, powertrain, and input setup, see
[Epic's official UE 5.4 vehicle setup guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).
</div>

The included `BP_TrackVehicle_Master` already contains track components and
shared logic. For one of its five variants, start with the
[overview]({{ '/docs/track-physics-solver.en.html' | relative_url }}).
For your own Pawn, use [manual integration]({{ '/docs/track-manual-integration.en.html' | relative_url }}).

## Before you start {#prerequisites}

You need an updating running-gear Skeletal Mesh and one travel source per
side: a Chaos wheel, bone rotation, or speed from your own movement system.
Without those inputs, Builder can place links but cannot advance them correctly.

## Vehicle support at a surface edge {#physical-support}

Chaos **Wheel Width** and Solver **Track Contact Width** do not define the same physical width.

- In UE 5.4 **Sweep Shape = Spherecast** queries a sphere of **Wheel Radius**; **Wheel Width** does not narrow that query. A Panzer IV road-wheel radius of 41.7 cm gives an 83.4 cm sphere diameter, so it can find support beside the visible wheel.
- **Track Contact Width** distributes lateral surface samples for the visual track shape. Solver does not apply suspension forces to the chassis, so reducing this field does not remove Chaos support.
- If the vehicle itself hangs at an edge, inspect suspension query hits and Physics Asset collision first. If the chassis falls but the visible track stays on the ledge, inspect Solver's queries and contact width instead.

All five saved examples use **Wheel Width = 26 cm** and **Spherecast**; both Solvers have **Track Contact Width = 44 cm**. These are saved settings, not verified narrow-ledge support. In PIE, **`p.Vehicle.ShowSuspensionRaycasts 1`** displays suspension queries and **`p.Vehicle.ShowRaycastComponent 1`** shows hit components. Compare the hit with the visible wheel before changing settings; do not change radius, Solver width and query type together.

## Bones and animation {#animated-bones}

Solver builds the loop from the bone centers named in its settings. If road
wheels follow suspension, the Skeletal Mesh pose must update before Solver
reads those centers. Chaos physics-wheel bones and visible road-wheel bones
may differ: connect them in your AnimBP and give Solver the **visible** center
names. Without animation, Solver uses stationary bone centers.
[Names and shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }}).

### Update order {#tick-order}

The mesh pose must contain the latest suspension and wheel transforms before Solver reads it.
On **Mesh → Details → Optimization → Advanced**, use
**Visibility Based Anim Tick Option = Always Tick Pose and Refresh Bones**
so hidden vehicles still supply current bone transforms.

Set Solver's **Component Tick → Advanced → Tick Group = Post Physics**.
In this integration Solver updates its connected Builder after calculating the spline;
moving an independent Builder's tick group is not a substitute for that ordering.
[Own-Pawn preparation and animation]({{ '/docs/track-manual-integration.en.html' | relative_url }}).

## Wheel Setups and indices {#wheel-setups}

When Builder takes travel from Chaos, its wheel index refers to the
`Vehicle Movement Component → Wheel Setups` array, starting at **0**. It is
not the number in a bone name. Pick a wheel whose speed represents the side
in question, and recheck the index if the array order changes. That wheel's
physical radius lives in the Chaos Wheel Class; Solver's contact radii are
separate settings.

In the current Panzer IV demo, **Skeletal Bone** reads the visible angle from
`VehicleMesh`, **LM_Wheel_01** on the left or **RM_Wheel_01** on the right, about **Y**.
**Chaos Wheel Index = 12 / 2** still supplies the respective physical rolling radius.
This follows Blueprint's averaged or stopped visible phase; **Chaos Wheel** instead
reads the physical angle directly. [Travel-source setup]({{ '/docs/track-links-motion.en.html#rotation-sources' | relative_url }}).

Return rollers in the demo vehicles shape the upper track run. Solver uses
them for the visual loop; they are not part of Chaos physics `Wheel Setups`.
[Wheel shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }}).

If Chaos does not drive your vehicle, feed Builder side speed using its manual
mode; this does not require another movement component.
[Link travel]({{ '/docs/track-links-motion.en.html' | relative_url }}).

## Chassis steering in the supplied example {#example-steering}

The five variants inherit control from `BP_TrackVehicle_Master`: Chaos handles
longitudinal travel while steering divides drive and braking between sides.
Builder does not steer the chassis; it displays each side's link travel.
For your own Pawn, keep its working steering logic and feed the left and right
Builders movement from their respective sides.

## Optional RPM component {#rpm-component}

For independently controlled sides, the example includes one
`Tracked Vehicle Engine RPM` component that can be added once per vehicle.
It is **not added to the saved demo master**. It derives presentation
RPM from both sides; `Get Tracked Vehicle Engine RPM` exposes that value for
audio and UI. Its downshift protection only works with control logic that
passes the turn state to the component. Builder and Solver do not require it.

If using this component, arrange `Wheel Setups` in two contiguous side
groups. `First Side Wheel Count = 0` halves an even array; set the first
side's count when the groups differ.

## Troubleshooting {#troubleshooting}

| Observation | Check |
| --- | --- |
| Chassis moves but links do not | Builder speed mode, valid runtime wheel index, or manual side speed. |
| Loop ignores suspension travel | Anim Class, pose update, bone names, and Solver bindings. |
| One side travels incorrectly | `Wheel Setups` order and that side's wheel index. |

If the **chassis itself** will not move or its physics wheels do not support
it, check [Epic's vehicle guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4)
before tuning visual track settings.

<div class="page-nav" markdown="1">
[← Overview]({{ '/docs/track-physics-solver.en.html' | relative_url }})
[Manual integration →]({{ '/docs/track-manual-integration.en.html' | relative_url }})
</div>
