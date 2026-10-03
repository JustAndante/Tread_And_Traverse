---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Отладочная отрисовка"
description: "Включение Debug Drawing Solver в Editor/PIE: окружности катков и рассчитанный сплайн"
product: track
doc_section: diagnostics
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Справочник</p>

# Отладочная отрисовка Solver

Отладочная отрисовка показывает [радиусы Solver]({{ '/docs/track-wheel-shape.ru.html#радиусы-обвода' | relative_url }}) и рассчитанный сплайн.
Выберите компонент **Solver** нужного борта в **Components** и откройте **Details → Debug Drawing**.
Эти поля и отладочная отрисовка компилируются только для **Editor**, включая **PIE**.
В игровом target **Game**, в том числе **Development** и **Shipping**, они отсутствуют.

## Проверка сплайна

1. В **Debug Drawing** включите [Draw Wheel Guide Circles](#draw-wheel-guide-circles), чтобы видеть окружности катков.
2. Включите [Draw Solved Track Loop](#draw-solved-track-loop), чтобы видеть рассчитанный сплайн.
3. Запустите PIE и проверьте соответствующий борт в движении. Окружности
   показывают направляющие ограничения Solver, а не список физических катков Chaos.
4. После проверки выключите отрисовку, особенно перед измерением производительности.

{% include unreal-shot.html id='chaos-debug-drawing' %}

| Поле | По умолчанию | Что показывает |
| --- | ---: | --- |
| <a id="draw-wheel-guide-circles"></a> `Draw Wheel Guide Circles` | Off | Контактные окружности и ограничения катков, которые использует Solver. |
| <a id="draw-solved-track-loop"></a> `Draw Solved Track Loop` | Off | Рассчитанный сплайн. |
| <a id="draw-interval"></a> `Draw Interval` (Advanced) | 0 s | Интервал обновления отладочной отрисовки; 0 — при каждом обновлении Solver. На частоту расчёта сплайна не влияет. |

Фиолетовые окружности показывают радиусы Solver, жёлтая линия — рассчитанный сплайн.

{% include unreal-shot.html id='reader-debug-panzer' %}

Если окружность находится не на своём катке, проверьте [имя кости и Source Mesh Component]({{ '/docs/track-wheel-shape.ru.html#troubleshooting' | relative_url }}).
Если центры совпадают, но расстояние от сплайна до катков неверно, проверьте радиус этой группы.
Проблемы нижней ветви на неровностях проверяются в [контакте с поверхностью]({{ '/docs/track-ground-contact.ru.html#troubleshooting' | relative_url }}).
Для другого борта выберите его Solver.

Для [сообщения об ошибке]({{ '/docs/track-troubleshooting.ru.html#prerequisites' | relative_url }}) приложите снимок нужного борта,
шаги воспроизведения, настройки Solver и укажите, где видна проблема:
в исходных костях, окружностях или сплайне. Для сетевой сцены
добавьте роль клиента и выбранное качество `Full Physical` / `Cheap Remote`.

<div class="page-nav" markdown="1">
[← Исправление проблем]({{ '/docs/track-troubleshooting.ru.html' | relative_url }})
[Blueprint-ноды →]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }})
</div>
