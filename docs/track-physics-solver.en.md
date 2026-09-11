---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — Guide"
description: "Connecting track components and configuring bones, meshes and Chaos-driven motion"
product: track
doc_section: guide
---

# Track Spline Builder

A track is built from mesh instances placed along a closed spline.
`Track Physics Solver` calculates the spline from wheel positions and ground
contact; `Track Spline Builder` places the track links and updates their positions
as the track rotates.

The vehicle can use any movement system; this guide uses Chaos Vehicles.

{% include track-dependencies.html %}

The following setup covers both sides of the T‑80.

## Quick start {#quick-start}

### 1. Prepare the Chaos Vehicle {#vehicle-motion}

In a Blueprint derived from `WheeledVehiclePawn`, configure the Skeletal Mesh,
Physics Asset, `Wheel Setups`, engine, transmission and input.
See [Chaos Vehicles setup]({{ '/docs/track-chaos-vehicle.en.html' | relative_url }})
for that configuration.

For Chaos vehicles with independent side control, one `Tracked Vehicle Engine RPM`
component per vehicle is recommended.
[RPM component setup]({{ '/docs/track-chaos-vehicle.en.html#rpm-component' | relative_url }}).

<a id="1-prepare-the-vehicle-actor"></a>

### 2. Add the track components {#prepare-components}

In **Components**, add a `Spline Component`, `Track Spline Builder` and
`Track Physics Solver` for each side. Parent both splines to the chassis mesh
component — `Mesh` in the example. Builder and Solver are Actor Components;
they do not require scene attachment to the mesh.

| Component | Left side | Right side |
| --- | --- | --- |
| Spline | `AutoSplineTrack_L` | `AutoSplineTrack_R` |
| Builder | `TrackSplineBuilder_L` | `TrackSplineBuilder_R` |
| Solver | `TrackPhysicsSolver_L` | `TrackPhysicsSolver_R` |

{% include unreal-shot.html id='t80-track-components' %}

<a id="3-generate-the-wheel-loop"></a>

### 3. Bind Solver to the wheel bones {#shape-route}

On each Solver, assign its side's
[`Target Spline`]({{ '/docs/track-settings-reference.en.html#target-spline' | relative_url }})
and [`Track Builder`]({{ '/docs/track-settings-reference.en.html#track-builder' | relative_url }}):
components ending in `_L` on the left and `_R` on the right.
Set [`Source Mesh Component`]({{ '/docs/track-settings-reference.en.html#source-mesh-component' | relative_url }})
to `Mesh` on both Solvers — the component whose wheel bones are read.

{% include unreal-shot.html id='t80-track-solver-bindings' %}

Keep [`Road Wheel Prefix`]({{ '/docs/track-settings-reference.en.html#road-wheel-prefix' | relative_url }})
at `LM_Wheel_` on the left and set it to `RM_Wheel_` on the right.
First index `1`, two index digits and an empty suffix are already the defaults.
For another skeleton, use its
[bone names and layout]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}).

{% include unreal-shot.html id='t80-track-road-wheels' %}

Set `Front End Wheel Bone` and `Rear Drive Wheel Bone` to
`LF_Wheel_00` / `LB_Wheel_07` on the left and `RF_Wheel_00` / `RB_Wheel_07` on the right.
Replace the default rear bone, `LB_Wheel_08`.
Set contact radii to match your wheel geometry.

{% include unreal-shot.html id='t80-track-end-wheels' %}

<a id="2-configure-visual-links"></a>

### 4. Assign the track and connector meshes {#visual-links}

On `TrackSplineBuilder_L` and `TrackSplineBuilder_R`, set
[`Source Spline`]({{ '/docs/track-builder-settings.en.html#source-spline' | relative_url }})
to `AutoSplineTrack_L` and `AutoSplineTrack_R`, respectively.
On both Builders, select
[`Track Link Mesh`]({{ '/docs/track-builder-settings.en.html#track-link-mesh' | relative_url }}) = `SM_Track`.
In `Settings` on both components, enable
[`Use Fixed Link Count`]({{ '/docs/track-builder-settings.en.html#use-fixed-link-count' | relative_url }})
and set [`Link Count`]({{ '/docs/track-builder-settings.en.html#link-count' | relative_url }}) — `82` in the example.
[`Distribute Evenly Around Spline`]({{ '/docs/track-builder-settings.en.html#distribute-evenly-around-spline' | relative_url }})
is already enabled by default.

Select [`Orientation Mode`]({{ '/docs/track-builder-settings.en.html#orientation-mode' | relative_url }}) = `Planar Track`:
links align to the spline tangent and track plane, without roll around the spline's
longitudinal axis. The T‑80 mesh uses `X` as its forward axis and `Z` as its normal.
[Orientation reference]({{ '/docs/track-links-motion.en.html#orientation' | relative_url }}).

{% include unreal-shot.html id='t80-track-mesh' %}

The T‑80 connector is a separate mesh. Enable
[`Build Connector Layer`]({{ '/docs/track-builder-settings.en.html#build-connector-layer' | relative_url }}),
assign `Connector Mesh = SM_TrackConnector` and set
[`Connector Distance Offset`]({{ '/docs/track-builder-settings.en.html#connector-distance-offset' | relative_url }}) = `8 cm`.
This is the connector's longitudinal offset from a link; it depends on the mesh pivots.

{% include track-connector-comparison.html %}

{% include unreal-shot.html id='t80-track-connectors' %}

<a id="4-connect-solver-and-builder"></a>

### 5. Configure startup and track motion {#startup-and-drive}

Disable [`Build Links On BeginPlay`]({{ '/docs/track-builder-settings.en.html#build-links-on-beginplay' | relative_url }})
on both Builders: links will be built after Solver calculates the spline.
Automatic startup and updates are already enabled on both Solvers by default:
[`Solve Track On BeginPlay`]({{ '/docs/track-settings-reference.en.html#solve-track-on-beginplay' | relative_url }}),
[`Generate Controls On BeginPlay`]({{ '/docs/track-settings-reference.en.html#generate-controls-on-beginplay' | relative_url }}),
[`Solve Every Tick`]({{ '/docs/track-settings-reference.en.html#solve-every-tick' | relative_url }})
and [`Update Track Builder After Solve`]({{ '/docs/track-settings-reference.en.html#update-track-builder-after-solve' | relative_url }}).

{% include unreal-shot.html id='t80-track-startup' %}

On both Builders, enable
[`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.en.html#drive-offset-from-wheel-rotation' | relative_url }}).
For both sides, set `Rotation Source = Skeletal Bone`,
`Drive Source Component = Mesh`, `Drive Rotation Axis = Y`
and `Reverse Track Direction = On`.
On the left, set `Drive Wheel Name = LM_Wheel_01` and
[`Chaos Wheel Index`]({{ '/docs/track-builder-settings.en.html#chaos-wheel-index' | relative_url }}) = `6`;
on the right, use `Drive Wheel Name = RM_Wheel_01` and `Chaos Wheel Index = 0`.
`Animate From Track Speed` is disabled by default.

{% include unreal-shot.html id='t80-track-drive' %}

[Rotation and speed source options]({{ '/docs/track-links-motion.en.html#rotation-sources' | relative_url }}).
[Chaos drive details: wheel index and radii]({{ '/docs/track-links-motion.en.html#wheel-index' | relative_url }}).

<a id="5-verify-in-pie"></a>
<a id="verify"></a>

<a id="choose-the-next-task"></a>
<a id="how-this-section-is-organized"></a>

## Detailed configuration

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/track-chaos-vehicle.en.html' | relative_url }}"><strong>Chaos Vehicles</strong><span>Physics, suspension, transmission and the RPM component.</span></a>
  <a class="task-card" href="{{ '/docs/track-wheel-shape.en.html' | relative_url }}"><strong>Bones and track shape</strong><span>Hierarchy, prefixes, end wheels and return rollers.</span></a>
  <a class="task-card" href="{{ '/docs/track-ground-contact.en.html' | relative_url }}"><strong>Ground contact</strong><span>Tracing and contact settings.</span></a>
  <a class="task-card" href="{{ '/docs/track-links-motion.en.html' | relative_url }}"><strong>Links and track motion</strong><span>Meshes, connectors, orientation and speed sources.</span></a>
  <a class="task-card" href="{{ '/docs/track-quality-network.en.html' | relative_url }}"><strong>Quality and networking</strong><span>Local and remote instance settings.</span></a>
</div>

Full reference: [Builder]({{ '/docs/track-builder-settings.en.html' | relative_url }})
and [Solver]({{ '/docs/track-settings-reference.en.html' | relative_url }}).
[Builder on a manually authored spline, without Solver]({{ '/docs/track-builder-settings.en.html#without-solver' | relative_url }}).
[Troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).
