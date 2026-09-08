---
layout: default
title: "Tread & Traverse — Документация"
description: "Документация Track Spline Builder и Vehicle Weapon System"
lang: ru
page_kind: hub
permalink: /ru/
---

<section class="hub-hero">
  <div class="hub-hero__copy">
    <p class="eyebrow">TREAD & TRAVERSE · ДОКУМЕНТАЦИЯ</p>
    <h1>Документация</h1>
    <p>Выберите систему и соберите первый рабочий результат. Подробные настройки и Blueprint-ноды вынесены в справочник; реальные снимки Unreal показывают, где искать нужные поля.</p>
  </div>
  <aside class="hub-hero__aside">
    <strong>English version</strong>
    <a href="{{ '/en/' | relative_url }}">Open →</a>
  </aside>
</section>

<div class="system-grid">
  <article class="system-card">
    <span class="system-number">01 · ГУСЕНИЦЫ</span>
    <h2>Track Spline Builder</h2>
    <p>Размещает звенья и коннекторы по ручному сплайну или контуру Solver. Автоматическая форма следует колёсам и поверхности; движение корпуса настраивается отдельно.</p>
    <div class="tag-row">
      <span class="tag">6 шагов от Chaos до гусеницы</span>
      <span class="tag">Задачи</span>
      <span class="tag">Диагностика</span>
    </div>
    <div class="card-actions">
      <a class="card-link" href="{{ '/docs/track-physics-solver.ru.html' | relative_url }}">Открыть руководство</a>
      <a class="card-link card-link--secondary" href="{{ '/docs/track-settings-reference.ru.html' | relative_url }}">Справочник</a>
    </div>
  </article>

  <article class="system-card">
    <span class="system-number">02 · ВООРУЖЕНИЕ</span>
    <h2>Vehicle Weapon System</h2>
    <p>Настраивает оси башни, стабилизацию, источники прицеливания, дульные точки, оружейные установки и репликацию.</p>
    <div class="tag-row">
      <span class="tag">5 шагов до runtime</span>
      <span class="tag">Схемы установки</span>
      <span class="tag">Диагностика</span>
    </div>
    <div class="card-actions">
      <a class="card-link" href="{{ '/docs/vehicle-weapon-system.ru.html' | relative_url }}">Открыть руководство</a>
      <a class="card-link card-link--secondary" href="{{ '/docs/vehicle-weapon-reference.ru.html' | relative_url }}">Справочник</a>
    </div>
  </article>
</div>

<div class="guide-callout" markdown="1">
**Готовим первый покупательский релиз.** Откройте
[публичную дорожную карту]({{ '/docs/roadmap.ru.html' | relative_url }}) или
[сообщите о воспроизводимом баге](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).
</div>
