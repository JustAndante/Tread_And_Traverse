---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — установка плагина и запуск демо"
description: "Установка через Fab, карта VehicleDemo и управление пятью вариантами ходовой"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Демонстрация</p>

# Установка плагина и запуск демо {#запуск-демо}

`VehicleDemo` — демонстрационный уровень с рампами, ступенями и участками
с неровностями для проверки работы гусениц.

## Установка {#install}

### Установка через Fab {#fab-install}

1. В Epic Games Launcher откройте **Unreal Engine → Library → Fab Library** и найдите Track Spline Builder.
2. Нажмите **Install to Engine**, выберите совместимую версию Unreal Engine и подтвердите установку.

Подробности загрузки и выбора версии движка — в
[руководстве Epic: установка плагина из Fab](https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-plugins-in-unreal-engine#installingpluginsfromfab).

### Включение Track Spline Builder {#enable-track-plugin}

1. Откройте свой проект в той версии движка, куда установили плагин.
2. Откройте **Edit → Plugins** и в поиске введите **Track Spline Builder**.
3. Включите флажок рядом с названием плагина. Если появится предупреждение о beta-версии, подтвердите включение.

{% include unreal-shot.html id='reader-plugin-track-spline-builder' %}

### Включение зависимостей {#enable-dependencies}

Chaos Vehicles и Enhanced Input входят в Unreal Engine — отдельно устанавливать их через Fab не нужно.
Track Spline Builder объявляет оба плагина зависимостями; если они уже включены, оставьте флажки включёнными.

**[Chaos Vehicles (`ChaosVehiclesPlugin`)](https://dev.epicgames.com/documentation/unreal-engine/chaos-vehicles)**
рассчитывает движение машины, контакт катков и подвеску.

1. В том же окне **Edit → Plugins** введите в поиске **Chaos Vehicles**.
2. Включите флажок рядом с **Chaos Vehicles**. Подтвердите предупреждение, если оно появится.

{% include unreal-shot.html id='reader-plugin-chaos-vehicles' %}

**[Enhanced Input (`EnhancedInput`)](https://dev.epicgames.com/documentation/unreal-engine/enhanced-input-in-unreal-engine)**
нужен для текущего управления демонстрационными машинами через
[ассеты ввода]({{ '/docs/track-physics-solver.ru.html#input-assets' | relative_url }}).
В текущем пакете он включён и в дескрипторе плагина, поэтому для запуска демо следует оставить оба плагина включёнными.

1. В поиске окна **Edit → Plugins** введите **Enhanced Input**.
2. Включите флажок рядом с **Enhanced Input**.

{% include unreal-shot.html id='reader-plugin-enhanced-input' %}

Сохраните открытые ассеты и перезапустите редактор после включения плагинов.
После перезапуска проверьте, что все три флажка остались включёнными.
Общий порядок с предупреждениями и перезапуском — в
[руководстве Epic: включение плагина в проекте](https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-plugins-in-unreal-engine#enablingaplugin).

## Карта VehicleDemo {#open-map}

В **Content Browser → Settings** включите **Show Plugin Content**.

{% include track-plugin-content-ru.html %}

Откройте
`Track Spline Builder Content → TreadAndTraverseDemo → DemoShared → Maps → VehicleDemo`.

{% include unreal-shot.html id='five-browser-map' %}

<a id="project-config"></a>

## Управление {#play}

Нажмите **Play**.

- **W/S** — движение вперёд и назад.
- **A/D** — поворот.
- **Space** — тормоз.
- **Мышь** — вращение камеры, **колесо мыши** — приближение.
- **1–5** — выбор машины в текущем положении, со сбросом скорости и передачи.

{% include unreal-shot.html id='five-demo-current-ui' %}

[Пять примеров]({{ '/docs/track-five-examples.ru.html' | relative_url }}) ·
[Свой Pawn]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).
