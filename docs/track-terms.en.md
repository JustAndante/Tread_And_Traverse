---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — terms"
description: "Running gear, wheels, links, connectors, spline, Solver and Builder"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Terms</p>

# Terms

The guide uses these names consistently. Unreal field and component names stay unchanged so they can be found in the editor.

## Vehicle and running gear {#running-gear}

**Vehicle** means the complete controlled Pawn: chassis, running gear, movement and both tracks.
**Running gear** includes road wheels, return rollers and suspension. Its Skeletal Mesh bones supply positions and rotation; it does not mean only the lower row.

### Wheels and return rollers {#rollers}

- **Road Wheels** support the vehicle through the lower track run.
- **Top Rollers** support the upper run. Some layouts do not have them.
- **End Wheels** close the front and rear wrap. Their mechanical drive roles depend on the vehicle; the Unreal fields remain `Front End Wheel` and `Rear Drive Wheel`.

These are Solver geometry groups, not a requirement to add every bone to Chaos `Wheel Setups`. See [Pawn preparation]({{ '/docs/track-manual-integration.en.html#physics-wheels' | relative_url }}).

## Links and connectors {#links-connectors}

A **link** is one repeating element of the track. Builder places instances of its Static Mesh along the spline.
A **connector** is an optional separate mesh between adjacent links, rendered as an additional layer.

## Spline and track {#track}

A **spline** is the line describing the loop shape, not the visible chain itself.
The **track** is the result of two components, **Solver and Builder**: the spline supplies shape and the links placed along it form the visible chain, with connectors if used.

## Solver and Builder {#components}

### Solver {#solver}

**Track Physics Solver** calculates the shape from running-gear bones and surface contact, then writes it to a Spline Component.
`Physical Chain` simulates calculation points, not individual rigid bodies for every link mesh. Solver does not replace the Chaos suspension or engine.

### Builder {#builder}

**Track Spline Builder** places link and connector meshes along the spline and advances them using the selected source for that side. It does not move the chassis or animate Skeletal Mesh bones.

Setup: [Solver]({{ '/docs/track-own-pawn-solver.en.html' | relative_url }}) → [Builder]({{ '/docs/track-own-pawn-builder.en.html' | relative_url }}).

## Chaos and calculation quality {#chaos-quality}

**Chaos Vehicles** handles vehicle movement physics in Unreal. Its movement component, physical wheel classes and suspension are configured separately from visual tracks.
[Epic's official UE 5.4 Chaos vehicle setup guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

**Full Physical** and **Cheap Remote** are track-shape calculation levels, not different levels of chassis movement physics. See [quality modes]({{ '/docs/track-quality-network.en.html' | relative_url }}).
