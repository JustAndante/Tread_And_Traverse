---
layout: default
lang: en
page_kind: reference
title: "Track — Ground Contact"
description: "Configure track surface queries and filtering"
product: track
doc_section: ground-contact
---

<p class="doc-breadcrumb">Additional setup / Surface</p>

# Ground contact

<div class="task-outcome" markdown="1">
**Result:** The track responds to terrain without treating the vehicle hull as ground.
</div>

## Before you start {#prerequisites}

A correct wheel-shaped loop and flat test terrain with configured collision.
[Wheel shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }}).

An included variant already has baseline contact settings. Use this page if
the track hits the hull, ignores terrain, or must accept a different surface
type in your level. The [overview]({{ '/docs/track-physics-solver.en.html' | relative_url }})
is enough for a first result.

This configures automatic Solver contact. An authored spline without Solver
does not receive terrain fitting from these fields; your logic owns its shape.


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/ground-contact.svg' | relative_url }}" alt="Center and side probes under the lower run query World Static">
  <figcaption>One contact width controls the probe envelope; the surface filter controls what may be accepted.</figcaption>
</figure>

## Safe baseline

1. In the Solver, keep `Surface Query Mode = World Static Only` and
   `Enable Ground Tracing = On`. The hull and other movable objects then
   cannot become accepted track terrain.
2. Check that the ground blocks collision and has object type `WorldStatic`.
   `Surface Object Types` does not apply in this mode.
3. In Play, drive on flat ground first: the lower run should stay above the
   floor without sticking to the hull. Then cross a low bump slowly: the
   loop should respond without jumping to a competing hit.

`World Static Only` cannot follow a **moving** platform. Choose
`Object Types` and explicitly include that platform's collision type.
Do not broaden the filter to compensate for wrong radii or bones; correct
the wheel shape first.

<a id="width-and-offset"></a>

## Width and offset {#width-offset}

- `Track Contact Width` is the distance between the outer transverse samples in centimeters. Use the shoe
  width as a starting point; 0 keeps only the center query.
  Positive width uses at least three transverse samples — center and both edges —
  even with `Auto Trace Fan Count = 1`. This applies to traced modes, not Cheap Remote.
- `Ground Contact Offset` raises the loop above the detected surface to account
  for shoe thickness. Do not use it to correct wrong wheel radii.

{% include unreal-shot.html id='reader-panzer-ground-context' directed=true %}

### Visual width and query width {#contact-width}

**Track Contact Width** does not stretch links. Visible width comes from the mesh
and Builder's transverse **Instance Scale**. For `SM_Track`, that axis is **Y**.
**Y = 1.2** adds 20% width without changing X length or Z thickness.
Panzer IV retains **Instance Scale = (1, 1, 1)** and sets Solver's query width to **44 cm**.

With **Ground Trace Shape = Sphere**, each sample has its own
[Ground Trace Radius]({{ '/docs/track-settings-reference.en.html#ground-trace-radius' | relative_url }}).
The outer reach therefore extends beyond the outer sample centers: the saved
**44 cm** width and **4 cm** radius can cover **52 cm** in total. **Line** queries add no radius.
Check both settings at a step edge; **44 cm** is an example value to adapt to your own geometry.

<figure class="doc-figure">
  <a href="{{ '/assets/images/track/contact-width.en.svg' | relative_url }}" target="_blank" rel="noopener"><img src="{{ '/assets/images/track/contact-width.en.svg' | relative_url }}" width="1000" height="360" alt="Top view: Instance Scale changes link width; Track Contact Width defines surface query width"></a>
  <figcaption>Independent width settings. Purple dashes are the spline; green dots are center and edge samples.</figcaption>
</figure>

1. Measure your link's transverse width including instance scale.
2. Set the distance between the outer samples, not half of it, in Solver's **Track Contact Width**. Start with the link width and account for the extra reach of spherical queries.
3. Cross the edge of a low step and check that queries cover the track without accepting distant terrain beyond its edge.

Correct narrow or wide visible links with the mesh or Builder's **Y** scale.
Correct narrow or wide query coverage with Solver's **Track Contact Width**.
Separate connectors use **Connector Scale**.
[Visual-width setup in your own Pawn]({{ '/docs/track-own-pawn-builder.en.html#link-width' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-builder-current' directed=true %}

### Shoe thickness below the spline {#shoe-thickness}

Solver calculates a **spline line**; Builder places three-dimensional links along it.
If part of a shoe extends below that line, putting the spline at floor level puts that part inside the floor.
**Ground Contact Offset** leaves space between the surface and the spline for it.

<figure class="doc-figure">
  <a href="{{ '/assets/images/track/shoe-thickness.en.svg' | relative_url }}" target="_blank" rel="noopener" aria-label="Open shoe-thickness diagram at full size"><img src="{{ '/assets/images/track/shoe-thickness.en.svg' | relative_url }}" width="1000" height="330" alt="Side section: the spline is Ground Contact Offset above the surface, with the lower shoe thickness in between"></a>
  <figcaption>Cross-section diagram. Account for the thickness below the spline, not the mesh's total height.</figcaption>
</figure>

Select the side's Solver and adjust **Ground Contact Offset** under **Details → Setup → Trace**
on flat ground. The shoe bottom should touch the surface without sinking into it or leaving a visible gap.
Account for the mesh pivot, scale and Builder's **Local Offset**; the value is not always half the thickness.
Do not use it instead of correcting [wheel radii]({{ '/docs/track-wheel-shape.en.html#verify-the-radii' | relative_url }}).

## Expected result

- the track reacts to terrain but not to the vehicle hull or weapons;
- a flat surface does not alternate between competing hits;
- small bumps deform the loop smoothly;
- an old hit does not hold the track after a wheel lifts away.

All fields: [Surface Tracing]({{ '/docs/track-settings-reference.en.html#surface-tracing' | relative_url }}).

## If it does not work {#troubleshooting}

| Symptom | First check |
| --- | --- |
| The loop catches the hull | Restore `World Static Only`; in `Trace Channel` mode the hull may block the chosen channel. |
| The loop misses the ground | Check `WorldStatic`, `Enable Ground Tracing`, trace length and start height, then hit-acceptance limits. |
| The loop jumps between surfaces | Find competing collisions on flat ground, then check contact width and the selected filter. |

[Troubleshoot other symptoms]({{ '/docs/track-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Wheel shape]({{ '/docs/track-wheel-shape.en.html' | relative_url }})
[Next: links and motion →]({{ '/docs/track-links-motion.en.html' | relative_url }})
</div>

