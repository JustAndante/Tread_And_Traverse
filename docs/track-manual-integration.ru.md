---
layout: default
lang: ru
page_kind: reference
title: "Track — интеграция в свой Pawn"
description: "Подключение компонентов, привязка костей, выбор звеньев и источника прокрутки для собственного Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Свой Pawn</p>

<a id="свой-pawn"></a>

# Свой Pawn — подготовка

В этом разделе описан **рекомендуемый** способ подключения гусеницы к собственному Pawn на примере [Panzer IV]({{ '/docs/track-five-examples.ru.html#panzer-iv' | relative_url }}).
Значения примера указаны для **левого борта** и не являются готовым пресетом для другой машины.
Для своей модели последовательно настройте Pawn, анимацию и компоненты обоих бортов.

Руководство разделено на три главы: здесь подготовка, затем настройка **Solver** и **Builder**. Сравнение ходовых — в [пяти примерах]({{ '/docs/track-five-examples.ru.html' | relative_url }}).

**[Chaos Vehicles (`ChaosVehiclesPlugin`)](https://dev.epicgames.com/documentation/unreal-engine/chaos-vehicles) — обязательная зависимость Track Spline Builder.**
Инструкция рассчитана на Pawn с настроенными движением и подвеской Chaos.
Двигатель и управление относятся к отдельному модулю движения машины;
их подготовка описана в [руководстве Epic для UE 5.4](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

{% include unreal-shot.html id='reader-plugin-chaos-vehicles' %}

[Enhanced Input (`EnhancedInput`)](https://dev.epicgames.com/documentation/unreal-engine/enhanced-input-in-unreal-engine)
нужен для [управления поставляемым демо]({{ '/docs/track-demo-play.ru.html#play' | relative_url }}).
Он включён в текущем дескрипторе плагина, но не используется расчётом гусеницы.
В своём Pawn можно оставить собственную схему ввода, в том числе Action/Axis Mappings.

{% include unreal-shot.html id='reader-plugin-enhanced-input' %}

Минимально необходимые ассеты:

- [Skeletal Mesh с костями ходовой]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}) — источник геометрии для Solver.
- [Static Mesh звена и, при необходимости, отдельный меш соединителя]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).
- [Animation Blueprint с Wheel Controller]({{ '/docs/track-chaos-vehicle.ru.html#animated-bones' | relative_url }}) для описанного ниже способа анимации подвески и вращения катков.

Инструкция использует **рекомендуемую схему с Animation Blueprint**:
он анимирует подвеску и катки, Solver обновляет сплайн по положению костей,
а Builder прокручивает звенья от выбранного источника своего борта.
При прямой анимации вращения от катка Chaos используйте **Chaos Wheel**.
Если Blueprint усредняет или отдельно останавливает видимое вращение, как в текущем демо,
используйте **Skeletal Bone**, чтобы прокрутка совпадала с анимацией.
[Другие источники вращения и передача скорости борта]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

## 1. Подготовка Pawn и анимации {#animation}

<a id="first-drive-checklist"></a>

### Pawn, меш и компонент Chaos {#chaos-component}

Откройте **Blueprint самого Pawn** — в примере это [BP_PanzerIV]({{ '/docs/track-five-examples.ru.html#panzer-iv' | relative_url }}).
При создании нового Blueprint выберите **Parent Class = WheeledVehiclePawn**.
Этот класс автоматически создаёт два наследуемых компонента:

- `Mesh (VehicleMesh)` — Skeletal Mesh машины;
- `Vehicle Movement Component (VehicleMovementComp)` — компонент типа `ChaosWheeledVehicleMovementComponent`.

**Второй компонент движения вручную добавлять не нужно.**
В демо `BP_TrackVehicle_Master` наследуется от `WheeledVehiclePawn`, а пять машин — от мастера.

В **Components** выберите `Mesh (VehicleMesh)` и назначьте свои **Skeletal Mesh** и **Physics Asset**.
Проверьте коллизию корпуса и **Simulate Physics**.
[Создание и настройка физических тел машины — в отдельном разделе Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingandeditingaphysicsasset).
У дочернего Blueprint мастера общая логика уже унаследована, но меш и настройки ходовой нужно адаптировать к своей модели.

{% include unreal-shot.html id='reader-panzer-mesh-physics-context' directed=true %}

### Физические элементы ходовой в Chaos {#physics-wheels}

В Solver учитываются нижние катки, верхние ролики и два крайних катка каждого борта.
Но **Wheel Setups** содержит только элементы, которым нужна физика Chaos.
У Panzer IV это **20 элементов**: на каждом борту два крайних катка и восемь нижних.
Четыре верхних ролика на борт в этот массив не входят: их кости остаются частью ходовой и используются Solver и анимацией.

В Blueprint класса `ChaosVehicleWheel` соответствующего катка задайте радиус, ширину, подвеску, сцепление и участие в тяге/торможении.
[Радиус Chaos и радиус Solver имеют разное назначение]({{ '/docs/track-chaos-vehicle.ru.html#two-radii' | relative_url }}).

В сохранённом Panzer IV используются три класса физических катков. Ниже — их значения, не универсальный пресет для другой машины.

**Нижние катки — `BP_Wheel_PanzerIV`:**

- **Wheel Radius:** 41,7 см; **Wheel Width:** 26 см.
- **Suspension Max Raise / Max Drop:** 20 / 10 см.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 1400.

{% include unreal-shot.html id='reader-panzer-wheel-road-current' directed=true %}

**Передний крайний каток — `BP_PanzerIV_Bogies_EndWheel_Front`:**

- **Wheel Radius:** 59,7 см; **Wheel Width:** 26 см.
- **Suspension Max Raise / Max Drop:** 2 / 1 см.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 14000.

{% include unreal-shot.html id='reader-panzer-wheel-front-current' directed=true %}

**Задний крайний каток — `BP_PanzerIV_Bogies_EndWheel_Rear`:**

- **Wheel Radius:** 53,7 см; **Wheel Width:** 26 см.
- **Suspension Max Raise / Max Drop:** 2 / 1 см.
- **Suspension Damping Ratio:** 5; **Spring Rate:** 14000.

{% include unreal-shot.html id='reader-panzer-wheel-rear-current' directed=true %}

Во всех трёх сохранённых классах **Sweep Shape = Spherecast**. В UE 5.4 запрос подвески использует сферу радиуса **Wheel Radius**, а не цилиндр шириной **Wheel Width**. Поэтому у края опоры он может находить поверхность сбоку от видимого катка. [Как различить физическую опору Chaos и контакт гусеницы Solver]({{ '/docs/track-chaos-vehicle.ru.html#physical-support' | relative_url }}).

Детальная настройка движения и подвески относится к [руководству Chaos Vehicles](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingandeditingchaoswheelblueprints).

Затем в **Components** выберите унаследованный `VehicleMovementComp`.
В **Details → Wheel Setup → Wheel Setups** назначьте **Wheel Class** и **Bone Name** для соответствующих физических катков обоих бортов.
Проверьте [порядок массива и индексы]({{ '/docs/track-chaos-vehicle.ru.html#wheel-setups' | relative_url }}): число в имени кости не является индексом.

{% include unreal-shot.html id='reader-panzer-wheel-array-current' directed=true %}

### Animation Blueprint {#animation-blueprint}

[Animation Blueprint]({{ '/docs/track-chaos-vehicle.ru.html#animation-blueprint-results' | relative_url }}) применяет подвеску и вращение к костям ходовой.
Solver и Builder не анимируют Skeletal Mesh. Если используется другой способ анимации,
он должен обеспечивать [актуальные трансформы костей]({{ '/docs/track-chaos-vehicle.ru.html#animated-bones' | relative_url }}).

#### Подготовка Animation Blueprint {#animation-setup}

Если Animation Blueprint ещё нет:

1. Создайте **Animation Blueprint** для Skeleton своей ходовой. Для схемы Chaos выберите **Parent Class = VehicleAnimationInstance**.
2. В **AnimGraph** подайте **Mesh Space Ref Pose** в **Wheel Controller**, затем переведите результат из Component Space в Local Space перед **Output Pose**. Wheel Controller применяет движение подвески и вращение к костям из **Wheel Setups**.
3. Проверьте, что анимируются кости обоих бортов, которые читает Solver. Верхние ролики Panzer IV не входят в Wheel Setups: для них сохранено своё управление костями, а не дополнительная физическая подвеска Chaos.

На снимке — начало AnimGraph Panzer IV. Дополнительные **Transform (Modify) Bone** относятся к его конкретной ходовой; переносить весь граф в другой Skeleton без адаптации не нужно. Если меняете видимое вращение после Wheel Controller, Builder должен читать итоговую кость через **Skeletal Bone**.

{% include unreal-shot.html id='chaos-wheel-controller' %}

#### Назначение и проверка {#animation-assignment}

На **Mesh (VehicleMesh)** в **Details → Animation** установите **Animation Mode = Use Animation Blueprint**,
затем в **Anim Class** выберите подготовленный Animation Blueprint.
В Panzer IV это [ABP_PanzerIV]({{ '/docs/track-physics-solver.ru.html#examples' | relative_url }}).
Для своей модели используйте Animation Blueprint её Skeleton; готовый AnimBP Panzer IV нужно адаптировать, если Skeleton отличается.

{% include unreal-shot.html id='reader-panzer-animation-context' %}

<a id="mesh-pose"></a>

Для этого же **Mesh (VehicleMesh)** в **Details → Optimization → Advanced** установите
**Visibility Based Anim Tick Option = Always Tick Pose and Refresh Bones**.
[Назначение режима и обновление костей вне видимости]({{ '/docs/track-chaos-vehicle.ru.html#mesh-pose-updates' | relative_url }}).

{% include unreal-shot.html id='chaos-mesh-pose-tick' %}

## 2. Компоненты {#components}

Добавьте три компонента для левого борта. В таблице — рекомендуемые имена:

| Компонент | Имя компонента | Назначение |
| --- | --- | --- |
| [Spline Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-spline-components-overview-in-unreal-engine?application_version=5.4) | `TrackSpline_L` | Хранение рассчитанного сплайна. |
| [Track Physics Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) | `TrackSolver_L` | Расчёт сплайна по костям катков и контакту с поверхностью. |
| [Track Spline Builder]({{ '/docs/track-links-motion.ru.html' | relative_url }}) | `TrackBuilder_L` | Размещение и прокрутка звеньев. |

Родитель сплайнов в **Components** — компонент [Skeletal Mesh ходовой]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).
В демонстрационном мастере `BP_TrackVehicle_Master` это `Mesh (VehicleMesh)`;
[Panzer IV]({{ '/docs/track-five-examples.ru.html#panzer-iv' | relative_url }}) наследует от него компоненты обоих бортов.

{% include unreal-shot.html id='five-master-components' %}

{% include track-pawn-redirects.html %}

<div class="page-nav" markdown="1">
[Далее: Solver →]({{ '/docs/track-own-pawn-solver.ru.html' | relative_url }})
</div>
