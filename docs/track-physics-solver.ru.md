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

{% include track-dependencies.html %}

Далее рассмотрим настройку на примере левого борта Т‑80.

<a id="быстрый-старт"></a>

## Быстрый старт {#quick-start}

### 1. Подготовьте Chaos Vehicle {#vehicle-motion}

В Blueprint от `WheeledVehiclePawn` настройте Skeletal Mesh, Physics Asset,
`Wheel Setups`, двигатель, трансмиссию и ввод.
[Настройка Chaos Vehicles]({{ '/docs/track-chaos-vehicle.ru.html' | relative_url }})
описана отдельно.

Для Chaos с раздельным управлением бортами рекомендуется один компонент
`Tracked Vehicle Engine RPM` на машину. Он рассчитывает RPM по обоим бортам
и поддерживает защиту от ошибочного понижения передачи при торможении внутреннего
борта в повороте. [Настройка RPM-компонента]({{ '/docs/track-chaos-vehicle.ru.html#rpm-component' | relative_url }}).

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

В `TrackPhysicsSolver_L` назначьте:

| Поле | Значение в примере |
| --- | --- |
| [`Target Spline`]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}) | `AutoSplineTrack_L` — сплайн, в который Solver записывает рассчитанную форму. |
| [`Track Builder`]({{ '/docs/track-settings-reference.ru.html#track-builder' | relative_url }}) | `TrackSplineBuilder_L` — Builder этого борта. |
| [`Source Mesh Component`]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) | `Mesh` — компонент, из которого Solver читает кости катков. |

Кости должны находиться в центрах соответствующих катков. Если используется
анимация подвески, эти кости должны наследовать её перемещение. AnimBP анимирует
подвеску; для построения исходного сплайна он не обязателен.

В новом Solver уже задан шаблон имён `LM_Wheel_01`, `LM_Wheel_02` и далее:
[`Road Wheel Prefix`]({{ '/docs/track-settings-reference.ru.html#road-wheel-prefix' | relative_url }}) = `LM_Wheel_`,
первый индекс `1`, две цифры в индексе, пустой суффикс. При автоматическом поиске
номера катков должны идти подряд в порядке их расположения вдоль борта.
Для правой стороны замените префикс на `RM_Wheel_`; для собственного скелета
укажите его имена в соответствующих полях.

Крайние колёса задаются отдельно: у Т‑80 это `LF_Wheel_00` и `LB_Wheel_07` слева.
Заднюю кость нужно изменить: значение нового компонента — `LB_Wheel_08`.
Настройте контактные радиусы по размерам колёс своей модели.
[Иерархия Т‑80, назначение костей и правила имён]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).

{% include unreal-shot.html id='t80-track-road-wheels' %}

<a id="2-настройте-визуальные-звенья"></a>

### 4. Назначьте меши трака и коннектора {#visual-links}

В `TrackSplineBuilder_L` выберите
[`Source Spline`]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}) = `AutoSplineTrack_L`
и [`Track Link Mesh`]({{ '/docs/track-builder-settings.ru.html#track-link-mesh' | relative_url }}) = `SM_Track`.
В `Settings` включите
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

В Builder выключите
[`Build Links On BeginPlay`]({{ '/docs/track-builder-settings.ru.html#build-links-on-beginplay' | relative_url }}):
траки будут созданы после расчёта сплайна Solver.
В Solver автоматический запуск и обновление уже включены по умолчанию:
[`Solve Track On BeginPlay`]({{ '/docs/track-settings-reference.ru.html#solve-track-on-beginplay' | relative_url }}),
[`Generate Controls On BeginPlay`]({{ '/docs/track-settings-reference.ru.html#generate-controls-on-beginplay' | relative_url }}),
[`Solve Every Tick`]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }})
и [`Update Track Builder After Solve`]({{ '/docs/track-settings-reference.ru.html#update-track-builder-after-solve' | relative_url }}).

{% include unreal-shot.html id='t80-track-startup' %}

В Builder включите
[`Drive Offset From Wheel Rotation`]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}).
Для левого борта Т‑80 используются `Rotation Source = Skeletal Bone`,
`Drive Source Component = Mesh`, `Drive Wheel Name = LM_Wheel_01`,
`Drive Rotation Axis = Y`, `Chaos Wheel Index = 6` и `Reverse Track Direction = On`.
`Animate From Track Speed` по умолчанию выключен.

{% include unreal-shot.html id='t80-track-drive' %}

[`Chaos Wheel Index`]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }})
выбирает одно физическое колесо этого борта как источник радиуса качения;
в режиме `Chaos Wheel` из него также читается угол. Это индекс в `Wheel Setups`,
начиная с нуля, а не номер кости. В примере запись `6` соответствует
`LM_Wheel_01_Virtual`; угол Builder получает от анимированной кости `LM_Wheel_01`.

Chaos моделирует тягу через физические колёса — в этой реализации это нижние
опорные катки, а не заднее ведущее колесо реальной машины. Вращение визуальных
катков и ведущего колеса согласуется в AnimBP с общей скоростью борта.
Builder использует один такой источник для прокрутки всей гусеницы.
[Почему выбран один каток и как согласовать радиусы]({{ '/docs/track-links-motion.ru.html#wheel-index' | relative_url }}).

Для правого борта повторите настройку с его сплайном, Builder, костями
и индексом колеса Chaos.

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
