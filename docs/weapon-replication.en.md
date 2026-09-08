---
layout: default
lang: en
page_kind: reference
title: "Weapon — Replication"
description: "Verify network-owned axes and local visual runtime"
product: weapon
doc_section: replication
---

<p class="doc-breadcrumb">Run and ship</p>

# Replication

<div class="task-outcome" markdown="1">
**Result:** The owner controls the weapon while other players see consistent pose and firing.
</div>

## Before you start {#prerequisites}

A working single-player setup and a test map for a listen server and client.
[Reticle and UI]({{ '/docs/weapon-ui.en.html' | relative_url }}).


Find `Enable Optimized Axis Replication` under `Vehicle Weapon System → Replication`.

In your own integration, enable this setting when Weapon System should
synchronize the axes. Use `Set Optimized Turret Replication Enabled` to change
it during play. Do not send the same rotations through a second RPC path.
Each player updates their own cameras and HUD locally.

{% include unreal-shot.html id='t80-axis-replication' %}

## Verification order

1. Confirm single-player behavior.
2. Test owning client and server copy on a listen server.
3. Test the second player's simulated proxy.
4. Run a dedicated server last.

## Invariants

- Axis Group IDs and Weapon IDs match on server and clients;
- authority enforces mechanical limits;
- a remote proxy receives pose without evaluating local camera runtime;
- server firing uses the server's current physical muzzle socket.

Use `Should Evaluate Local Weapon Runtime` to gate vehicle-specific camera,
AimCube, and widget preparation on proxies.

Details: [Replication]({{ '/docs/vehicle-weapon-reference.en.html#replication' | relative_url }}).

## If it does not work {#troubleshooting}

Record the role showing the mismatch: server, owning client, or observing client.
[Symptom-based troubleshooting]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Reticle and UI]({{ '/docs/weapon-ui.en.html' | relative_url }})
[Next: troubleshooting →]({{ '/docs/weapon-troubleshooting.en.html' | relative_url }})
</div>

