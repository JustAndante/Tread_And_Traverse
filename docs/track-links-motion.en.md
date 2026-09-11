---
layout: default
lang: en
page_kind: reference
title: "Track — Links and Motion"
description: "Configure link count, orientation, direction, and speed"
product: track
doc_section: links-motion
---

<p class="doc-breadcrumb">Build the track · Step 3 of 3</p>

# Links and motion

<div class="task-outcome" markdown="1">
**Result:** Links keep their count and travel in the expected direction and at the expected speed.
</div>

## Before you start {#prerequisites}

A working authored or Solver-generated loop and a link mesh with known local axes.
Choose either wheel-driven travel or an explicit track-speed input. For automatic terrain following, finish [ground contact]({{ '/docs/track-ground-contact.en.html' | relative_url }}) first.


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
{% include unreal-shot.html id='t80-link-mesh-preview' %}
{% include unreal-shot.html id='t80-connector-mesh-preview' %}
</div>

T‑80 example: `Track Link Mesh = SM_Track`, `Connector Mesh = SM_TrackConnector`.
Its connector layer uses `Connector Distance Offset = 8 cm` along the spline.
This matches these mesh pivots; it is not a universal half-pitch value or a
sideways offset.

## Place the links

1. Select `Track Link Mesh` and the matching side's `Source Spline`.
2. In `Settings`, enable `Use Fixed Link Count`, set `Link Count`, and
   keep `Distribute Evenly Around Spline` enabled.
3. If the links face sideways, check `Mesh Forward Axis`, `Mesh Normal Axis`
   and the source mesh orientation.
4. For a separate connector, enable `Build Connector Layer` and assign
   `Connector Mesh`. `Connector Distance Offset` moves it along the track
   relative to the main link.

{% include unreal-shot.html id='t80-track-mesh' %}

{% include unreal-shot.html id='t80-track-connectors' %}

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

### Chaos drive details: wheel index and radii {#wheel-index}

`Chaos Wheel Index` is a zero-based entry in `Wheel Setups`. Builder uses that
wheel's runtime rolling radius. In `Chaos Wheel` mode it also supplies the
rotation angle; in `Skeletal Bone` mode the angle comes from `Drive Wheel Name`
on `Drive Source Component`.

One Builder advances every link on its side by the same distance, so one
consistent rotation source is sufficient. This index neither selects the
vehicle's only driven wheel nor synchronizes its physical Chaos wheels.

In the T‑80, traction and ground contact are calculated at the lower physical
Chaos road wheels. The visible rear sprocket and other wheels are animated from
side data: this adapts Chaos' wheeled model to a tracked undercarriage. Their
angles need not be equal; at the same linear speed, angular speed depends on radius.

The left Builder reads the angle of `LM_Wheel_01` and the radius of Chaos wheel
`6`, bound to `LM_Wheel_01_Virtual`. Travel is the angle change in radians
multiplied by the selected wheel's radius. Reading a differently sized rear
wheel's angle while retaining a road-wheel radius produces incorrect track speed.
Use a matching angle/radius pair on a custom model.

<a id="rotation-sources"></a>

### Rotation-source settings

| Source | What drives Builder | Settings |
| --- | --- | --- |
| Wheel bone | The animated bone angle on the selected Skeletal Mesh | `Drive Offset From Wheel Rotation = On`, `Rotation Source = Skeletal Bone` |
| Physical Chaos wheel | A wheel angle from `Wheel Setups` | `Drive Offset From Wheel Rotation = On`, `Rotation Source = Chaos Wheel` |
| Linear side speed | Speed from your movement system, in cm/s | `Drive Offset From Wheel Rotation = Off`, `Animate From Track Speed = On`; update `Track Speed` |

The last option does not require Chaos. Both wheel-rotation options also use
`Chaos Wheel Index` to obtain the rolling radius.

- For wheel-driven travel enable `Drive Offset From Wheel Rotation` and disable
  `Animate From Track Speed`.
- Choose `Rotation Source`: `Chaos Wheel` reads the physical wheel angle;
  `Skeletal Bone` reads the selected bone in `Drive Source Component`.
  **Both** modes need a valid `Chaos Wheel Index` for runtime radius.
- For a bone source, set `Drive Wheel Name` and `Drive Rotation Axis`.
- `Reverse Track Direction` is the normal manual direction switch.
- Do not repair an incorrect sign with a negative speed scale.

Builder motion and physical vehicle steering are separate systems. Builder only
converts wheel rotation into link travel distance.

{% include unreal-shot.html id='t80-track-drive' %}

Without wheel drive, disable `Drive Offset From Wheel Rotation`, enable
`Animate From Track Speed` and supply side speed to `Track Speed` (cm/s).
`Set Distance Offset` supports explicit phase control. Do not let two paths
own the same phase at once.

## Physical steering example {#vehicle-steering}

The demonstration integration (T‑80 example) uses **clutch-braking**: the outer track receives
additional drive torque while the inner track receives braking torque.
Longitudinal drive, automatic shifting, transmission ratios, RPM, and speed
limits remain owned by Chaos.

Steering torque is calculated as:

`Maximum Drive Torque × Turn Gear Ratio × |Turn Input|`

- `Maximum Drive Torque` is the base torque for independent side control.
- `Turn Gear Ratio` is a positive steering-response multiplier. It is **not** a
  Chaos transmission gear ratio.
- `Turn Input` controls steering direction and intensity.
- Increase `Turn Gear Ratio` in small steps: it strengthens both outer-track
  drive and inner-track braking.

Do not compensate for weak steering by changing Chaos gear ratios. That changes
the whole transmission rather than side steering only.

{% include unreal-shot.html id='t80-steering-ratio' %}

## T‑80 example: RPM and automatic downshifting {#rpm-and-automatic-downshifting}

`Tracked Vehicle Engine RPM` is recommended for independent side control with
Chaos. See [RPM component setup]({{ '/docs/track-chaos-vehicle.en.html#rpm-component' | relative_url }})
for its purpose, wheel grouping and connection to RPM consumers.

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
