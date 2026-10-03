---
layout: default
lang: en
page_kind: reference
title: "Track — manual Pawn integration"
description: "Components, Solver and Builder settings, and track startup in your own Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Your own Pawn</p>

<a id="manual-integration"></a>

# Your own Pawn — preparation

<div class="task-outcome" markdown="1">
The supplied vehicles have their components and shared logic configured in
`BP_TrackVehicle_Master`. See [running the demo]({{ '/docs/track-demo-play.en.html' | relative_url }})
and [the five examples]({{ '/docs/track-five-examples.en.html' | relative_url }}) for that workflow.
</div>

This guide connects tracks to an existing Pawn in three chapters: preparation,
Solver, then Builder and checks. The later chapters explain the changed Panzer IV
settings; unchanged fields stay in the complete component references.
Values describe the **left side**, not a universal preset for another model.
Start with a Skeletal Mesh
containing wheel bones and a working vehicle movement system.
**Chaos Vehicles is a declared plugin dependency**; enable it as described in
[installation]({{ '/docs/track-demo-play.en.html#enable-dependencies' | relative_url }}).
[Epic's UE 5.4 guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4)
covers Chaos Vehicles setup. A custom movement system supplies the current
wheel positions and each side's track speed.

Powertrain and input belong to the separate vehicle movement module, not to this Track Spline Builder tutorial.

## 1. Pawn and components {#components}

<a id="first-drive-checklist"></a>

### Pawn base and inherited Chaos component {#chaos-component}

For the Chaos movement route:

With **Parent Class = WheeledVehiclePawn**, Unreal automatically creates inherited
`Mesh (VehicleMesh)` and `Vehicle Movement Component (VehicleMovementComp)` components.
The movement component uses `ChaosWheeledVehicleMovementComponent` by default.
**Do not add a second movement component.** Select the inherited `VehicleMovementComp`
in **Components** and configure it in **Details**, including **Wheel Setup → Wheel Setups**.
The demo master inherits from `WheeledVehiclePawn`; its five vehicle children inherit these components too.
A plain `Pawn` or `Actor` does not receive them automatically. Their presence does not configure the vehicle's wheels, suspension or engine.

Select `Mesh (VehicleMesh)` and assign your own **Skeletal Mesh** and **Physics Asset**.
Check chassis collision and **Simulate Physics**.
[Physics Asset creation and body setup are described in Epic's separate section](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingandeditingaphysicsasset).
A child of `BP_TrackVehicle_Master` inherits the shared logic, but needs its mesh and running-gear settings adapted to the new model.

{% include unreal-shot.html id='reader-panzer-mesh-physics-context' directed=true %}

### Physical running gear in Chaos {#physics-wheels}

In `ChaosVehicleWheel` Blueprints, set radius, width, suspension, grip and engine/brake participation.
Solver's running gear includes road wheels, return rollers and end wheels.
Chaos **Wheel Setups** is a different list: Panzer IV has **20** physical entries,
the two end wheels plus eight road wheels on each side. Its upper rollers are not in that array.
The saved Panzer IV uses three physical-wheel classes. These are its current values, not a universal preset.

**Road wheels — `BP_Wheel_PanzerIV`:**

- **Wheel Radius:** 41.7 cm; **Wheel Width:** 26 cm.
- **Suspension Max Raise / Max Drop:** 20 / 10 cm.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 1400.

{% include unreal-shot.html id='reader-panzer-wheel-road-current' directed=true %}

**Front end wheel — `BP_PanzerIV_Bogies_EndWheel_Front`:**

- **Wheel Radius:** 59.7 cm; **Wheel Width:** 26 cm.
- **Suspension Max Raise / Max Drop:** 2 / 1 cm.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 14000.

{% include unreal-shot.html id='reader-panzer-wheel-front-current' directed=true %}

**Rear end wheel — `BP_PanzerIV_Bogies_EndWheel_Rear`:**

- **Wheel Radius:** 53.7 cm; **Wheel Width:** 26 cm.
- **Suspension Max Raise / Max Drop:** 2 / 1 cm.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 14000.

{% include unreal-shot.html id='reader-panzer-wheel-rear-current' directed=true %}

All three saved classes use **Sweep Shape = Spherecast**. In UE 5.4 the suspension query is a sphere of **Wheel Radius**, not a cylinder limited by **Wheel Width**, so it can find support beside the visible wheel at an edge. [Distinguishing Chaos support from Solver contact]({{ '/docs/track-chaos-vehicle.en.html#physical-support' | relative_url }}).

Then select the inherited `VehicleMovementComp` and assign **Wheel Class** and **Bone Name**
for both sides under **Details → Wheel Setup → Wheel Setups**.
Check [array order and indices]({{ '/docs/track-chaos-vehicle.en.html#wheel-setups' | relative_url }}).
[Chaos and Solver radii have different roles]({{ '/docs/track-wheel-shape.en.html#verify-the-radii' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-wheel-array-current' directed=true %}

### Animation Blueprint {#animation}

#### Preparing the Animation Blueprint {#animation-setup}

If you do not have one yet:

1. Create an **Animation Blueprint** for your running-gear Skeleton, with **Parent Class = VehicleAnimationInstance** for the Chaos route.
2. In **AnimGraph**, feed **Mesh Space Ref Pose** into **Wheel Controller**, then convert Component Space to Local Space before **Output Pose**. Wheel Controller applies suspension movement and rotation to the bones in **Wheel Setups**.
3. Check the bones Solver reads on both sides. Panzer IV's upper rollers are not in Wheel Setups; their separate bone animation is not an additional Chaos suspension.

The capture shows the start of Panzer IV's AnimGraph. Additional **Transform (Modify) Bone** nodes belong to its rig; adapt them rather than copying the entire graph to another Skeleton. If visible rotation is changed after Wheel Controller, Builder should read the final **Skeletal Bone** rotation.

{% include unreal-shot.html id='chaos-wheel-controller' %}

#### Assignment and checking {#animation-assignment}

On **Mesh (VehicleMesh) → Details → Animation**, set **Animation Mode = Use Animation Blueprint**
and assign your Skeleton's Animation Blueprint in **Anim Class**.
Panzer IV uses `ABP_PanzerIV`; adapt it if your Skeleton differs.
[How animation supplies the running-gear pose]({{ '/docs/track-chaos-vehicle.en.html#animated-bones' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-animation-context' %}

<a id="mesh-pose"></a>
On the same Mesh under **Details → Optimization → Advanced**, select
**Visibility Based Anim Tick Option = Always Tick Pose and Refresh Bones**.
Solver must receive current bone transforms even off-screen.

{% include unreal-shot.html id='chaos-mesh-pose-tick' %}

### Track components for each side {#track-components}

Add the following for each side:

| Component | Purpose |
| --- | --- |
| Spline Component | Track loop. |
| Track Physics Solver | Calculates the loop from wheel bones and ground contact. |
| Track Spline Builder | Places and advances links along the spline. |
| Instanced Static Mesh | Output component for link instances. |

In the **Components** tree, make the splines and output Instanced Static Mesh
components children of the running-gear Skeletal Mesh component. They then
inherit its translation and rotation. In the demo master, the parent is
`Mesh (VehicleMesh)`, the splines are `TrackSpline_L` and `TrackSpline_R`,
and the link outputs are `TrackLinks_ISM_L` and `TrackLinks_ISM_R`.

{% include unreal-shot.html id='five-master-components' %}

{% include track-pawn-redirects.html %}

<div class="page-nav" markdown="1">
[Next: Solver →]({{ '/docs/track-own-pawn-solver.en.html' | relative_url }})
</div>
