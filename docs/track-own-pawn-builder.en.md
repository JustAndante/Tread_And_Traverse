---
layout: default
lang: en
page_kind: reference
title: "Track — Your own Pawn — Builder and checks"
description: "Components, Solver and Builder settings, and track startup in your own Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Your own Pawn</p>

# Your own Pawn — Builder and checks

## Configure Builder {#links}

Select **TrackBuilder_L** in **Components**. The settings below are for Panzer IV's left side.

### Spline {#builder-source}

Set **Source Spline = TrackSpline_L** under **Details → Track**.
This is the spline selected by Solver's **Target Spline**.

{% include unreal-shot.html id='reader-builder-bindings' %}

### Links and travel {#builder-geometry}

The current demo uses **Skeletal Bone**: the track follows its side's visible wheel.
If Blueprint stops that wheel in the air, track travel stops too.
**Chaos Wheel** reads the physical wheel directly and does not account for this animation stop.
[Set up Skeletal Bone or another travel source]({{ '/docs/track-links-motion.en.html#rotation-sources' | relative_url }}).

1. **Link mesh.** Set **Track Link Mesh = SM_Track**. Builder places its instances along **Source Spline**. [Mesh roles]({{ '/docs/track-links-motion.en.html#mesh-roles' | relative_url }}).
2. **Count and spacing.** Enable **Use Fixed Link Count**, set **Link Count = 101** and keep **Distribute Evenly Around Spline** enabled. [Count or target spacing]({{ '/docs/track-links-motion.en.html#link-count-spacing' | relative_url }}).
3. **Orientation.** Select **Orientation Mode = Planar Track**. **X** is the mesh's travel axis and **Z** its normal. [Mesh-axis setup and alternatives]({{ '/docs/track-links-motion.en.html#orientation' | relative_url }}).
4. **Travel.** Enable **Drive Offset From Wheel Rotation**; select **Rotation Source = Skeletal Bone**, **Drive Source Component = VehicleMesh**, **Drive Wheel Name = LM_Wheel_01**, **Drive Rotation Axis = Y**. **Chaos Wheel Index = 12** supplies the rolling radius, not the visible angle. It is the first left road wheel's zero-based array index.

{% include unreal-shot.html id='reader-panzer-builder-current' directed=true %}

### Visual link width {#link-width}

Under **Details → Track → Settings → Instance Scale**, scale the transverse mesh axis.
For `SM_Track`, **X** is along the track, **Y** is across it and **Z** is the normal.
For width only, change **Y**, not all three axes: **Y = 1.2** adds 20% width.
That is an action example; Panzer IV retains **Instance Scale = (1, 1, 1)**.

Then match Solver's **Track Contact Width** and the separate connector's **Connector Scale**.
The Solver field does not stretch the mesh.
[Visual width versus query coverage]({{ '/docs/track-ground-contact.en.html#contact-width' | relative_url }}) includes a top-view diagram.

### Connectors {#builder-connectors}

If the model uses a separate connector mesh, enable **Build Connector Layer**
and set **Connector Mesh = SM_Connector** for the supplied example.
Panzer IV uses **Connector Distance Offset = 7.812905 cm** to position connectors between links,
zero **Connector Local Offset / Connector Rotation Offset**, and **Connector Scale = (1, 1, 1)**.
Other meshes need their own offsets. [Connector fields]({{ '/docs/track-builder-settings.en.html#build-connector-layer' | relative_url }}).

{% include unreal-shot.html id='reader-builder-connectors' %}

### ISM output {#builder-output}

The example has existing output components: **Track Output = TrackLinks_ISM_L**,
**Connector Output = TrackConnectors_ISM_L**; **Auto Create Instanced Mesh** is therefore off.
If you have no outputs, enable automatic creation and use distinct names on each side.
[Automatic output fields]({{ '/docs/track-builder-settings.en.html#output-components' | relative_url }}).

The capture below shows the **automatic-creation alternative**, not Panzer IV's saved off state.

{% include unreal-shot.html id='reader-auto-output' %}

### Other side {#other-side}

Repeat for the other side with its spline, Builder, bones, index and outputs.
The right side uses the `_R` component suffix, **RM_Wheel_01** and **Chaos Wheel Index = 2**.

## All changed Builder settings {#example-deltas}

Saved TrackBuilder_L versus a new native component. Unchanged fields and alternatives are described in the [complete Builder reference]({{ '/docs/track-builder-settings.en.html' | relative_url }}).

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| [`Source Spline`]({{ '/docs/track-builder-settings.en.html#source-spline' | relative_url }}) | None → TrackSpline_L | This side's authored or Solver-generated spline. |
| `Track Output` | None → TrackLinks_ISM_L | ISM/HISM component receiving the main links. |
| [`Track Link Mesh`]({{ '/docs/track-builder-settings.en.html#track-link-mesh' | relative_url }}) | None → SM_Track | Mesh for one shoe or link. |
| [`Build Connector Layer`]({{ '/docs/track-builder-settings.en.html#build-connector-layer' | relative_url }}) | Off → On | Enables a second evenly paired instance layer. |
| `Connector Output` | None → TrackConnectors_ISM_L | ISM/HISM receiving connector instances; separate from the main-link output. |
| `Connector Mesh` | None → SM_Connector | Optional second-layer mesh, normally the part joining adjacent shoes. |
| `Auto-Created Connector ISM Name` | TrackConnectors_ISM → TrackConnectors_ISM_L | Name assigned to an automatically created connector output. |
| [`Connector Distance Offset`]({{ '/docs/track-builder-settings.en.html#connector-distance-offset' | relative_url }}) | 14 → 7.812905 | Travel offset in cm relative to a link |
| [`Link Count`]({{ '/docs/track-builder-settings.en.html#link-count' | relative_url }}) | 96 → 101 | Number of main links in the closed loop. |
| `Planar Tangent Sample Distance` | 8 → 10 | Tangent sampling distance in cm, using at least half the actual pitch. |
| [`Use Fixed Link Count`]({{ '/docs/track-builder-settings.en.html#use-fixed-link-count' | relative_url }}) | Off → On | Preserves the configured number of links when spline length changes |
| [`Orientation Mode`]({{ '/docs/track-builder-settings.en.html#orientation-mode' | relative_url }}) | SplineRotation → PlanarTrack | `Planar Track` derives orientation from the loop plane; `Spline Rotation` uses full spline rotation |
| `Auto Create Instanced Mesh` | On → Off | Existing outputs are assigned manually in this example. |
| `Auto-Created Track ISM Name` | TrackLinks_ISM → TrackLinks_ISM_L | Name assigned to an automatically created main-link output. |
| `Animate From Track Speed` | Off → On | Saved speed fallback; wheel-rotation drive takes priority. |
| [`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.en.html#drive-offset-from-wheel-rotation' | relative_url }}) | Off → On | Derives traveled distance from wheel rotation |
| `Drive Source Component` | None → VehicleMesh | The single rotation-source component. |
| `Drive Wheel Name` | LB_Wheel_08 → LM_Wheel_01 | Bone supplying angular travel in `Skeletal Bone` mode. |
| [`Chaos Wheel Index`]({{ '/docs/track-builder-settings.en.html#chaos-wheel-index' | relative_url }}) | 0 → 12 | Physical wheel supplying the rolling radius. |

## Startup and checks {#startup}

<a id="verify"></a>

Keep Solver's default **Automatic Initialization / Solve Every Tick** enabled.
It initializes the connected Builder and updates it after solving.

In Play, check:

- The spline wraps the running gear on both sides.
- The lower run follows the accepted ground surface.
- Forward, reverse and turns produce the right link-travel direction for each side.

[Diagnose travel or wheel-source problems]({{ '/docs/track-links-motion.en.html#troubleshooting' | relative_url }}).

<div class="page-nav" markdown="1">
[← Solver]({{ '/docs/track-own-pawn-solver.en.html' | relative_url }})
</div>
