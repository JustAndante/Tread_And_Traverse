---
layout: default
title: "Track Blueprint nodes — English"
description: "Blueprint node reference for Track Spline Builder and Track Physics Solver"
lang: en
page_kind: reference
product: track
doc_section: nodes
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Reference</p>

# Track Blueprint nodes

Nodes for manual setup and control of `Track Spline Builder` and
`Track Physics Solver`. Each table row shows a native Unreal Editor 5.4 screenshot with Advanced pins expanded. Select an image to open it at full size.

This reference covers all **26** BlueprintCallable/BlueprintPure functions declared by the Track plugin, including two internal calls. Inherited Unreal Engine nodes and compatibility property Getter/Setter accessors are outside that function list.

## Normal graph

There is no universal required
`Generate Controls From Wheel Rig → Rebuild Track → Set Track Speed` chain.
Automatic startup is configured in Details. Builder without Solver reads an
authored spline; wheel-rig generation belongs only to the Solver route.

Configure the components first. Manual calls serve separate purposes:

| Task | When to call |
| --- | --- |
| `Generate Controls From Wheel Rig` | Recreate control points after changing bones or radii when you manage generation manually. |
| `Rebuild Track` | Recreate links after changing the mesh, count or build settings. Not every frame. |
| `Set Track Speed` / `Set Distance Offset` | Drive link travel explicitly instead of reading wheel rotation. |

These are separate actions, not a startup sequence. For your own vehicle, start
with [component setup]({{ '/docs/track-manual-integration.en.html#components' | relative_url }}).

{% include unreal-shot.html id='reader-startup' %}

<a id="builder-nodes"></a>

## Track Spline Builder — Core

| Node | Use | Result |
|---|---|---|
| `Rebuild Track` | After changing the spline, mesh, link count, connectors, or orientation. | Recreates all instances and returns the resulting count. |
| `Update Track Offset` | When topology is already built and only link travel changed. | Updates transforms without a full rebuild. |
| `Set Distance Offset` | To control the link position around the closed loop directly. | Stores the offset and optionally updates instances immediately. |
| `Set Track Speed` | To drive automatic link travel while `Animate From Track Speed` is enabled. | Changes the travel speed along the spline. |

## Track Spline Builder — Diagnostics and Advanced

| Node | Purpose |
|---|---|
| `Get Expected Link Count` | Calculates the expected main-link count without rebuilding instances. |
| `Clear Auto Created Instances` | Clears link and connector instances in outputs resolved by Builder references or names, including explicitly assigned outputs. The ISM components themselves remain. |

## Stateless Track Spline Builder nodes

These Blueprint Function Library calls are for graphs that intentionally supply every dependency instead of using a component.

| Node | Purpose |
|---|---|
| `Rebuild Track From Spline` | Builds an ISM layer from the supplied spline, mesh, and build settings. |
| `Update Track Offset From Spline` | Updates existing instance transforms without changing topology. |
| `Calculate Track Link Count` | Calculates the link count without creating instances. |

The component API is preferred for vehicles because it retains settings, orientation state, and scratch storage between frames.

## Track Spline Builder — Movement phases

These pure functions return a new phase; they do not update link instances. Their compact Blueprint nodes omit pin labels, so the inputs are named here.

| Node | Purpose |
|---|---|
| `Advance Wheel Rotation Phase` | Adds `Current Angle Degrees` and `Delta Angle Degrees`, wrapping the result to an equivalent bounded angle. `Freeze Motion` preserves the previous phase. Returns degrees. |
| `Advance Track Distance Phase` | Adds `Current Distance` and `Delta Distance`, wrapping around the closed `Track Spline` length while retaining overshoot. Returns centimetres. |

<a id="solver-nodes"></a>

## Track Physics Solver — Core

| Node | Use | Result |
|---|---|---|
| `Generate Controls From Wheel Rig` | After assigning the skeletal mesh, side, wheel naming, and radii. | Rebuilds the control layout from the configured wheel rig and refreshes setup status. |
| `Update Track Physics Spline` | Only for a custom solve schedule with automatic Tick disabled. | Advances the simulation by `Delta Time`, writes the solved loop, and returns its point count. |

## Track Physics Solver — Setup

| Node | Purpose |
|---|---|
| `Auto Assign Components` | Searches the owner for suitable spline, source mesh, and track builder components. Verify the resolved references afterward. |
| `Validate Setup` | Checks dependencies, wheels, control points, and primary constraints; returns the issue count. |

## Track Physics Solver — Advanced

| Node | Purpose |
|---|---|
| `Rebuild Track Physics Spline` | Runs an immediate full solve. `Snap` accepts the new position without a transition. |
| `Reset Track Physics State` | Clears accumulated positions, velocities, contact memory, and inertia. |

## Track Physics Solver — Runtime Quality

| Node | Purpose |
|---|---|
| `Refresh Runtime Quality Selection` | Immediately reevaluates local ownership and camera distance after possession, camera, or settings changes. |
| `Set External Runtime Quality` | Supplies the local non-replicated value consumed by the `External` policy. |
| `Clear External Runtime Quality` | Clears the external value and returns `External` to `Manual / Fallback Quality`. |
| `Get Effective Runtime Quality` | Returns the quality currently used on this machine after policy selection. |

The policy itself remains fully editable in Details or Blueprint. Selection is
local by design; do not replicate the result unless your game deliberately
wants every client to use the same visual cost.

## Track Physics Solver — Diagnostics

| Node | Purpose |
|---|---|
| `Get Solved Track Point Count` | Returns the point count from the latest solved physical loop. |

## Track Physics Solver — Internal call

| Node | Purpose |
|---|---|
| `Rebuild Track Spline Now` | Internal wrapper for `Rebuild Track Physics Spline` with `Snap = true`. Marked `BlueprintInternalUseOnly`; use the public rebuild node in your own graph. |

## Common mistakes

- Do not run `Rebuild Track` every frame; use an offset-only update for movement.
- Do not combine automatic Tick with manual `Update Track Physics Spline` calls.
- Reset physics or perform a snapped rebuild after changing control-point topology.
- The builder must read the same target spline written by its paired solver.

## Demo vehicle helpers

| Node | Purpose |
|---|---|
| `Apply Tracked Vehicle Differential Drive (Internal)` | Demo-internal Chaos steering bridge: drives the outer side and brakes the inner side. Not a required track-build call. |
| `Get Tracked Vehicle Engine RPM` | Returns symmetric RPM from both wheel groups or the optional shared smoothed RPM component. |
| `Set Tracked Vehicle Automatic Downshift Guard Enabled` | On a **Tracked Vehicle Engine RPM** component, enables or disables only the turn downshift guard. It does not change spline calculation or symmetric RPM. |
