---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — Guide"
description: "From Chaos vehicle movement to visual track shape and travel"
product: track
doc_section: guide
---

# Track Spline Builder

Builder places links and optional connectors along a spline. Solver can generate
and deform that spline around wheels and terrain. **Neither drives the chassis:**
traction, brakes and suspension belong to a movement system, here Chaos Vehicles.

{% include track-dependencies.html %}

This guide describes your own vehicle. **T‑80 is the labelled settings example**
in screenshots, not a required parent Blueprint or a universal set of values.
Build one side first, then repeat with the other side's references and direction.

## Quick start {#quick-start}

### 1. Set up Chaos movement first {#vehicle-motion}

Prepare a `WheeledVehiclePawn`, Skeletal Mesh, Physics Asset, wheel classes,
`Wheel Setups`, engine/transmission and input. Otherwise the links may scroll
while the chassis does not move.

Follow [Chaos setup]({{ '/docs/track-chaos-vehicle.en.html' | relative_url }})
and test acceleration, braking and suspension **before** adding visual tracks.
Keep an existing alternative movement system: Builder can accept linear side
speed from Blueprint instead.

<a id="1-prepare-the-vehicle-actor"></a>

### 2. Add a spline and Builder {#prepare-components}

One side needs a `Spline Component` and `Track Spline Builder`.
Add Solver only for automatic wheel-based shape.
The spline follows the chassis; left and right sides have separate splines and Builders.

{% include unreal-shot.html id='t80-track-components' %}

<a id="3-generate-the-wheel-loop"></a>

### 3. Choose the shape source {#shape-route}

| Route | Setup | Spline owner |
| --- | --- | --- |
| Authored loop, no wheel rig | Close and edit the spline in Blueprint; do not add Solver. | You or your code. No automatic wheel/terrain fitting. |
| Automatic loop | Add Solver, select `Target Spline`, the source and wheel-center names. | Solver writes the shape; Builder reads it. |

Here **wheel rig means accessible wheel centers**, not a requirement to install
Control Rig or a separate Wheel Rig plugin. Solver's automatic route needs at
least two matched road-wheel centers.
[Bone roles, prefixes and hierarchy]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}).

For the automatic route set `Source Mesh Component`, road-wheel prefix/indices,
end-wheel bones and contact radii. Enable `Generate Controls On BeginPlay`.

{% include unreal-shot.html id='t80-track-road-wheels' %}

<a id="2-configure-visual-links"></a>

### 4. Assign a link and optional connector {#visual-links}

In Builder select `Source Spline` and `Track Link Mesh`. Enable
`Use Fixed Link Count`, choose the count and enable `Distribute Evenly Around Spline`
so deformation does not change track composition. Choose the count for your model.

`Planar Track` suits a closed loop on one vehicle side: it derives link frames
along the loop without unwanted twist from spline roll. It **does not** disable
sag or deformation. Use `Spline Rotation` for deliberately twisted paths.
[Choosing an orientation mode]({{ '/docs/track-links-motion.en.html#orientation' | relative_url }}).

{% include unreal-shot.html id='t80-track-mesh' %}

For a separate connector mesh enable `Build Connector Layer`, assign
`Connector Mesh` and tune `Connector Distance Offset` for its pivot.
If the connector is already part of the link mesh, a second layer is unnecessary.

{% include unreal-shot.html id='t80-track-connectors' %}

[View the meshes and connector explanation]({{ '/docs/track-links-motion.en.html#mesh-roles' | relative_url }}).

<a id="4-connect-solver-and-builder"></a>

### 5. Assign one startup and motion path {#startup-and-drive}

| Assembly | Startup |
| --- | --- |
| Builder without Solver | Enable Builder `Build Links On BeginPlay`. The authored loop must already exist. |
| Builder with Solver | Disable Builder `Build Links On BeginPlay`. In Solver select `Track Builder`; enable `Solve Track On BeginPlay`, `Solve Every Tick`, `Update Track Builder After Solve`. |

{% include unreal-shot.html id='t80-track-startup' %}

For wheel-driven travel enable `Drive Offset From Wheel Rotation`, choose
`Rotation Source` and a valid `Chaos Wheel Index`; disable `Animate From Track Speed`.
**This mode reads radius from the runtime Chaos wheel even when `Skeletal Bone`
supplies the angle.** Chaos must therefore already be initialized.

Alternatively disable wheel drive, enable `Animate From Track Speed` and pass
side speed to `Track Speed` (cm/s). This scrolls visual links; it does not apply traction.
[Speed sources]({{ '/docs/track-links-motion.en.html#drive-source' | relative_url }}).

<a id="5-verify-in-pie"></a>

### 6. Verify the result {#verify}

- Chassis movement, braking and suspension work without the visual links.
- The spline is closed; count stays fixed; the seam and connectors line up.
- Each side's travel matches acceleration, reverse and turning motion.
- With Solver, the loop responds to wheels and selected surfaces.
- When using Solver, run `Validate Setup` and resolve binding errors.

Use `World Static Only` for stationary geometry; moving platforms need another
filter. Solver contact settings do not apply to an authored static loop.

## Choose the next task

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/track-chaos-vehicle.en.html' | relative_url }}"><strong>0. Chaos movement</strong><span>Chassis, wheels, suspension, transmission and input.</span></a>
  <a class="task-card" href="{{ '/docs/track-wheel-shape.en.html' | relative_url }}"><strong>1. Wheel shape</strong><span>Hierarchy, prefixes, end wheels and rollers.</span></a>
  <a class="task-card" href="{{ '/docs/track-ground-contact.en.html' | relative_url }}"><strong>2. Ground contact</strong><span>Traces and rough terrain.</span></a>
  <a class="task-card" href="{{ '/docs/track-links-motion.en.html' | relative_url }}"><strong>3. Links and motion</strong><span>Meshes, connectors, orientation and speed.</span></a>
  <a class="task-card" href="{{ '/docs/track-quality-network.en.html' | relative_url }}"><strong>4. Quality and network</strong><span>Local, remote and server instances.</span></a>
</div>

## How this section is organized

Quick start establishes order. Task pages explain choices;
[Builder]({{ '/docs/track-builder-settings.en.html' | relative_url }}) and
[Solver]({{ '/docs/track-settings-reference.en.html' | relative_url }}) references
describe fields. For unexpected results start with the
[symptom]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).


