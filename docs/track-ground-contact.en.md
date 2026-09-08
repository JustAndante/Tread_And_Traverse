---
layout: default
lang: en
page_kind: reference
title: "Track — Ground Contact"
description: "Configure track surface queries and filtering"
product: track
doc_section: ground-contact
---

<p class="doc-breadcrumb">Build the track · Step 2 of 3</p>

# Ground contact

<div class="task-outcome" markdown="1">
**Result:** The track responds to terrain without treating the vehicle hull as ground.
</div>

## Before you start {#prerequisites}

A correct wheel-shaped loop and flat test terrain with configured collision.
[Wheel shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }}).

This configures automatic Solver contact. An authored spline without Solver
does not receive terrain fitting from these fields; your logic owns its shape.


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/ground-contact.svg' | relative_url }}" alt="Center and side probes under the lower run query World Static">
  <figcaption>One contact width controls the probe envelope; the surface filter controls what may be accepted.</figcaption>
</figure>

## Safe baseline

1. Keep `Surface Query Mode = World Static Only`.
2. Check that the terrain collision uses `WorldStatic`. The `Surface Object Types`
   list is used only in the separate `Object Types` query mode.
3. Start on a flat surface.
4. Test small bumps next and sharp transitions last.

## Width and offset

- `Track Contact Width` is the full query width in centimeters. Use the shoe
  width as a starting point; 0 keeps only the center query.
- `Ground Contact Offset` raises the loop above the detected surface to account
  for shoe thickness. Do not use it to correct wrong wheel radii.

{% include unreal-shot.html id='t80-track-ground' %}

## Expected result

- the track reacts to terrain but not to the vehicle hull or weapons;
- a flat surface does not alternate between competing hits;
- small bumps deform the loop smoothly;
- an old hit does not hold the track after a wheel lifts away.

All fields: [Surface Tracing]({{ '/docs/track-settings-reference.en.html#surface-tracing' | relative_url }}).

## If it does not work {#troubleshooting}

Reproduce the issue on flat terrain first and check the surface filter.
[Symptom-based troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Wheel shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }})
[Next: links and motion →]({{ '/docs/track-links-motion.en.html' | relative_url }})
</div>

