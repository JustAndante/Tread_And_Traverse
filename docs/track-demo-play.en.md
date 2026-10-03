---
layout: default
lang: en
page_kind: reference
title: "Track Spline Builder — installation and demo"
description: "Fab installation, the VehicleDemo map, and controls for five running-gear layouts"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Demo</p>

<a id="running-the-demo"></a>

# Installing the plugin and running the demo

The `VehicleDemo` map contains five running-gear layouts: T-34, Panzer IV,
Panther, Churchill, and Sherman.

## Installation {#install}

### Install from Fab {#fab-install}

1. In Epic Games Launcher, open **Unreal Engine → Library → Fab Library** and find Track Spline Builder.
2. Select **Install to Engine**, choose a compatible Unreal Engine version, and confirm the installation.

For downloading and choosing an engine version, see
[Epic's guide: installing plugins from Fab](https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-plugins-in-unreal-engine#installingpluginsfromfab).

### Enable Track Spline Builder {#enable-track-plugin}

1. Open your project in the engine version where you installed the plugin.
2. Open **Edit → Plugins** and search for **Track Spline Builder**.
3. Enable the checkbox beside the plugin. Confirm the beta warning if shown.

{% include unreal-shot.html id='reader-plugin-track-spline-builder' %}

### Enable dependencies {#enable-dependencies}

Chaos Vehicles and Enhanced Input ship with Unreal Engine; they do not need a separate Fab installation.
Track Spline Builder declares both as dependencies. Leave their checkboxes enabled if already selected.

**[Chaos Vehicles (`ChaosVehiclesPlugin`)](https://dev.epicgames.com/documentation/unreal-engine/chaos-vehicles)**
handles vehicle motion, physical wheel contact, and suspension.

1. In the same **Edit → Plugins** window, search for **Chaos Vehicles**.
2. Enable **Chaos Vehicles** and confirm a warning if shown.

{% include unreal-shot.html id='reader-plugin-chaos-vehicles' %}

**[Enhanced Input (`EnhancedInput`)](https://dev.epicgames.com/documentation/unreal-engine/enhanced-input-in-unreal-engine)**
is used by the demo vehicles' [input assets]({{ '/docs/track-physics-solver.en.html#input-assets' | relative_url }}).
The current plugin descriptor also enables it, so keep both dependencies enabled for the demo.

1. Search for **Enhanced Input** in **Edit → Plugins**.
2. Enable its checkbox.

{% include unreal-shot.html id='reader-plugin-enhanced-input' %}

Save your open assets and restart the editor after enabling the plugins.
After restarting, check that all three checkboxes are still enabled.
For warnings and restart behavior, see
[Epic's guide: enabling a plugin in a project](https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-plugins-in-unreal-engine#enablingaplugin).

## VehicleDemo map {#open-map}

In Content Browser, enable **Settings → Show Plugin Content** and open
`Track Spline Builder Content → TreadAndTraverseDemo → DemoShared → Maps → VehicleDemo`.

{% include track-plugin-content-ru.html %}

{% include unreal-shot.html id='five-browser-map' %}

<p id="project-config">See the <a href="{{ '/docs/track-physics-solver.en.html#demo-setup' | relative_url }}">overview</a> for the demo project's input and collision setup.</p>

## Controls {#play}

Press **Play**.

- **W/S** — forward and reverse.
- **A/D** — turn.
- **Space** — brake.
- **Mouse** — orbit the camera; **mouse wheel** — zoom.
- **1–5** — select a vehicle at the current location, resetting speed and gear.

{% include unreal-shot.html id='five-demo-current-ui' %}

[How the five examples work]({{ '/docs/track-five-examples.en.html' | relative_url }}) ·
[Your own Pawn]({{ '/docs/track-manual-integration.en.html' | relative_url }}).
