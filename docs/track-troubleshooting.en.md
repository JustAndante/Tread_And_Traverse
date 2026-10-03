---
layout: default
lang: en
page_kind: reference
title: "Track — Troubleshooting"
description: "Troubleshoot Track Spline Builder by visible symptom"
product: track
doc_section: troubleshooting
---

<p class="doc-breadcrumb">Help</p>

# Quick troubleshooting

<div class="task-outcome" markdown="1">
**Result:** identify the first testable cause and change one setting group,
not the entire configuration at once.
</div>

## Before you start {#prerequisites}

Record the plugin version, exact symptom, and reproduction steps. For a
network issue, record the role: server, owner, or observing client.


Start from the visible symptom. Do not change several setting groups at once.

## Start with the symptom {#symptoms}

| Symptom | Check first |
| --- | --- |
| Chassis does not move | Start with physics, wheels, powertrain and input: [Epic's Chaos vehicle setup guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4). |
| No loop appears | Automatic route: `Target Spline`, `Source Mesh Component`, bone names and `Validate Setup`. Authored route: closed Source Spline and Builder startup. |
| Sides move in different directions | `Reverse Track Direction`, rotation axis, and `Use Skeletal Direction For Chaos`. |
| Link speed does not match the vehicle | Wheel drive: source, Chaos index and runtime radius. Manual speed: cm/s value and no second travel source. |
| Track reacts to the hull | `World Static Only` and the surface collision profile. |
| Links flip | Mesh local axes/pivot and `Orientation Mode`. |
| Gaps between adjacent links are uneven | `Distribute Evenly Around Spline`, a closed loop and mesh pivots. With fixed count, uniform pitch changes as the loop length deforms are expected. |
| Idle jitter | Ground-hit stability and competing surfaces. |

### Separately: demo side control {#example-steering}

These checks apply to the demonstration clutch-braking integration, not every
Builder user. `Tracked Vehicle Engine RPM` is an optional helper for that setup;
another movement system does not require it.

| Example symptom | Check |
| --- | --- |
| Steering is too weak or too sharp | Turn input, side drive/brake distribution, and vehicle movement settings; do not compensate with Builder's visual speed. |
| A turn immediately drops the gearbox to first | If using the RPM helper, check its downshift protection and whether the steering bridge supplies turn state; also verify contiguous Wheel Setups side groups and Chaos automatic-shifting settings. |
| Real slowdown does not downshift | `Change Down RPM`, automatic transmission and the same side grouping. |

## When the first check is not enough

1. Restore the last working setting group.
2. Reproduce the issue on one side of the vehicle.
3. Find the exact field with plugin-wide search.
4. Only then enable [editor-only diagnostics]({{ '/docs/track-diagnostics-reference.en.html' | relative_url }}).

[Open the complete settings reference]({{ '/docs/track-settings-reference.en.html' | relative_url }}).

If the checks above do not explain a reproducible problem,
[open a structured bug report](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).

## Verify the change {#verify-fix}

Repeat the same steps and confirm that the original symptom is gone.
If it remains, attach the relevant settings and checks above to your report;
do not mask the issue by changing several parameters together.

<div class="page-nav" markdown="1">
[← Quality and network]({{ '/docs/track-quality-network.en.html' | relative_url }})
[All settings →]({{ '/docs/track-settings-reference.en.html' | relative_url }})
</div>
