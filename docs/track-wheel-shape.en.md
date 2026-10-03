---
layout: default
lang: en
page_kind: reference
title: "Track — Wheel Shape"
description: "Configure wheel bones, radii, and the track shape around the running gear"
product: track
doc_section: wheel-shape
---

<p class="doc-breadcrumb">Track setup / Bones and loop</p>

# Shape around wheels

<div class="task-outcome" markdown="1">
**Result:** A closed loop wraps the correct wheels; suspension changes its shape without changing point count.
</div>

## Before you start {#prerequisites}

This page configures Solver to read wheel-bone positions and build a spline
around the wheels. An authored spline without Solver does not need these bindings.
[Overview]({{ '/docs/track-physics-solver.en.html' | relative_url }}).


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/wheel-shape.svg' | relative_url }}" alt="Front and rear end wheels, road wheels, and top rollers">
  <figcaption>Map wheel roles to rig bones first, then tune the wrap radii.</figcaption>
</figure>

This defines the initial track loop. Make the wheel shape correct before adding
ground contact.

{% include track-bone-hierarchy.md %}

## Match bones and regenerate the loop

1. Use consistently numbered road-wheel bones.
2. Use separate prefixes for the left and right sides.
3. Bind end wheels and support rollers separately.
4. Set each group's radii and select this side's **Target Spline**. With default
   **Automatic Initialization**, Solver creates the loop when Play starts.
   Replacing a rig also requires matching **Source Mesh Component** and its bone names;
   a saved example layout is not a preset for unrelated bones.

{% include unreal-shot.html id='five-track-road-wheels' %}

## Verify the radii

- Solver radius describes wheel-to-spline contact geometry.
- Wheel-driven travel uses angle and the runtime Chaos wheel radius, not the
  Solver geometry radius. Manual travel uses `Track Speed` in cm/s and needs
  no Chaos radius.
- Add a support roller only where the upper run should actually be supported.

{% include unreal-shot.html id='five-track-end-wheels' %}

{% include unreal-shot.html id='five-track-top-rollers' %}

### Replacing the rig during play {#runtime-wheel-change}

After replacing a Skeletal Mesh, bone names or radii in Blueprint, update the
corresponding Solver fields. With **Solve Every Tick** enabled, Solver detects
changed generation inputs and refreshes its control-point bindings automatically.
Normal suspension motion updates the centers without regenerating those bindings.

For an immediate solve, call **Rebuild Track Physics Spline** with **Snap**.
Use **Generate Controls From Wheel Rig** only when an explicit regeneration is needed;
do not generate every frame. [Automatic refresh rules]({{ '/docs/track-settings-reference.en.html#automatic-controls' | relative_url }}).

## Expected result

- the loop follows the intended side of every wheel;
- left and right sides are symmetrical;
- end transitions have no sharp kink;
- suspension movement changes shape without changing point count.

All fields: [Geometry Source and Wheels]({{ '/docs/track-settings-reference.en.html#geometry-source' | relative_url }}).

## If it does not work {#troubleshooting}

| Symptom | Check first |
| --- | --- |
| The loop follows the old vehicle | Check Source Mesh Component and bone names. An invalid new binding does not replace saved controls. Correct the source, then solve; use Generate Controls From Wheel Rig for an explicit regeneration. [Refresh rules]({{ '/docs/track-settings-reference.en.html#automatic-controls' | relative_url }}). |
| The road-wheel row stops early | With `Auto Detect Wheel Counts`, check consecutive indices, `First Road Wheel Index`, and `Road Wheel Index Digits`; in manual mode check `Road Wheel Count`. |
| The loop wraps the wrong wheels | Match names against the Skeleton Tree and check `Source Mesh Component` before changing radii. |
| Left and right differ | Compare prefixes, suffixes, and end-wheel names in the two Solvers. |

[Other symptoms]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Guide]({{ '/docs/track-physics-solver.en.html' | relative_url }})
[Next: ground contact →]({{ '/docs/track-ground-contact.en.html' | relative_url }})
</div>


