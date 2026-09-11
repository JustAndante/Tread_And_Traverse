---
layout: default
lang: en
page_kind: reference
title: "Track — Wheel Shape"
description: "Configure wheel bones, radii, and the track shape around the running gear"
product: track
doc_section: wheel-shape
---

<p class="doc-breadcrumb">Build the track · Step 1 of 3</p>

# Shape around wheels

<div class="task-outcome" markdown="1">
**Result:** A closed loop wraps the correct wheels; suspension changes its shape without changing point count.
</div>

## Before you start {#prerequisites}

This page configures Solver to read wheel-bone positions and build a spline
around the wheels. An authored spline without Solver does not need these bindings.
[Quick start]({{ '/docs/track-physics-solver.en.html' | relative_url }}).


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/wheel-shape.svg' | relative_url }}" alt="Front and rear end wheels, road wheels, and top rollers">
  <figcaption>Map wheel roles to rig bones first, then tune the wrap radii.</figcaption>
</figure>

This defines the initial track loop. Make the wheel shape correct before adding
ground contact.

{% include track-bone-hierarchy.md %}

## Prepare the bones

1. Use consistently numbered road-wheel bones.
2. Use separate prefixes for the left and right sides.
3. Bind end wheels and support rollers separately.
4. `Generate Controls On BeginPlay` is enabled by default: initial control points
   are generated at startup. See the [node reference]({{ '/docs/track-blueprint-nodes.en.html' | relative_url }})
   for explicit regeneration after structural changes.

{% include unreal-shot.html id='t80-track-road-wheels' %}

## Verify the radii

- Solver radius describes wheel-to-spline contact geometry.
- Wheel-driven travel uses angle and the runtime Chaos wheel radius, not the
  Solver geometry radius. Manual travel uses `Track Speed` in cm/s and needs
  no Chaos radius.
- Add a support roller only where the upper run should actually be supported.

{% include unreal-shot.html id='t80-track-end-wheels' %}

{% include unreal-shot.html id='t80-track-top-rollers' %}

## Expected result

- the loop follows the intended side of every wheel;
- left and right sides are symmetrical;
- end transitions have no sharp kink;
- suspension movement changes shape without changing point count.

All fields: [Geometry Source and Wheels]({{ '/docs/track-settings-reference.en.html#geometry-source' | relative_url }}).

## If it does not work {#troubleshooting}

Check bone names and order before changing radii or ground contact.
[Symptom-based troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Guide]({{ '/docs/track-physics-solver.en.html' | relative_url }})
[Next: ground contact →]({{ '/docs/track-ground-contact.en.html' | relative_url }})
</div>


