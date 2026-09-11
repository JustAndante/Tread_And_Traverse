---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Руководство"
description: "Подключение компонентов гусеницы, настройка костей, мешей и вращения от Chaos"
product: track
doc_section: guide
---

# Track Spline Builder

Гусеница состоит из инстансов меша трака, расположенных на замкнутом сплайне.
`Track Physics Solver` рассчитывает этот сплайн по положению катков и контакту
с поверхностью; `Track Spline Builder` размещает траки и обновляет их положение
при прокрутке гусеницы.

Система движения машины может быть любой; в этой инструкции используется Chaos Vehicles.

{% include track-dependencies.html %}

Далее рассмотрим настройку обоих бортов Т‑80.

<a id="быстрый-старт"></a>

## Быстрый старт {#quick-start}

### 1. Подготовьте Chaos Vehicle {#vehicle-motion}

В Blueprint от `WheeledVehiclePawn` настройте Skeletal Mesh, Physics Asset,
`Wheel Setups`, двигатель, трансмиссию и ввод.
[Настройка Chaos Vehicles]({{ '/docs/track-chaos-vehicle.ru.html' | relative_url }})
описана отдельно.

Для Chaos с раздельным управлением бортами рекомендуется один компонент
`Tracked Vehicle Engine RPM` на машину.
[Настройка RPM-компонента]({{ '/docs/track-chaos-vehicle.ru.html#rpm-component' | relative_url }}).

<a id="1-подготовьте-actor-машины"></a>

### 2. Добавьте компоненты гусеницы {#prepare-components}

В панели **Components** добавьте `Spline Component`, `Track Spline Builder`
и `Track Physics Solver` для каждого борта. Сделайте оба сплайна дочерними
компоненту меша корпуса — `Mesh` в примере. Builder и Solver являются
Actor Components; прикреплять их к мешу не требуется.

| Компонент | Левый борт | Правый борт |
| --- | --- | --- |
| Spline | `AutoSplineTrack_L` | `AutoSplineTrack_R` |
| Builder | `TrackSplineBuilder_L` | `TrackSplineBuilder_R` |
| Solver | `TrackPhysicsSolver_L` | `TrackPhysicsSolver_R` |

{% include unreal-shot.html id='t80-track-components' %}

<a id="3-постройте-контур-по-колёсам"></a>

### 3. Настройте привязки Solver к костям {#shape-route}

В каждом Solver назначьте
[`Target Spline`]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }})
и [`Track Builder`]({{ '/docs/track-settings-reference.ru.html#track-builder' | relative_url }})
своего борта: компоненты с суффиксом `_L` слева и `_R` справа.
В [`Source Mesh Component`]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }})
обоих Solver укажите `Mesh` — компонент, из которого читаются кости катков.

{% include unreal-shot.html id='t80-track-solver-bindings' %}

В [`Road Wheel Prefix`]({{ '/docs/track-settings-reference.ru.html#road-wheel-prefix' | relative_url }})
оставьте `LM_Wheel_` слева и задайте `RM_Wheel_` справа.
Первый индекс `1`, две цифры в индексе и пустой суффикс уже заданы по умолчанию.
Для другого скелета используйте его
[имена и расположение костей]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).

{% include unreal-shot.html id='t80-track-road-wheels' %}

Крайние колёса задайте в `Front End Wheel Bone` и `Rear Drive Wheel Bone`:
`LF_Wheel_00` / `LB_Wheel_07` слева, `RF_Wheel_00` / `RB_Wheel_07` справа.
Значение задней кости по умолчанию — `LB_Wheel_08`, его нужно заменить.
Контактные радиусы настройте по размерам колёс своей модели.

{% include unreal-shot.html id='t80-track-end-wheels' %}

<a id="2-настройте-визуальные-звенья"></a>

### 4. Назначьте меши трака и коннектора {#visual-links}

В `TrackSplineBuilder_L` и `TrackSplineBuilder_R` назначьте
[`Source Spline`]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }})
равным `AutoSplineTrack_L` и `AutoSplineTrack_R` соответственно.
Для обоих Builder выберите
[`Track Link Mesh`]({{ '/docs/track-builder-settings.ru.html#track-link-mesh' | relative_url }}) = `SM_Track`.
В `Settings` обоих компонентов включите
[`Use Fixed Link Count`]({{ '/docs/track-builder-settings.ru.html#use-fixed-link-count' | relative_url }})
и задайте [`Link Count`]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — в примере `82`.
[`Distribute Evenly Around Spline`]({{ '/docs/track-builder-settings.ru.html#distribute-evenly-around-spline' | relative_url }})
уже включён по умолчанию.

Выберите [`Orientation Mode`]({{ '/docs/track-builder-settings.ru.html#orientation-mode' | relative_url }}) = `Planar Track`:
траки ориентируются по касательной к сплайну и плоскости гусеницы, без вращения
вокруг продольной оси сплайна. Для меша Т‑80 используются оси `X` вперёд и `Z`
по нормали. [Подробнее об ориентации]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }}).

{% include unreal-shot.html id='t80-track-mesh' %}

У Т‑80 коннектор выполнен отдельным мешем. Включите
[`Build Connector Layer`]({{ '/docs/track-builder-settings.ru.html#build-connector-layer' | relative_url }}),
назначьте `Connector Mesh = SM_TrackConnector` и
[`Connector Distance Offset`]({{ '/docs/track-builder-settings.ru.html#connector-distance-offset' | relative_url }}) = `8 см`.
Это продольное смещение коннектора относительно трака; значение зависит от pivot мешей.

{% include track-connector-comparison.html %}

{% include unreal-shot.html id='t80-track-connectors' %}

<a id="4-свяжите-solver-и-builder"></a>

### 5. Настройте запуск и прокрутку {#startup-and-drive}

В обоих Builder выключите
[`Build Links On BeginPlay`]({{ '/docs/track-builder-settings.ru.html#build-links-on-beginplay' | relative_url }}):
траки будут созданы после расчёта сплайна Solver.
В обоих Solver автоматический запуск и обновление уже включены по умолчанию:
[`Solve Track On BeginPlay`]({{ '/docs/track-settings-reference.ru.html#solve-track-on-beginplay' | relative_url }}),
[`Generate Controls On BeginPlay`]({{ '/docs/track-settings-reference.ru.html#generate-controls-on-beginplay' | relative_url }}),
[`Solve Every Tick`]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }})
и [`Update Track Builder After Solve`]({{ '/docs/track-settings-reference.ru.html#update-track-builder-after-solve' | relative_url }}).

{% include unreal-shot.html id='t80-track-startup' %}

В обоих Builder включите
[`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}).
Для обоих бортов задайте `Rotation Source = Skeletal Bone`,
`Drive Source Component = Mesh`, `Drive Rotation Axis = Y`
и `Reverse Track Direction = On`.
Слева укажите `Drive Wheel Name = LM_Wheel_01` и
[`Chaos Wheel Index`]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) = `6`;
справа — `Drive Wheel Name = RM_Wheel_01` и `Chaos Wheel Index = 0`.
`Animate From Track Speed` по умолчанию выключен.

{% include unreal-shot.html id='t80-track-drive' %}

[Варианты источника вращения и скорости]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).
[Особенности привода от Chaos: индекс колеса и радиусы]({{ '/docs/track-links-motion.ru.html#wheel-index' | relative_url }}).

<a id="5-проверьте-в-pie"></a>
<a id="verify"></a>

<a id="выберите-следующую-задачу"></a>
<a id="как-устроен-раздел"></a>

## Подробная настройка

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/track-chaos-vehicle.ru.html' | relative_url }}"><strong>Chaos Vehicles</strong><span>Физика, подвеска, трансмиссия и RPM-компонент.</span></a>
  <a class="task-card" href="{{ '/docs/track-wheel-shape.ru.html' | relative_url }}"><strong>Кости и форма гусеницы</strong><span>Иерархия, префиксы, крайние колёса и ролики.</span></a>
  <a class="task-card" href="{{ '/docs/track-ground-contact.ru.html' | relative_url }}"><strong>Контакт с поверхностью</strong><span>Трассировка и параметры контакта.</span></a>
  <a class="task-card" href="{{ '/docs/track-links-motion.ru.html' | relative_url }}"><strong>Траки и прокрутка</strong><span>Меши, коннекторы, ориентация и источники скорости.</span></a>
  <a class="task-card" href="{{ '/docs/track-quality-network.ru.html' | relative_url }}"><strong>Качество и сеть</strong><span>Настройки локальных и удалённых экземпляров.</span></a>
</div>

Полный справочник: [Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }})
и [Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}).
[Builder на вручную заданном сплайне, без Solver]({{ '/docs/track-builder-settings.ru.html#without-solver' | relative_url }}).
[Диагностика]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).
