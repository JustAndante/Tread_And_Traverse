---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — обзор"
description: "Содержимое плагина: папки пяти примеров, Skeletal Mesh, Skeleton, Animation Blueprint, Physics Asset, общие меши и карта VehicleDemo"
product: track
doc_section: guide
guide_quickstart: true
---

<p class="doc-breadcrumb">Документация / Track Spline Builder</p>

<a id="быстрый-старт"></a>

# Обзор {#overview}

<p class="track-guide-lead">Гусеница следует за ходом подвески, огибает катки и ложится на поверхность под машиной. Track Spline Builder собирает её из отдельных звеньев и приводит их в движение, а расчёт физики машины остаётся за Chaos Vehicles.</p>

За этой работой стоят два компонента:

- [Solver]({{ '/docs/track-terms.ru.html#solver' | relative_url }}) автоматически рассчитывает [сплайн]({{ '/docs/track-terms.ru.html#track' | relative_url }}) по костям катков и поверхности под машиной и записывает его в **Spline Component**.
- [Builder]({{ '/docs/track-terms.ru.html#builder' | relative_url }}) размещает вдоль него звенья и прокручивает их вслед за движением выбранного борта.

Для интеграции нужны [Skeletal Mesh с костями ходовой]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }})
и [Static Mesh звена]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).
Подготовка Pawn и подключение гусеницы к своей машине разобраны по этапам в разделе
[«Свой Pawn»]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).

В комплект входят [пять демонстрационных машин]({{ '/docs/track-five-examples.ru.html' | relative_url }}) — T-34, Panzer IV, Panther,
Churchill и Sherman, их Blueprint и ассеты, а также общая карта `VehicleDemo`.
Движение и подвеска в них уже настроены: можно сразу протестировать работу гусеницы на разных ходовых.
Начните с [установки плагина и запуска демо]({{ '/docs/track-demo-play.ru.html' | relative_url }}).

## Папки плагина {#system}

Контент находится в **Track Spline Builder Content → TreadAndTraverseDemo**.
Для его отображения в Content Browser включите **Settings → Show Plugin Content**.

{% include track-plugin-content-ru.html %}

Папки `01_T34_Demo` — `05_Sherman_Demo` содержат ассеты отдельных машин.
В `VehicleCore` собраны общие Blueprint и ассеты ввода,
в `DemoShared` — карта, меши, материалы и звук.

## Ассеты машин {#examples}

Рассмотрим состав на примере [Panzer IV]({{ '/docs/track-five-examples.ru.html#panzer-iv' | relative_url }}), папка `02_PanzerIV_Demo`.
У остальных четырёх машин аналогичный комплект ассетов:
[Skeletal Mesh](https://dev.epicgames.com/documentation/unreal-engine/skeletal-mesh-assets-in-unreal-engine),
[Skeleton](https://dev.epicgames.com/documentation/unreal-engine/skeletons-in-unreal-engine),
[Animation Blueprint]({{ '/docs/track-chaos-vehicle.ru.html#animation-blueprint-results' | relative_url }}),
[Physics Asset](https://dev.epicgames.com/documentation/unreal-engine/physics-asset-editor-in-unreal-engine),
[Blueprint машин]({{ '/docs/track-five-examples.ru.html#shared' | relative_url }})
и [классы физических катков]({{ '/docs/track-manual-integration.ru.html#physics-wheels' | relative_url }}).

{% include unreal-shot.html id='five-panzer-assets' %}

| Папка | Ассеты |
| --- | --- |
| `Mesh/RunningGear` | Skeletal Mesh `SK_PanzerIV`, Skeleton `S_PanzerIV`, Animation Blueprint `ABP_PanzerIV`. |
| `Physics` | Physics Asset `P_PanzerIV`. |
| `Blueprint/Pawn` | Blueprint машины `BP_PanzerIV`. |
| `Blueprint/Wheels` | `BP_Wheel_PanzerIV` — нижние катки; `BP_PanzerIV_Bogies_EndWheel_Front` и `BP_PanzerIV_Bogies_EndWheel_Rear` — передние и задние крайние опоры. |

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-panzer-mesh-isometric' %}
{% include unreal-shot.html id='five-panzer-isometric' %}
</div>

## Общие ассеты {#demo-setup}

В `DemoShared/Mesh` находятся Static Mesh звена `SM_Track`, соединителя
`SM_Connector` и корпуса `SM_DemoHull`.

{% include unreal-shot.html id='reader-shared-meshes' %}

<div class="track-mesh-gallery">
{% include unreal-shot.html id='five-mesh-track-isometric' %}
{% include unreal-shot.html id='five-mesh-connector-isometric' %}
{% include unreal-shot.html id='five-mesh-t80hull-isometric' %}
</div>

## Ассеты ввода {#input-assets}

В `VehicleCore/Blueprint/Input` находятся контекст Enhanced Input `IMC_TrackDemo` (Input Mapping Context)
и одиннадцать Input Actions:

- `IA_MoveForward`, `IA_Turn`, `IA_Handbrake` — движение, поворот и тормоз.
- `IA_LookYaw`, `IA_LookPitch`, `IA_Zoom` — вращение и приближение камеры.
- `IA_SelectLayout1` — `IA_SelectLayout5` — выбор одной из пяти машин.

{% include unreal-shot.html id='five-input-assets' %}

## Другие ассеты {#other-assets}

Остальные общие ассеты находятся в следующих папках `TreadAndTraverseDemo`:

| Папка | Содержимое |
| --- | --- |
| `DemoShared/Maps` | Карта `VehicleDemo` и папка окружения `Environment`. |
| `DemoShared/Materials` | Материалы `M_Grey` и `M_White`. |
| `DemoShared/Audio` | Звук `SW_Ambient`. |
| `VehicleCore/Blueprint/Pawn` | Общий Blueprint `BP_TrackVehicle_Master`. |
| `VehicleCore/Blueprint/Game` | `BP_LayoutGameMode` и `BP_LayoutPlayerController`. |
| `VehicleCore/Blueprint/UI` | Виджет `WBP_TrackVehicleUI`. |
| `VehicleCore/Physics` | Кривая `EngineTorque`. |

{% include unreal-shot.html id='five-level-isometric' %}

## Разделы руководства {#own-vehicle}

1. [Установка плагина и запуск демо]({{ '/docs/track-demo-play.ru.html' | relative_url }}) — открыть карту и попробовать управление.
2. [Пять примеров]({{ '/docs/track-five-examples.ru.html' | relative_url }}) — сравнить ходовые, радиусы катков и количество звеньев.
3. [Свой Pawn]({{ '/docs/track-manual-integration.ru.html' | relative_url }}) — подключить гусеницу к собственной машине на примере Panzer IV.
