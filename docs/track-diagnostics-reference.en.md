---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — Debug Drawing"
description: "Wheel-guide circles and the solved loop in Solver"
product: track
doc_section: diagnostics
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Reference</p>

# Solver debug drawing

Visual debugging lives in `Track Physics Solver` under `Debug Drawing`.
There is no separate diagnostics component to add. These editor-only
properties are not included in a cooked build.

## Check the shape

1. Open a vehicle child Blueprint and select `TrackSolver_L` or `TrackSolver_R`.
2. Under `Details → Debug Drawing`, enable wheel circles, the solved loop, or both.
3. Play in Editor and inspect that side while it moves. The circles show
   Solver guide constraints, not the list of physical Chaos wheels.
4. Turn drawing off afterward, especially before profiling performance.

{% include unreal-shot.html id='chaos-debug-drawing' %}

| Setting | Default | What it shows |
| --- | ---: | --- |
| `Draw Wheel Guide Circles` | Off | The contact circles and wheel constraints used by Solver. |
| `Draw Solved Track Loop` | Off | The final solved track contour. |
| `Draw Interval` (Advanced) | 0 s | Interval between drawing updates; 0 draws at each Solver update. It does not change the solve rate. |

Purple circles show Solver radii; the yellow line is the solved spline.

{% include unreal-shot.html id='reader-debug-panzer' %}

Debug drawing does not record point history, trace causes, or a “copy-ready”
log. For a bug report, include a screenshot of the affected side, reproduction
steps, Solver settings, and whether the problem first appears in the source
bones, guide circles, or solved loop. In a networked scene, also specify the
client role and selected `Full Physical` / `Cheap Remote` quality.

<div class="page-nav" markdown="1">
[← Troubleshooting]({{ '/docs/track-troubleshooting.en.html' | relative_url }})
[Blueprint nodes →]({{ '/docs/track-blueprint-nodes.en.html' | relative_url }})
</div>
