---
layout: default
lang: en
page_kind: reference
title: "Track — Your own Pawn — Solver"
description: "Components, Solver and Builder settings, and track startup in your own Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Documentation / Track Spline Builder / Your own Pawn</p>

# Your own Pawn — Solver

## Configure Solver {#shape}

Configure each Solver for its side. The numbered groups match the Panzer IV
left-side Solver capture below. Use your own rig's bones and dimensions.

1. **Component links.** Select the side's spline in [`Target Spline`]({{ '/docs/track-settings-reference.en.html#target-spline' | relative_url }}) and its Builder in [`Track Builder`]({{ '/docs/track-settings-reference.en.html#track-builder' | relative_url }}).
2. **Bone source.** <a id="solver-source"></a>Select the running-gear Skeletal Mesh component in `Source Mesh Component`. Disable `Auto Detect Wheel Counts` to enter wheel counts explicitly.
3. **[Road wheels]({{ '/docs/track-settings-reference.en.html#road-wheels' | relative_url }}).** Set the bone prefix (`Road Wheel Prefix`), count (`Road Wheel Count`), and contact radius (`Road Wheel Contact Radius`).
4. **[Return rollers]({{ '/docs/track-settings-reference.en.html#top-rollers' | relative_url }}).** Enable `Generate Top Rollers` and set the bone prefix and suffix, count, and contact radius. Leave rollers disabled for an unsupported upper run.
5. **[Front end wheel]({{ '/docs/track-settings-reference.en.html#end-wheels' | relative_url }}).** Set the bone name in `Front End Wheel Bone` and the wrap radius in `Front End Wheel Wrap Radius`.
6. **[Rear end wheel]({{ '/docs/track-settings-reference.en.html#end-wheels' | relative_url }}).** Set the bone name in `Rear Drive Wheel Bone` and the wrap radius in `Rear Drive Wheel Wrap Radius`.

{% include unreal-shot.html id='reader-solver-fields' numbered=true %}

{% include unreal-shot.html id='reader-debug-panzer' numbered=true %}

Solver radii define the loop shape.
[Hierarchy: what Solver reads]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }})
covers bone names, numbering, and how bones follow suspension movement.
It also shows left/right suffixes and indices.

<a id="solver-output"></a><a id="bindings"></a>

Panzer IV binds **Target Spline = TrackSpline_L**, **Track Builder = TrackBuilder_L**,
**Source Mesh Component = VehicleMesh**. Its left side has **8 road wheels** (`LM_Wheel_`, radius **33 cm**),
**4 return rollers** (`TopWheel` + `_L`, radius **18 cm**),
**front LF_Wheel_00** (wrap radius **51 cm**) and **rear LB_Wheel_99** (wrap radius **45 cm**).

### Ground contact {#ground-contact}

Under **Details → Setup → Trace**, the saved Panzer IV has **Track Contact Width = 44 cm** for the lateral sample span, not the physical Chaos-wheel width. Match your own link's bearing width; this is an example value, not a validated narrow-ledge support preset.
This is not mesh scale. Set **Ground Contact Offset = 4.95 cm** for the thickness below the spline.
Check that Solver accepts the ground, not the chassis collision.
[Query width versus thickness below the spline]({{ '/docs/track-ground-contact.en.html#width-offset' | relative_url }}) includes both diagrams.

{% include unreal-shot.html id='reader-panzer-ground-context' directed=true %}

### Automatic startup {#solver-startup}

Keep **Automatic Initialization** and **Solve Every Tick** enabled, as they are by default.
Solver initializes the spline and connected Builder, then updates them during play.

### Update order {#solver-tick}

Set Solver's **Component Tick → Advanced → Tick Group = Post Physics**.
It must read the running-gear pose after Chaos physics and animation have updated it.
[Component update order]({{ '/docs/track-chaos-vehicle.en.html#tick-order' | relative_url }}).

{% include unreal-shot.html id='chaos-panzer-solver-tick' %}

### Quality for your vehicle and other vehicles {#runtime-quality}

All five examples use **Full Physical** for the locally controlled vehicle and
**Cheap Remote** for other vehicles on that client. This controls the visual loop,
not Chaos vehicle movement physics.

For the same behavior, set these fields on **each Solver** under **Details → Runtime → Quality Selection**:

- **Quality Selection = Local Ownership**;
- **Locally Controlled Quality = Full Physical**;
- **Remote / Near Quality = Cheap Remote**.

A new Solver defaults to **Manual**; enable automatic selection explicitly.
[Quality modes and local ownership checks]({{ '/docs/track-quality-network.en.html#quality-selection' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-quality-context' %}


## Additional Solver settings {#example-deltas}

The tables compare the native class default with the saved Panzer IV left Solver, including inherited master tuning. These are example values, not a universal preset. Generated Control Points are not hand-tuned settings. Unchanged fields remain in the [complete Solver reference]({{ '/docs/track-settings-reference.en.html' | relative_url }}).
Distances are in cm, speeds in cm/s, times in seconds and angles in degrees; weights and coefficients are unitless.

### Links and road wheels {#delta-source}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| [`Target Spline`]({{ '/docs/track-settings-reference.en.html#target-spline' | relative_url }}) | None → TrackSpline_L | Name of the spline component that receives the solved track loop |
| [`Source Mesh Component`]({{ '/docs/track-settings-reference.en.html#source-mesh-component' | relative_url }}) | None → VehicleMesh | Skeletal or scene component that owns the configured wheel bones |
| `Auto Detect Wheel Counts` | On → Off | Use explicit wheel and roller counts for this example. |
| `Road Wheel Count` | 7 → 8 | Manual number of road wheels |
| `Trace Free Wheel Anchors` | On → Off | Do not query a separate surface contact for these anchors. |
| `Road Wheel Contact Radius` | 39 → 33 | Solver shape and road-wheel contact radius, not link speed |

### Upper run {#delta-upper}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Sag To Next` | 8 → 2 | Extra sag applied to the span after the top roller. |
| `Top Roller Contact Radius` | 22 → 18 | Radius used to place the track around each top-roller center and to enforce its one-sided wheel constraint. |
| `Allow Top Roller Detach` | Off → On | Lets top-roller anchor points leave their exact bone positions while retaining radius guidance |
| `Upper Run Physics Weight` | 0.45 → 1 | Strength with which detached upper-run points receive physical motion and inertia |
| `Speed Tension` | Off → On | Reduces upper-run sag as vehicle speed rises without changing the lower contact shape |
| `Speed Tension Start` | 250 → 50 | Speed where tension begins. |
| `Speed Tension Full` | 950 → 200 | Speed where tension reaches full strength. |
| `Speed Tension Strength` | 0.85 → 1 | Fraction of upper sag removed at full speed. |

{% include unreal-shot.html id='reader-panzer-solver-upper-tuning' directed=true %}

### End wheels {#delta-ends}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Rear Drive Wheel Bone` | LB_Wheel_08 → LB_Wheel_99 | Bind the rear wrap to the correct bone; travel is configured separately in Builder. |
| `Front End Wheel Wrap Radius` | 55 → 51 | Radius of the generated track-center arc around the front end wheel. |
| `Rear Drive Wheel Wrap Radius` | 0 → 45 | Radius around the rear drive wheel |
| `Wrap Points Per End Wheel` | 3 → 9 | Number of main generated control points on each end-wheel arc |
| `Edge Road Wheel Guard Points` | 3 → 1 | Adds shape points next to the first and last road wheel so spline interpolation does not cut through a large edge wheel. |
| `End Wheel Wrap Arc` | 130 → 170 | Angular portion of each end-wheel circle used by the generated track loop. |
| `End Wheel Wrap Angle Offset` | 0 → 10 | Rotates both generated wrap arcs around their wheel centers to align the transitions with a particular rig. |
| `End Wheel Physics Weight` | 0 → 0.12 | Physical motion allowed on the main end-arc points. |
| `Trace Lower Transitions` | On → Off | Do not trace the lower transitions separately. |
| `Transition Detail Points` | 2 → 0 | Trace-point count on each lower transition. |

### Shape detail {#delta-shape}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Unsupported Span Sag Ratio` | 0.08 → 0.03 | Sag depth as a fraction of unsupported span length |

### Surface queries {#delta-contact}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Snap Trace Points To Ground` | On → Off | Blend toward accepted contact rather than snapping points directly onto it. |
| `Ground Trace Length` | 350 → 380 | Total downward search length available to automatically generated trace points. |
| `Ground Trace Start Height` | 120 → 130 | Distance above the generated point where its downward trace begins. |
| `Track Contact Width` | 0 → 44 | Single full width used by generated probes and runtime contact |
| `Ground Contact Offset` | 0 → 4.95 | Raises ground-supported points above the hit by the shoe thickness below the centerline |
| `Ground Trace Radius` | 3 → 4 | Sphere radius used when `Ground Trace Shape` is `Sphere`. |
| `Min Surface Up Dot` | 0.35 → 0.28 | Minimum dot product of the hit normal and vehicle up; toward 1 accepts only more upward-facing surfaces. |
| `Maximum Ground Snap Distance` | 26 → 10 | Rejects a contact if accepting it would move the point farther than this distance |
| `Surface Object Types` | — → (ObjectTypeQuery1) | Saved WorldStatic entry; inactive while Surface Query Mode is World Static Only. |
| `Trace Complex` | Off → On | Uses triangle rather than simple collision for Solver queries |

### Physical chain {#delta-chain}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Fast Follow Speed` | 80 → 135 | Saved Fast Follow tuning; not used in Physical Chain. |
| `Downward Speed Multiplier` | 3 → 5 | Saved Fast Follow tuning; not used in Physical Chain. |
| `Chain Gravity Scale` | 1 → 1.4 | Multiplier applied to gravity during physical-chain integration. |
| `Constraint Iterations` | 12 → 18 | Distance/bend constraint passes per physical substep |
| `Max Substep Time` | 0.016 → 0.012 | Largest physical integration step before the solve time is subdivided. |
| `Length Stiffness` | 0.85 → 0.94 | Strength of neighboring-segment length constraints |
| `Bend Stiffness` | 0.18 → 0.06 | Resistance to sharp bends between neighboring segments. |
| `Generated Shape Pull` | 0.35 → 0.01 | Pulls simulated points toward the generated desired track shape |
| `Wheel Guide Pull` | 0.1 → 0.24 | Minimum attraction toward top-roller and end-wheel guide shapes |
| `Per-Segment Slack Ratio` | 0 → 0.02 | Adds compliant rest-length slack to each physical segment |
| `Max Slack Per Segment` | 8 → 10 | Absolute cap on extra rest-length slack for one segment. |
| `Ground Contact Slack Scale` | 0.25 → 0.12 | Fraction of configured slack retained by a ground-supported segment. |
| `Rest Length Adapt Speed` | 12 → 14 | Rate at which segment rest lengths converge toward the current target loop. |
| `Max Point Speed (cm/s)` | 2200 → 2600 | Safety cap on physical point velocity; not a vehicle speed limit. |
| `Max Constraint Correction` | 35 → 42 | Maximum position correction a constraint applies to a point per pass. |
| `Physical Contact Hold Strength` | 1 → 0.35 | Strength used to preserve an already accepted physical ground contact |
| `Ground Contact Friction` | 0.5 → 0.6 | Damps a contacting point’s tangential velocity |
| `Ground Normal Damping` | 0.85 → 0.92 | Damps velocity directed into the support surface. |
| `Maximum Extra Sag` | 35 → 45 | Maximum additional downward travel below the generated unsupported-span shape |
| `Extra Sag Limit Strength` | 0.65 → 0.45 | Return strength for points exceeding Maximum Extra Sag. |
| `Wheel Clearance` | 0 → 0.25 | Single extra radial clearance used by all outside-wheel constraints. |
| `Wheel Surface Following` | 0 → 0.22 | Guides nearby physical points along the wheel circumference after the outside-wheel limit. |
| `Wheel Surface Guide Band` | 18 → 22 | Radial band near a wheel in which nearby points receive Wheel Surface Following guidance. |
| `Track Plane Strength` | 0.85 → 0.9 | Strength retaining physical points in the authored track plane |
| `Traced Point Physics Weight` | 0.2 → 0.86 | Physics participation assigned to points created from ground traces |
| `Linear Inertia Scale` | 0.12 → 0.42 | Fraction of owner linear acceleration transferred to free points. |
| `Angular Inertia Scale` | 0.08 → 0.32 | Scale of owner angular-motion influence on free points. |
| `Max Inertia Kick Speed` | 220 → 950 | Caps velocity injected into a point by owner-frame inertia per update. |
| `Pin Non-Trace Points (Guided)` | On → Off | Remove forced pinning of non-traced points. |
| `Free Point Physics Weight` | 0.35 → 1 | Physics participation of non-traced points when guided pinning is disabled. |

{% include unreal-shot.html id='reader-panzer-solver-chain-tuning' directed=true %}

### Startup, quality and updates {#delta-runtime}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Builder Update Movement Threshold` | 0.15 → 0.1 | Maximum point movement below which a stable Builder update may be skipped. |
| [`Track Builder`]({{ '/docs/track-settings-reference.en.html#track-builder' | relative_url }}) | None → TrackBuilder_L | Name of the `Track Spline Builder` component driven by this solver |
| `Quality Selection` | Manual → LocalOwnership | Select Full/Cheap by local Pawn control, not distance. |
| `Lower Transition Tangent Scale` | 0.35 → 0.6 | Cheap Remote tangent length where the lower run enters an end-wheel arc. |
| `Initialization Delay` | 0.2 → 0.15 | Shorter delay before the first automatic solve. |
| [`Solve Interval`]({{ '/docs/track-settings-reference.en.html#solve-interval' | relative_url }}) | 0.033 → 0.016 | Shorter interval between runtime solves. |

### Debug drawing {#delta-debug}

| Field | Native default → Panzer IV | Purpose in the example |
| --- | --- | --- |
| `Draw Wheel Guide Circles` | Off → On | Saved editor debug drawing; turn off after checking. |
| `Draw Solved Track Loop` | Off → On | Saved editor debug drawing; turn off after checking. |

<div class="page-nav" markdown="1">
[← Preparation]({{ '/docs/track-manual-integration.en.html' | relative_url }})
[Next: Builder and checks →]({{ '/docs/track-own-pawn-builder.en.html' | relative_url }})
</div>
