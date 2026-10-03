---
layout: default
lang: ru
page_kind: reference
title: "Track — Свой Pawn — Builder и проверка"
description: "Подключение компонентов, привязка костей, выбор звеньев и источника прокрутки для собственного Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Свой Pawn</p>

# Свой Pawn — Builder и проверка

## Настройка Builder {#links}

Выберите [TrackBuilder_L]({{ '/docs/track-builder-settings.ru.html' | relative_url }}) в **Components**.

### Сплайн {#builder-source}

В **Details → Track** назначьте [Source Spline]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}) = `TrackSpline_L`.
Это тот же сплайн, который выбран в [Target Spline]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}) компонента `TrackSolver_L`.

{% include unreal-shot.html id='reader-builder-bindings' %}

### Звенья и прокрутка {#builder-geometry}

Настройте меш звена, его размещение и источник прокрутки.
Значения Panzer IV ниже относятся к `TrackBuilder_L`; для своей модели выберите её меш и параметры.

Ниже показана текущая схема демо — **Skeletal Bone**: гусеница повторяет вращение видимого катка своего борта.
Если Blueprint остановил этот каток в воздухе, останавливается и прокрутка гусеницы.
При **Chaos Wheel** Builder читает физический каток напрямую, поэтому такая остановка анимации не учитывается.
[Настройка Skeletal Bone и других источников прокрутки]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

<div class="track-builder-steps track-setup-steps" markdown="1">

1. **Меш звена**

   - В **Track Link Mesh** назначьте Static Mesh звена. В Panzer IV — `SM_Track`.
   - Builder создаёт экземпляры этого меша вдоль выбранного **Source Spline**. [Меши звена и соединителя]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).

2. **Количество и шаг**

   - Включите **Use Fixed Link Count**, задайте **Link Count = 101** на борт и оставьте **Distribute Evenly Around Spline** включённым — как в Panzer IV.
   - [Выбор количества или целевого шага]({{ '/docs/track-links-motion.ru.html#link-count-spacing' | relative_url }}) — в отдельном разделе, если нужна другая схема размещения.

3. **Ориентация**

   - Выберите [Orientation Mode и оси меша]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }}) по ориентации исходного звена.
   - В Panzer IV используется **Planar Track**. Для другого меша проверьте, что звено направлено вдоль гусеницы и не развёрнуто поперёк неё.

4. **Прокрутка**

   Для схемы Panzer IV используйте **Skeletal Bone**:

   - Включите [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}).
   - В **Rotation Source** выберите `Skeletal Bone`.
   - **Drive Source Component = VehicleMesh**, **Drive Wheel Name = LM_Wheel_01**, **Drive Rotation Axis = Y**.
   - **Chaos Wheel Index = 12** задаёт источник радиуса качения, а не видимого угла вращения. Это первый нижний каток левого борта в массиве **Wheel Setups**, индексация начинается с нуля.
   - [Источники прокрутки и их настройка]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

</div>

{% include unreal-shot.html id='reader-panzer-builder-current' directed=true %}

### Визуальная ширина звена {#link-width}

В **Details → Track → Settings → Instance Scale** масштабируйте звено по поперечной оси его меша.
У `SM_Track` направление вдоль гусеницы — **X**, поперёк — **Y**, нормаль — **Z**.
Чтобы изменить только ширину, меняйте **Y**, а не общий масштаб всех осей.
Например, **Y = 1,2** увеличит ширину на 20%; это пример действия, не значение Panzer IV.
В Panzer IV **Instance Scale = (1, 1, 1)** оставлен без изменения.

После изменения визуальной ширины согласуйте **Track Contact Width** в Solver;
он сам не растягивает меш. Если соединитель отдельный, согласуйте и его **Connector Scale**.
[Как соотносятся визуальная ширина и полоса контакта]({{ '/docs/track-ground-contact.ru.html#contact-width' | relative_url }}) — со схемой вида сверху.

### Соединители {#builder-connectors}

Если модель использует [отдельный меш соединителя]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}),
включите **Build Connector Layer** и назначьте `SM_Connector` в **Connector Mesh**.
В Panzer IV **Connector Distance Offset = 7,812905 см** смещает соединители между звеньями;
**Connector Local Offset** и **Connector Rotation Offset** равны нулю, **Connector Scale = (1, 1, 1)**.
Другой меш потребует своих смещений. [Поля слоя соединителей]({{ '/docs/track-builder-settings.ru.html#build-connector-layer' | relative_url }}).

{% include unreal-shot.html id='reader-builder-connectors' %}

### Вывод в ISM {#builder-output}

В Panzer IV готовые выходные **Instanced Static Mesh (ISM)** уже сохранены:
**Track Output = TrackLinks_ISM_L**, **Connector Output = TrackConnectors_ISM_L**.
Поэтому **Auto Create Instanced Mesh** здесь выключен.
Если готовых ISM нет, включите его для автоматического создания и задайте разные имена на каждом борту:

| Поле Builder | TrackBuilder_L |
| --- | --- |
| **Track → Advanced →** [Auto-Created Track ISM Name]({{ '/docs/track-builder-settings.ru.html#auto-created-track-ism-name' | relative_url }}) | `TrackLinks_ISM_L` |
| **Connector → Advanced →** [Auto-Created Connector ISM Name]({{ '/docs/track-builder-settings.ru.html#auto-created-connector-ism-name' | relative_url }}) | `TrackConnectors_ISM_L` |

На снимке ниже показан вариант с **включённым автоматическим созданием**, а не сохранённое выключенное состояние Panzer IV.

{% include unreal-shot.html id='reader-auto-output' %}

### Другой борт {#other-side}

Повторите настройку для другого борта: выберите его компоненты, кости, параметры ходовой,
индекс катка и отдельные имена выходных ISM. В примере имена компонентов правого борта имеют суффикс `_R`.

## Все изменённые настройки Builder {#example-deltas}

Отличия сохранённого **TrackBuilder_L** от нового компонента класса; неизменённые поля и альтернативы — в [полном справочнике Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }}).

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Source Spline`]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}) | None → TrackSpline_L | Использовать сплайн этого же Solver. |
| [`Track Output`]({{ '/docs/track-builder-settings.ru.html#track-output' | relative_url }}) | None → TrackLinks_ISM_L | Выводить звенья в отдельный ISM борта. |
| [`Track Link Mesh`]({{ '/docs/track-builder-settings.ru.html#track-link-mesh' | relative_url }}) | None → SM_Track | Назначить меш одного звена. |
| [`Build Connector Layer`]({{ '/docs/track-builder-settings.ru.html#build-connector-layer' | relative_url }}) | Off → On | Построить отдельный слой соединителей. |
| [`Connector Output`]({{ '/docs/track-builder-settings.ru.html#connector-output' | relative_url }}) | None → TrackConnectors_ISM_L | Отдельный ISM для соединителей. |
| [`Connector Mesh`]({{ '/docs/track-builder-settings.ru.html#connector-mesh' | relative_url }}) | None → SM_Connector | Назначить меш соединителя. |
| [`Auto-Created Connector ISM Name`]({{ '/docs/track-builder-settings.ru.html#auto-created-connector-ism-name' | relative_url }}) | TrackConnectors_ISM → TrackConnectors_ISM_L | Уникальное имя автоматического выхода борта. |
| [`Connector Distance Offset`]({{ '/docs/track-builder-settings.ru.html#connector-distance-offset' | relative_url }}) | 14 → 7.812905 | Сдвинуть соединители между соседними звеньями. |
| [`Link Count`]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) | 96 → 101 | 101 звено на замкнутый контур борта. |
| [`Planar Tangent Sample Distance`]({{ '/docs/track-builder-settings.ru.html#planar-tangent-sample-distance' | relative_url }}) | 8 → 10 | База выборки касательной для Planar Track. |
| [`Use Fixed Link Count`]({{ '/docs/track-builder-settings.ru.html#use-fixed-link-count' | relative_url }}) | Off → On | Размещать заданное количество звеньев. |
| [`Orientation Mode`]({{ '/docs/track-builder-settings.ru.html#orientation-mode' | relative_url }}) | SplineRotation → PlanarTrack | Ориентировать звенья в плоскости гусеницы. |
| [`Auto Create Instanced Mesh`]({{ '/docs/track-builder-settings.ru.html#auto-create-instanced-mesh' | relative_url }}) | On → Off | В примере готовые ISM уже назначены вручную. |
| [`Auto-Created Track ISM Name`]({{ '/docs/track-builder-settings.ru.html#auto-created-track-ism-name' | relative_url }}) | TrackLinks_ISM → TrackLinks_ISM_L | Уникальное имя автоматического выхода борта. |
| [`Animate From Track Speed`]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}) | Off → On | Сохранён запасной привод от Track Speed; вращение катка имеет приоритет. |
| [`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}) | Off → On | Включить привод прокрутки от катка. |
| [`Drive Source Component`]({{ '/docs/track-builder-settings.ru.html#drive-source-component' | relative_url }}) | None → VehicleMesh | Читать видимую кость из VehicleMesh. |
| [`Drive Wheel Name`]({{ '/docs/track-builder-settings.ru.html#drive-wheel-name' | relative_url }}) | LB_Wheel_08 → LM_Wheel_01 | Источник вращения левого борта. |
| [`Chaos Wheel Index`]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) | 0 → 12 | Получать радиус качения из элемента 12 массива Chaos. |

## Запуск и проверка {#startup}

<a id="verify"></a>

Нажмите **Play** и проверьте:

- Сплайн огибает катки обоих бортов. [Диагностика сплайна]({{ '/docs/track-wheel-shape.ru.html#troubleshooting' | relative_url }}).
- Нижняя ветвь учитывает поверхность под машиной. [Настройки контакта]({{ '/docs/track-ground-contact.ru.html' | relative_url }}).
- Направление и скорость прокрутки соответствуют движению каждого борта. [Диагностика прокрутки]({{ '/docs/track-links-motion.ru.html#troubleshooting' | relative_url }}).

<div class="page-nav" markdown="1">
[← Solver]({{ '/docs/track-own-pawn-solver.ru.html' | relative_url }})
</div>
