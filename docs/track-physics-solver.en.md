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

{% include track-dependencies.html %}

The following setup uses the left side of the T‑80 example.

## Quick start {#quick-start}

### 1. Prepare the Chaos Vehicle {#vehicle-motion}

In a Blueprint derived from `WheeledVehiclePawn`, configure the Skeletal Mesh,
Physics Asset, `Wheel Setups`, engine, transmission and input.
See [Chaos Vehicles setup]({{ '/docs/track-chaos-vehicle.en.html' | relative_url }})
for that configuration.

For Chaos vehicles with independent side control, one `Tracked Vehicle Engine RPM`
component per vehicle is recommended. It calculates presentation RPM from both
sides and supports protection against false downshifts when the inner side is
braked during a turn. [RPM component setup]({{ '/docs/track-chaos-vehicle.en.html#rpm-component' | relative_url }}).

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

On `TrackPhysicsSolver_L`, assign:

| Field | Example value |
| --- | --- |
| [`Target Spline`]({{ '/docs/track-settings-reference.en.html#target-spline' | relative_url }}) | `AutoSplineTrack_L` — the spline that receives the calculated shape. |
| [`Track Builder`]({{ '/docs/track-settings-reference.en.html#track-builder' | relative_url }}) | `TrackSplineBuilder_L` — this side's Builder. |
| [`Source Mesh Component`]({{ '/docs/track-settings-reference.en.html#source-mesh-component' | relative_url }}) | `Mesh` — the component whose wheel bones Solver reads. |

The bones must be located at the corresponding wheel centers. When suspension
animation is used, these bones must follow its movement. The AnimBP animates the
suspension; it is not required to generate the initial spline.

A new Solver already uses the naming pattern `LM_Wheel_01`, `LM_Wheel_02`, etc.:
[`Road Wheel Prefix`]({{ '/docs/track-settings-reference.en.html#road-wheel-prefix' | relative_url }}) = `LM_Wheel_`,
first index `1`, two index digits and an empty suffix. Automatic detection expects
consecutive numbers in wheel order along the side. Change the prefix to `RM_Wheel_`
for the right side; use the corresponding names for a custom skeleton.

End wheels are assigned separately: the T‑80 uses `LF_Wheel_00` and `LB_Wheel_07`
on the left. Change the rear binding: a new component defaults to `LB_Wheel_08`.
Set contact radii to match your wheel geometry.
[T‑80 hierarchy, bone roles and naming rules]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}).

{% include unreal-shot.html id='t80-track-road-wheels' %}

<a id="2-configure-visual-links"></a>

### 4. Assign the track and connector meshes {#visual-links}

On `TrackSplineBuilder_L`, select
[`Source Spline`]({{ '/docs/track-builder-settings.en.html#source-spline' | relative_url }}) = `AutoSplineTrack_L`
and [`Track Link Mesh`]({{ '/docs/track-builder-settings.en.html#track-link-mesh' | relative_url }}) = `SM_Track`.
In `Settings`, enable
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
on Builder: links will be built after Solver calculates the spline.
Solver's automatic startup and updates are already enabled by default:
[`Solve Track On BeginPlay`]({{ '/docs/track-settings-reference.en.html#solve-track-on-beginplay' | relative_url }}),
[`Generate Controls On BeginPlay`]({{ '/docs/track-settings-reference.en.html#generate-controls-on-beginplay' | relative_url }}),
[`Solve Every Tick`]({{ '/docs/track-settings-reference.en.html#solve-every-tick' | relative_url }})
and [`Update Track Builder After Solve`]({{ '/docs/track-settings-reference.en.html#update-track-builder-after-solve' | relative_url }}).

{% include unreal-shot.html id='t80-track-startup' %}

On Builder, enable
[`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.en.html#drive-offset-from-wheel-rotation' | relative_url }}).
The T‑80 left side uses `Rotation Source = Skeletal Bone`,
`Drive Source Component = Mesh`, `Drive Wheel Name = LM_Wheel_01`,
`Drive Rotation Axis = Y`, `Chaos Wheel Index = 6` and `Reverse Track Direction = On`.
`Animate From Track Speed` is disabled by default.

{% include unreal-shot.html id='t80-track-drive' %}

[`Chaos Wheel Index`]({{ '/docs/track-builder-settings.en.html#chaos-wheel-index' | relative_url }})
selects one physical wheel on this side as the rolling-radius source; in
`Chaos Wheel` mode it also supplies the angle. This is a zero-based index in
`Wheel Setups`, not a bone number. In the example, entry `6` binds
`LM_Wheel_01_Virtual`; Builder reads the angle from the animated `LM_Wheel_01` bone.

Chaos applies traction through physical wheels — the lower road wheels in this
implementation, rather than the real vehicle's rear drive sprocket. The AnimBP
coordinates visible road-wheel and sprocket rotation with side travel speed.
Builder uses one representative source to advance the complete track.
[Why one wheel is selected and how radii must match]({{ '/docs/track-links-motion.en.html#wheel-index' | relative_url }}).

Repeat for the right side with its spline, Builder, bones and Chaos wheel index.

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
