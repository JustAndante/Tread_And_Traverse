---
layout: default
lang: en
page_kind: reference
title: "Track — Links and Motion"
description: "Configure link count, orientation, direction, and speed"
product: track
doc_section: links-motion
---

<p class="doc-breadcrumb">Additional setup / Links and speed</p>

# Links and motion

<div class="task-outcome" markdown="1">
**Result:** Links keep their count and travel in the expected direction and at the expected speed.
</div>

## Before you start {#prerequisites}

A working authored or Solver-generated loop and a link mesh with known local axes.
Choose either wheel-driven travel or an explicit track-speed input. For automatic terrain following, finish [ground contact]({{ '/docs/track-ground-contact.en.html' | relative_url }}) first.

An included variant already has link meshes and a drive source. Use this page
when changing the link, its orientation, or its travel source; follow the
[overview]({{ '/docs/track-physics-solver.en.html' | relative_url }})
for a first result.


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/links-motion.svg' | relative_url }}" alt="A fixed number of links and connectors moves around the closed spline">
  <figcaption>Count stays fixed while actual pitch follows the current solved-loop length evenly.</figcaption>
</figure>

Builder places visual links along the chosen spline, authored or Solver-generated.
Deformation should change shape, not track composition.

## Link and connector: two different parts {#mesh-roles}

The **link** is the repeated track shoe. A **connector** is a separate part
joining adjacent links if your model uses one. Both layers are visual, not
physical constraints between rigid bodies. Disable `Build Connector Layer`
when connectors are already part of the link mesh.

<div class="mesh-role-pair">
{% include unreal-shot.html id='five-link-mesh-preview' %}
{% include unreal-shot.html id='five-connector-mesh-preview' %}
</div>

Included example: `Track Link Mesh = SM_Track`, `Connector Mesh = SM_Connector`.
Its connector layer uses `Connector Distance Offset ≈ 7.81 cm` along the spline.
This matches these mesh pivots; it is not a universal half-pitch value or a
sideways offset.

## Place the links

<a id="link-count-spacing"></a>

Fixed count keeps the selected number of links; with even distribution, their pitch follows the current loop length.
For target spacing instead, disable **Use Fixed Link Count** and set **Target Link Spacing**.

1. Select `Track Link Mesh` and the matching side's `Source Spline`.
2. In `Settings`, enable `Use Fixed Link Count`, set `Link Count`, and
   keep `Distribute Evenly Around Spline` enabled.
3. If the links face sideways, check `Mesh Forward Axis`, `Mesh Normal Axis`
   and the source mesh orientation.
4. For a separate connector, enable `Build Connector Layer` and assign
   `Connector Mesh`. `Connector Distance Offset` moves it along the track
   relative to the main link.

{% include unreal-shot.html id='five-track-mesh' %}

{% include unreal-shot.html id='five-track-connectors' %}

## Why Planar Track, and when to use another mode {#orientation}

| Mode | Use it for | Behavior |
| --- | --- | --- |
| `Planar Track` | A closed loop on one vehicle side without intentional helical twist. | Derives the link frame from path direction and the loop plane; arbitrary spline roll does not flip the links. |
| `Spline Rotation` | An open belt or spatial path whose roll/up you intentionally authored. | Uses full spline rotation, including any unwanted roll. |

Planar changes **orientation**, not spline shape: Solver can still bend the
track, simulate sag and react to terrain. It is suitable for that loop, not
a mandatory Builder mode.

- `Mesh Forward Axis`: the mesh-local axis along travel.
- `Mesh Normal Axis`: the shoe surface normal; choose an axis different from Forward.
- `Face Spline Center` orients the normal toward the loop center;
  `Flip Normal` reverses it. Neither reverses travel speed.
- `Planar Tangent Sample Distance` sets tangent sampling distance in cm.
  Calculation uses at least half the actual pitch to avoid overly short,
  unstable samples near joints.
- `Planar Normal Smoothing`: toward 0 follows the computed normal more closely;
  toward 1 preserves more continuity with the previous frame along the chain.
  It is not suspension stiffness or speed smoothing.

Set mesh axes first, then mode and normal direction, then offsets.
[Individual Builder fields]({{ '/docs/track-builder-settings.en.html#orientation' | relative_url }}).

## Configure link motion {#drive-source}

Here motion means **visual links advancing along the spline**. It does not
rotate the physical wheels or steer the chassis.

### Chaos drive details: wheel index and radii {#wheel-index}

`Chaos Wheel Index` is a zero-based entry in `Wheel Setups`. Builder uses that
wheel's runtime rolling radius. In `Chaos Wheel` mode it also supplies the
rotation angle; in `Skeletal Bone` mode the angle comes from `Drive Wheel Name`
on `Drive Source Component`.

One Builder advances every link on its side by the same distance, so one
consistent rotation source is sufficient. This index neither selects the
vehicle's only driven wheel nor synchronizes its physical Chaos wheels.

The current Panzer IV demo's left Builder uses `Rotation Source = Skeletal Bone`,
`Drive Source Component = VehicleMesh`, `Drive Wheel Name = LM_Wheel_01` and `Drive Rotation Axis = Y`.
This follows the visible phase that the shared Blueprint averages or freezes independently of the physical wheel.
`Chaos Wheel Index = 12` still supplies that wheel's rolling radius from `Wheel Setups`.
For direct physical-wheel animation, `Chaos Wheel` with the same index is another option, illustrated by the capture below.
Travel uses the wheel's rotation change and runtime radius; on a custom model,
choose a consistent rotation source and radius.

<a id="rotation-sources"></a>

### Rotation-source settings

| Source | What drives Builder | Settings |
| --- | --- | --- |
| Wheel bone | The animated bone angle on the selected Skeletal Mesh | `Drive Offset From Wheel Rotation = On`, `Rotation Source = Skeletal Bone` |
| Physical Chaos wheel | A wheel angle from `Wheel Setups` | `Drive Offset From Wheel Rotation = On`, `Rotation Source = Chaos Wheel` |
| Linear side speed | Speed from your movement system, in cm/s | `Drive Offset From Wheel Rotation = Off`, `Animate From Track Speed = On`; update `Track Speed` |

The last option does not require Chaos. Both wheel-rotation options also use
`Chaos Wheel Index` to obtain the rolling radius.

- For wheel-driven travel enable `Drive Offset From Wheel Rotation`. It takes
  priority over `Animate From Track Speed`; the speeds are not added. Panzer IV
  retains both enabled, but wheel rotation owns travel. Disable wheel drive to use explicit speed.
- Choose `Rotation Source`: `Chaos Wheel` reads the physical wheel angle;
  `Skeletal Bone` reads the selected bone in `Drive Source Component`.
  **Both** modes need a valid `Chaos Wheel Index` for runtime radius.
- For a bone source, set `Drive Wheel Name` and `Drive Rotation Axis`.
- `Reverse Track Direction` is the normal manual direction switch.
- Do not repair an incorrect sign with a negative speed scale.

Builder motion and physical vehicle steering are separate systems. Builder only
converts wheel rotation into link travel distance.

{% include unreal-shot.html id='five-track-drive' %}

Without wheel drive, disable `Drive Offset From Wheel Rotation`, enable
`Animate From Track Speed` and supply side speed to `Track Speed` (cm/s).
`Set Distance Offset` supports explicit phase control. Do not let two paths
own the same phase at once.

Chassis steering and automatic gear changes belong to the vehicle, not
Builder. The included example and its optional RPM component are described
in [Chaos Vehicles integration]({{ '/docs/track-chaos-vehicle.en.html#example-steering' | relative_url }}).

## Expected result

- link count stays constant while the vehicle rocks;
- visual spacing is even;
- individual links do not flip;
- speed and direction match vehicle movement;
- each side’s travel matches its speed through a turn.

If also connecting the example side-control integration, test turning and gear
shifting separately. That verifies chassis movement, not Builder.

Runtime actions: [Blueprint nodes]({{ '/docs/track-blueprint-nodes.en.html' | relative_url }}).

## If it does not work {#troubleshooting}

Keep visual link-speed tuning separate from physical vehicle steering.
[Symptom-based troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Ground contact]({{ '/docs/track-ground-contact.en.html' | relative_url }})
[Next: quality and network →]({{ '/docs/track-quality-network.en.html' | relative_url }})
</div>
