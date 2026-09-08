---
layout: default
title: "Tread & Traverse — English Documentation"
description: "Documentation for Track Spline Builder and Vehicle Weapon System"
lang: en
page_kind: hub
permalink: /en/
---

<section class="hub-hero">
  <div class="hub-hero__copy">
    <p class="eyebrow">TREAD & TRAVERSE · DOCUMENTATION</p>
    <h1>Documentation</h1>
    <p>Choose a system and build the first working result. Detailed settings and Blueprint nodes stay in reference pages; real Unreal captures show where to find the fields.</p>
  </div>
  <aside class="hub-hero__aside">
    <strong>Русская версия</strong>
    <a href="{{ '/ru/' | relative_url }}">Открыть →</a>
  </aside>
</section>

<div class="system-grid">
  <article class="system-card">
    <span class="system-number">01 · TRACKS</span>
    <h2>Track Spline Builder</h2>
    <p>Places links and connectors on an authored spline or a Solver-generated loop. Automatic shape follows wheels and terrain; chassis movement is configured separately.</p>
    <div class="tag-row">
      <span class="tag">6 steps from Chaos to tracks</span>
      <span class="tag">Tasks</span>
      <span class="tag">Troubleshooting</span>
    </div>
    <div class="card-actions">
      <a class="card-link" href="{{ '/docs/track-physics-solver.en.html' | relative_url }}">Open guide</a>
      <a class="card-link card-link--secondary" href="{{ '/docs/track-settings-reference.en.html' | relative_url }}">Reference</a>
    </div>
  </article>

  <article class="system-card">
    <span class="system-number">02 · WEAPONS</span>
    <h2>Vehicle Weapon System</h2>
    <p>Configures turret axes, stabilization, aim sources, muzzle points, weapon installations, and optional replication.</p>
    <div class="tag-row">
      <span class="tag">5 steps to runtime</span>
      <span class="tag">Installations</span>
      <span class="tag">Troubleshooting</span>
    </div>
    <div class="card-actions">
      <a class="card-link" href="{{ '/docs/vehicle-weapon-system.en.html' | relative_url }}">Open guide</a>
      <a class="card-link card-link--secondary" href="{{ '/docs/vehicle-weapon-reference.en.html' | relative_url }}">Reference</a>
    </div>
  </article>
</div>

<div class="guide-callout" markdown="1">
**Preparing the first customer-ready release.** Follow the
[public roadmap]({{ '/docs/roadmap.en.html' | relative_url }}) or
[report a reproducible bug](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).
</div>
