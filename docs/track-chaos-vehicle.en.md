---
layout: default
lang: en
page_kind: reference
title: "Track — Chaos Vehicle Movement"
description: "Drivable vehicle prerequisites: chassis physics, wheels, suspension, transmission and input"
product: track
doc_section: chaos
---

<p class="doc-breadcrumb">Vehicle foundation · Before visual tracks</p>

# Chaos vehicle movement

<div class="task-outcome" markdown="1">
**Result:** the chassis drives, brakes and rests on suspension without visual links.
Then connect Builder and, if needed, Solver.
</div>

## Before you start {#prerequisites}

This is standard **Chaos Vehicles in UE 5.4**, not Chaos Modular Vehicles.
Prepare your chassis/running-gear mesh, skeleton, Physics Asset and Pawn input.
The track-shape generator's wheel rig does not replace Chaos physics wheels.

If another movement system already drives your vehicle, do not add a competing
movement component. Feed Blueprint side speed to Builder; its built-in wheel
drive requires runtime Chaos data.

## 1. Prepare the physical vehicle {#physical-base}

1. Enable **Chaos Vehicles** in Plugins and restart the editor.
2. Create your Blueprint from `WheeledVehiclePawn`; assign its Skeletal Mesh
   and Physics Asset to `Mesh`.
3. Check centimeter scale and wheel centers/axes against the model.
   The standard asset convention is X forward and Z up.
4. Configure chassis collision, mass and center of mass in the physics setup.
   The chassis must collide with the ground; decorative links must not add a
   second set of suspension forces.
5. Enable chassis physics simulation in the vehicle mesh setup.
   Ensure the Pawn receives possession and your input mapping.

## 2. Create physical wheel classes {#wheel-classes}

Create a Blueprint from `ChaosVehicleWheel`. Identical wheels may share a
class; different radii or suspension need their own settings.

| Field | Purpose |
| --- | --- |
| `Wheel Radius` | Physical rolling radius in cm. Builder reads this runtime radius for travel; it is not the Solver contact radius. |
| `Wheel Width` | Physical wheel width, not visual track width. |
| `Axle Type` / `Affected by Engine` | Drive selection. A defined axle type lets differential setup determine engine drive rather than the flag alone. |
| `Affected by Steering` | Steering the wheel itself; not a replacement for differential side drive/braking. |
| `Affected by Brake`, `Affected by Handbrake` | Brake inputs affecting this wheel. |
| `Suspension Max Raise / Max Drop` | Up/down travel, checked against chassis geometry. |
| `Spring Rate / Spring Preload / Suspension Damping Ratio` | Mass support, preload and oscillation damping; tune on your own vehicle. |
| `Friction Force Multiplier`, slip settings | Physical wheel grip; do not compensate with Builder's visual speed. |

{% include unreal-shot.html id='t80-chaos-wheel' %}

## 3. Match Wheel Setups and animation {#wheel-setups}

In `Vehicle Movement Component → Wheel Setups`, give each entry a
`Wheel Class` and exact `Bone Name` (or intentional offset for your design).
Array indices start at **0**; they are not the numbers embedded in bone names.

If your external steering/RPM Blueprint divides the array into left and right
groups, its order must match that split. This is an integration contract,
not a universal Chaos restriction.

For suspension animation, create a `VehicleAnimationInstance` AnimBP for the running-gear skeleton.
On the mesh component, open `Animation`, select
`Animation Mode = Use Animation Blueprint` and assign that AnimBP in `Anim Class`.
Solver can also generate a spline from stationary bones. The AnimBP supplies
their animated positions and the bone-driven rotation used by `Skeletal Bone` mode.

{% include unreal-shot.html id='t80-chaos-animation-class' %}

In its AnimGraph, `Wheel Controller` transfers wheel state to the skeleton pose.
It operates in Component Space: a local-pose route needs `Local To Component`
before it and `Component To Local` before output. The example fragment below
starts directly with `Mesh Space Ref Pose`; it is not the complete animation
graph or a requirement to copy the rest of T‑80's running gear.

{% include unreal-shot.html id='t80-chaos-wheel-controller' %}

Additional arms and visual wheels
may use separate animation. Solver must read its chosen centers **after**
the required pose update. Chaos and visual road-wheel bones need not have the same name.

{% include unreal-shot.html id='t80-chaos-wheel-binding' %}

In the T‑80 example, Chaos index 6 binds `LM_Wheel_01_Virtual`, while Solver
uses `LM_Wheel_01`. Do not interchange these without checking your AnimBP.
[Hierarchy and naming roles]({{ '/docs/track-wheel-shape.en.html#bone-hierarchy' | relative_url }}).

## 4. Configure engine and transmission {#powertrain}

| Movement Component section | Check |
| --- | --- |
| `Engine Setup` | Nonzero `Torque Curve`, positive `Max Torque`, suitable `Max RPM` and idle RPM. |
| `Transmission Setup` | Forward/reverse ratios, `Final Ratio`, automatic/manual mode and shift time. |
| `Change Up RPM / Change Down RPM` | Reachable upshift threshold and a downshift threshold that avoids constant hunting. |
| `Differential Setup` | Engine torque reaches the intended driven wheels. |

The curve defines the **shape of torque versus RPM**. UE 5.4 normalizes its
maximum and applies `Max Torque` (N·m). Curve height is not another independent
power multiplier.

{% include unreal-shot.html id='t80-chaos-engine' %}

## RPM component for a tracked vehicle {#rpm-component}

For independent side control, one `Tracked Vehicle Engine RPM` component per
Actor is recommended. In Chaos UE 5.4, loaded engine RPM is derived from the last
driven wheel in the array. When that wheel belongs to the braked side, RPM and
gear selection can disagree with the speed of the other side.

The component calculates presentation RPM from both sides. Read it through
`Get Tracked Vehicle Engine RPM` for audio and UI. The downshift guard works
with the example's side-control logic, which passes the steering state to the
component. Adding the component alone does not connect the guard to an arbitrary
vehicle controller.

Arrange `Wheel Setups` as two contiguous groups, one side followed by the other.
`First Side Wheel Count = 0` splits an even array in half; for unequal groups,
enter the first side's wheel count. `Protect Automatic Downshifts While Turning`
is enabled by default. Disable that protection if another system owns gear
selection; presentation RPM remains active.

{% include unreal-shot.html id='t80-chaos-rpm-component' %}

This component is optional for Builder and Solver.
[Side control]({{ '/docs/track-links-motion.en.html#vehicle-steering' | relative_url }}).

## 5. Connect input and test separately {#verify}

Feed throttle, brake, handbrake and your chosen steering method into Movement.
Update values on release rather than leaving a nonzero input latched.
On a flat surface verify:

1. The chassis rests on suspension without sinking or self-collision bouncing.
2. Throttle moves it, brakes stop it, and reverse works.
3. Automatic shifting works at sufficient RPM and intended wheels receive torque.
4. Both steering directions behave correctly.
5. Only then add the visual track loop.

Tracked steering needs independent side drive/braking: `Set Steering Input`
alone does not implement it. The demonstration integration uses clutch-braking,
a separate layer above Chaos, not a Track Solver feature.
[Side-steering example]({{ '/docs/track-links-motion.en.html#vehicle-steering' | relative_url }}).

## If the vehicle does not move {#troubleshooting}

| Symptom | Check before tuning visual tracks |
| --- | --- |
| Input arrives but chassis stays still | Possession, chassis simulation, engine/differential, wheel bindings, latched brake. |
| Wheels float or sink | Scale, radii, offsets, bone names, suspension direction and travel. |
| Chassis moves but links stop | Now check Builder's speed mode and a valid runtime Chaos wheel index. |

Epic references: [Chaos Vehicle setup (UE 5.4)](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4)
and [mesh/skeleton preparation](https://dev.epicgames.com/documentation/en-us/unreal-engine/vehicle-art-setup-in-unreal-engine?application_version=5.4).
Field names and torque-curve behavior here were also checked against UE 5.4 source.

<div class="page-nav" markdown="1">
[← Quick start]({{ '/docs/track-physics-solver.en.html' | relative_url }})
[Next: bones and shape →]({{ '/docs/track-wheel-shape.en.html' | relative_url }})
</div>
