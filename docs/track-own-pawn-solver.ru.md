---
layout: default
lang: ru
page_kind: reference
title: "Track — Свой Pawn — Solver"
description: "Подключение компонентов, привязка костей, выбор звеньев и источника прокрутки для собственного Pawn"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Свой Pawn</p>

# Свой Pawn — Solver

## Настройка Solver {#shape}

Выберите **TrackSolver_L** в **Components**.
Назначьте [связи компонентов](#solver-output), затем [кости и размеры катков](#solver-source).
[Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) рассчитывает сплайн по этим данным.

### Связи, кости и размеры катков {#solver-output}

<a id="bindings"></a>

<div class="track-setup-steps" markdown="1">

1. **Связи компонентов**

   В **Details → Output** задайте, куда Solver записывает результат и какой Builder размещает звенья:

   - [Target Spline]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}) — сплайн этого борта, `TrackSpline_L`.
   - [Track Builder]({{ '/docs/track-settings-reference.ru.html#track-builder' | relative_url }}) — Builder этого борта, `TrackBuilder_L`. При автоматическом запуске Solver сначала рассчитывает сплайн, затем инициализирует этот Builder.

2. **Источник костей** <a id="solver-source"></a>

   В **Details → Setup → Source** выберите исходный меш ходовой.
   Названия костей смотрите в его [Skeleton Tree]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).

   - [Source Mesh Component]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) — компонент Skeletal Mesh, из которого считываются положения катков. В Panzer IV — `VehicleMesh`.
   - [Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }}) — автоматическое определение количества катков и роликов по именам костей. В Panzer IV выключено: количество задано вручную.
   - [Префикс, индекс и суффикс]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}) должны соответствовать именам костей своей модели. Эти части имени задаются отдельно для нижних катков и верхних роликов.

3. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Prefix]({{ '/docs/track-settings-reference.ru.html#road-wheel-prefix' | relative_url }}) и [Road Wheel Suffix]({{ '/docs/track-settings-reference.ru.html#road-wheel-suffix' | relative_url }}) — начало и окончание имени кости нижнего катка. Для левого борта Panzer IV префикс — `LM_Wheel_`.
   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — количество катков при выключенном [Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }}). В Panzer IV — **8**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — контактный радиус, по которому Solver огибает нижние катки. В Panzer IV — **33 см**.

4. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) включите, если верхние ролики есть; при их отсутствии выключите. В Panzer IV включён.
   - [Top Roller Bone Prefix]({{ '/docs/track-settings-reference.ru.html#top-roller-bone-prefix' | relative_url }}) и [Top Roller Bone Suffix]({{ '/docs/track-settings-reference.ru.html#top-roller-bone-suffix' | relative_url }}) — части имени кости ролика. В Panzer IV — `TopWheel` и `_L`.
   - [Top Roller Count]({{ '/docs/track-settings-reference.ru.html#top-roller-count' | relative_url }}) — количество роликов при выключенном [Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }}). В Panzer IV — **4**.
   - [Top Roller Contact Radius]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}) — контактный радиус верхних роликов. В Panzer IV — **18 см**.

5. **[Передний крайний каток — Front End Wheel]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Bone]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-bone' | relative_url }}) — полное имя кости переднего крайнего катка. В Panzer IV — `LF_Wheel_00`.
   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — радиус обвода гусеницы вокруг него. В Panzer IV — **51 см**.

6. **[Задний крайний каток — Rear Drive Wheel]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Rear Drive Wheel Bone]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-bone' | relative_url }}) — полное имя кости заднего крайнего катка. В Panzer IV — `LB_Wheel_99`.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — радиус обвода гусеницы вокруг него. В Panzer IV — **45 см**.

</div>

<div class="track-debug-settings">
{% include unreal-shot.html id='reader-solver-fields' numbered=true %}
{% include unreal-shot.html id='reader-debug-panzer' numbered=true %}
</div>

[Радиусы Solver]({{ '/docs/track-wheel-shape.ru.html#радиусы-обвода' | relative_url }}) определяют сплайн вокруг катков;
[радиусы физических катков]({{ '/docs/track-chaos-vehicle.ru.html#two-radii' | relative_url }}) настраиваются отдельно в Chaos.

### Контакт с поверхностью {#ground-contact}

В **Details → Setup → Trace** у сохранённого Panzer IV стоит **Track Contact Width = 44 см**: это ширина полосы размещения поперечных проб Solver, не ширина физического катка Chaos. Для своей модели согласуйте её с рабочей шириной звена; это значение примера, а не проверенный пресет опоры на узком уступе.
Это не масштаб меша. Если звено стало шире или уже, измените и ширину контакта;
визуальная ширина задаётся мешем и **Instance Scale** в Builder.

**Ground Contact Offset = 4,95 см** отдельно оставляет место для части звена ниже сплайна.
[Ширина проверки и толщина звена — два разных размера]({{ '/docs/track-ground-contact.ru.html#width-offset' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-ground-context' directed=true %}

### Автоматический запуск {#solver-startup}

По умолчанию в Solver уже включены:

- [Automatic Initialization]({{ '/docs/track-settings-reference.ru.html#automatic-initialization' | relative_url }}) — начальный расчёт при запуске.
- [Solve Every Tick]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }}) — обновление сплайна во время работы.

При запуске **Play** Solver рассчитывает `TrackSpline_L`.
Во время игры сплайн обновляется с учётом положения катков и поверхности под гусеницей.

{% include unreal-shot.html id='reader-startup' %}

### Порядок обновления Solver {#solver-tick}

У **TrackSolver_L** в **Details → Component Tick → Advanced** установите
[Tick Group]({{ '/docs/track-chaos-vehicle.ru.html#tick-order' | relative_url }}) = **Post Physics**.
Для этой схемы Solver должен рассчитывать сплайн после физики Chaos и обновления позы меша.
[Обновление костей Mesh]({{ '/docs/track-manual-integration.ru.html#mesh-pose' | relative_url }}) настраивается в шаге 1.

{% include unreal-shot.html id='chaos-panzer-solver-tick' %}

### Качество для своей и остальных машин {#runtime-quality}

В пяти примерах гусеница своей управляемой машины рассчитывается в **Full Physical**,
а остальных машин на этом клиенте — в **Cheap Remote**. Это качество визуального сплайна,
не физики движения Chaos.

Чтобы использовать такую же схему, у **каждого Solver** в **Details → Runtime → Quality Selection** задайте:

- **Quality Selection = Local Ownership**;
- **Locally Controlled Quality = Full Physical**;
- **Remote / Near Quality = Cheap Remote**.

У нового Solver политика по умолчанию — **Manual**: автоматический выбор нужно включить явно.
[Режимы качества и проверка локального владения]({{ '/docs/track-quality-network.ru.html#quality-selection' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-quality-context' %}


## Дополнительные настройки Solver {#example-deltas}

Ниже перечислены отличия **TrackSolver_L** Panzer IV от нового компонента класса, включая настройки, унаследованные от мастера. Это значения примера, а не универсальный пресет.
Расстояния указаны в сантиметрах, скорость — в см/с, время — в секундах, углы — в градусах; веса и коэффициенты без единиц.
Автоматически созданные **Control Points** сюда не входят: вручную их не настраиваем.
Поля, оставшиеся по умолчанию, подробно описаны в [полном справочнике Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}).

### Связи и нижние катки {#delta-source}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Target Spline`]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}) | None → TrackSpline_L | Записать рассчитанную форму в сплайн левого борта. |
| [`Source Mesh Component`]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) | None → VehicleMesh | Считать кости именно из меша ходовой. |
| [`Auto Detect Wheel Counts`]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }}) | On → Off | Задать состав ходовой вручную. |
| [`Road Wheel Count`]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) | 7 → 8 | Учесть восемь нижних катков. |
| [`Trace Free Wheel Anchors`]({{ '/docs/track-settings-reference.ru.html#trace-free-wheel-anchors' | relative_url }}) | On → Off | Не искать отдельный контакт для этих опор. |
| [`Road Wheel Contact Radius`]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) | 39 → 33 | Обвод нижнего ряда по радиусу меша. |

### Верхняя ветвь {#delta-upper}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Sag To Next`]({{ '/docs/track-settings-reference.ru.html#sag-to-next' | relative_url }}) | 8 → 2 | Небольшой исходный провис после ролика. |
| [`Top Roller Contact Radius`]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}) | 22 → 18 | Обвод верхних роликов. |
| [`Allow Top Roller Detach`]({{ '/docs/track-settings-reference.ru.html#allow-top-roller-detach' | relative_url }}) | Off → On | Разрешить верхней ветви отрываться от ролика. |
| [`Upper Run Physics Weight`]({{ '/docs/track-settings-reference.ru.html#upper-run-physics-weight' | relative_url }}) | 0.45 → 1 | Полное участие верхней ветви в симуляции. |
| [`Speed Tension`]({{ '/docs/track-settings-reference.ru.html#speed-tension' | relative_url }}) | Off → On | Уменьшать провис при движении. |
| [`Speed Tension Start`]({{ '/docs/track-settings-reference.ru.html#speed-tension-start' | relative_url }}) | 250 → 50 | Начать скоростное натяжение раньше. |
| [`Speed Tension Full`]({{ '/docs/track-settings-reference.ru.html#speed-tension-full' | relative_url }}) | 950 → 200 | Достичь полного натяжения при 200 см/с. |
| [`Speed Tension Strength`]({{ '/docs/track-settings-reference.ru.html#speed-tension-strength' | relative_url }}) | 0.85 → 1 | Использовать полную силу скоростного натяжения. |

{% include unreal-shot.html id='reader-panzer-solver-upper-tuning' directed=true %}

### Крайние катки {#delta-ends}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Rear Drive Wheel Bone`]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-bone' | relative_url }}) | LB_Wheel_08 → LB_Wheel_99 | Привязать задний обвод к правильной кости. |
| [`Front End Wheel Wrap Radius`]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) | 55 → 51 | Обвод переднего крайнего катка. |
| [`Rear Drive Wheel Wrap Radius`]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) | 0 → 45 | Отдельный радиус заднего крайнего катка. |
| [`Wrap Points Per End Wheel`]({{ '/docs/track-settings-reference.ru.html#wrap-points-per-end-wheel' | relative_url }}) | 3 → 9 | Более подробная дуга каждого крайнего катка. |
| [`Edge Road Wheel Guard Points`]({{ '/docs/track-settings-reference.ru.html#edge-road-wheel-guard-points' | relative_url }}) | 3 → 1 | Одна дополнительная опора у крайнего нижнего катка. |
| [`End Wheel Wrap Arc`]({{ '/docs/track-settings-reference.ru.html#end-wheel-wrap-arc' | relative_url }}) | 130 → 170 | Расширить исходную дугу обвода. |
| [`End Wheel Wrap Angle Offset`]({{ '/docs/track-settings-reference.ru.html#end-wheel-wrap-angle-offset' | relative_url }}) | 0 → 10 | Сдвинуть исходную дугу на 10°. |
| [`End Wheel Physics Weight`]({{ '/docs/track-settings-reference.ru.html#end-wheel-physics-weight' | relative_url }}) | 0 → 0.12 | Небольшое участие крайних опор в симуляции. |
| [`Trace Lower Transitions`]({{ '/docs/track-settings-reference.ru.html#trace-lower-transitions' | relative_url }}) | On → Off | Не трассировать переходы отдельно. |
| [`Transition Detail Points`]({{ '/docs/track-settings-reference.ru.html#transition-detail-points' | relative_url }}) | 2 → 0 | Не добавлять точки этих переходов. |

### Детализация формы {#delta-shape}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Unsupported Span Sag Ratio`]({{ '/docs/track-settings-reference.ru.html#unsupported-span-sag-ratio' | relative_url }}) | 0.08 → 0.03 | Небольшой исходный провис неподдерживаемых участков. |

### Поиск поверхности {#delta-contact}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Snap Trace Points To Ground`]({{ '/docs/track-settings-reference.ru.html#snap-trace-points-to-ground' | relative_url }}) | On → Off | Не приклеивать точки к поверхности жёстко. |
| [`Ground Trace Length`]({{ '/docs/track-settings-reference.ru.html#ground-trace-length' | relative_url }}) | 350 → 380 | Искать поверхность на достаточной глубине. |
| [`Ground Trace Start Height`]({{ '/docs/track-settings-reference.ru.html#ground-trace-start-height' | relative_url }}) | 120 → 130 | Начать поиск выше текущей точки. |
| [`Track Contact Width`]({{ '/docs/track-settings-reference.ru.html#track-contact-width' | relative_url }}) | 0 → 44 | Распределить поперечные пробы по сохранённой полосе 44 см; это не физическая ширина катка Chaos. |
| [`Ground Contact Offset`]({{ '/docs/track-settings-reference.ru.html#ground-contact-offset' | relative_url }}) | 0 → 4.95 | Оставить место для меша ниже сплайна. |
| [`Ground Trace Radius`]({{ '/docs/track-settings-reference.ru.html#ground-trace-radius' | relative_url }}) | 3 → 4 | Объёмная проба поверхности радиусом 4 см. |
| [`Min Surface Up Dot`]({{ '/docs/track-settings-reference.ru.html#min-surface-up-dot' | relative_url }}) | 0.35 → 0.28 | Допустить более наклонную опорную поверхность. |
| [`Maximum Ground Snap Distance`]({{ '/docs/track-settings-reference.ru.html#maximum-ground-snap-distance' | relative_url }}) | 26 → 10 | Ограничить подтягивание к найденному контакту. |
| [`Surface Object Types`]({{ '/docs/track-settings-reference.ru.html#surface-object-types' | relative_url }}) | — → (ObjectTypeQuery1) | Сохранённый WorldStatic; не используется при World Static Only. |
| [`Trace Complex`]({{ '/docs/track-settings-reference.ru.html#trace-complex' | relative_url }}) | Off → On | Проверять сложную коллизию поверхности. |

### Физическая цепь {#delta-chain}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Fast Follow Speed`]({{ '/docs/track-settings-reference.ru.html#fast-follow-speed' | relative_url }}) | 80 → 135 | Сохранено для Fast Follow; не используется в Physical Chain. |
| [`Downward Speed Multiplier`]({{ '/docs/track-settings-reference.ru.html#downward-speed-multiplier' | relative_url }}) | 3 → 5 | Сохранено для Fast Follow; не используется в Physical Chain. |
| [`Chain Gravity Scale`]({{ '/docs/track-settings-reference.ru.html#chain-gravity-scale' | relative_url }}) | 1 → 1.4 | Увеличить действие гравитации на цепь. |
| [`Constraint Iterations`]({{ '/docs/track-settings-reference.ru.html#constraint-iterations' | relative_url }}) | 12 → 18 | Больше проходов для соблюдения длины. |
| [`Max Substep Time`]({{ '/docs/track-settings-reference.ru.html#max-substep-time' | relative_url }}) | 0.016 → 0.012 | Меньший временной шаг симуляции. |
| [`Length Stiffness`]({{ '/docs/track-settings-reference.ru.html#length-stiffness' | relative_url }}) | 0.85 → 0.94 | Сильнее удерживать длины сегментов. |
| [`Bend Stiffness`]({{ '/docs/track-settings-reference.ru.html#bend-stiffness' | relative_url }}) | 0.18 → 0.06 | Позволить цепи свободнее изгибаться. |
| [`Generated Shape Pull`]({{ '/docs/track-settings-reference.ru.html#generated-shape-pull' | relative_url }}) | 0.35 → 0.01 | Слабее тянуть цепь к исходному контуру. |
| [`Wheel Guide Pull`]({{ '/docs/track-settings-reference.ru.html#wheel-guide-pull' | relative_url }}) | 0.1 → 0.24 | Сильнее подтягивать направляющие опоры. |
| [`Per-Segment Slack Ratio`]({{ '/docs/track-settings-reference.ru.html#per-segment-slack-ratio' | relative_url }}) | 0 → 0.02 | Добавить небольшой запас длины. |
| [`Max Slack Per Segment`]({{ '/docs/track-settings-reference.ru.html#max-slack-per-segment' | relative_url }}) | 8 → 10 | Ограничить запас длины сегмента. |
| [`Ground Contact Slack Scale`]({{ '/docs/track-settings-reference.ru.html#ground-contact-slack-scale' | relative_url }}) | 0.25 → 0.12 | Сократить запас длины у контакта с поверхностью. |
| [`Rest Length Adapt Speed`]({{ '/docs/track-settings-reference.ru.html#rest-length-adapt-speed' | relative_url }}) | 12 → 14 | Быстрее адаптировать опорную длину. |
| [`Max Point Speed (cm/s)`]({{ '/docs/track-settings-reference.ru.html#max-point-speed-cm-s' | relative_url }}) | 2200 → 2600 | Ограничить скорость отдельной точки. |
| [`Max Constraint Correction`]({{ '/docs/track-settings-reference.ru.html#max-constraint-correction' | relative_url }}) | 35 → 42 | Ограничить поправку длины за проход. |
| [`Physical Contact Hold Strength`]({{ '/docs/track-settings-reference.ru.html#physical-contact-hold-strength' | relative_url }}) | 1 → 0.35 | Ослабить удержание на контакте. |
| [`Ground Contact Friction`]({{ '/docs/track-settings-reference.ru.html#ground-contact-friction' | relative_url }}) | 0.5 → 0.6 | Увеличить затухание движения вдоль поверхности. |
| [`Ground Normal Damping`]({{ '/docs/track-settings-reference.ru.html#ground-normal-damping' | relative_url }}) | 0.85 → 0.92 | Сильнее гасить движение поперёк поверхности. |
| [`Maximum Extra Sag`]({{ '/docs/track-settings-reference.ru.html#maximum-extra-sag' | relative_url }}) | 35 → 45 | Допустить больший дополнительный провис. |
| [`Extra Sag Limit Strength`]({{ '/docs/track-settings-reference.ru.html#extra-sag-limit-strength' | relative_url }}) | 0.65 → 0.45 | Мягче ограничивать этот провис. |
| [`Wheel Clearance`]({{ '/docs/track-settings-reference.ru.html#wheel-clearance' | relative_url }}) | 0 → 0.25 | Оставить небольшой зазор до катка. |
| [`Wheel Surface Following`]({{ '/docs/track-settings-reference.ru.html#wheel-surface-following' | relative_url }}) | 0 → 0.22 | Мягко направлять цепь вдоль катка. |
| [`Wheel Surface Guide Band`]({{ '/docs/track-settings-reference.ru.html#wheel-surface-guide-band' | relative_url }}) | 18 → 22 | Зона действия направляющей вокруг катка. |
| [`Track Plane Strength`]({{ '/docs/track-settings-reference.ru.html#track-plane-strength' | relative_url }}) | 0.85 → 0.9 | Сильнее удерживать цепь в плоскости борта. |
| [`Traced Point Physics Weight`]({{ '/docs/track-settings-reference.ru.html#traced-point-physics-weight' | relative_url }}) | 0.2 → 0.86 | Повысить участие трассируемых точек в физике. |
| [`Linear Inertia Scale`]({{ '/docs/track-settings-reference.ru.html#linear-inertia-scale' | relative_url }}) | 0.12 → 0.42 | Сильнее реагировать на поступательное движение корпуса. |
| [`Angular Inertia Scale`]({{ '/docs/track-settings-reference.ru.html#angular-inertia-scale' | relative_url }}) | 0.08 → 0.32 | Сильнее реагировать на поворот корпуса. |
| [`Max Inertia Kick Speed`]({{ '/docs/track-settings-reference.ru.html#max-inertia-kick-speed' | relative_url }}) | 220 → 950 | Допустить более сильный инерционный импульс. |
| [`Pin Non-Trace Points (Guided)`]({{ '/docs/track-settings-reference.ru.html#pin-non-trace-points-guided' | relative_url }}) | On → Off | Снять принудительную фиксацию нетрассируемых точек. |
| [`Free Point Physics Weight`]({{ '/docs/track-settings-reference.ru.html#free-point-physics-weight' | relative_url }}) | 0.35 → 1 | Полное участие свободных точек в физике. |

{% include unreal-shot.html id='reader-panzer-solver-chain-tuning' directed=true %}

### Запуск, качество и обновление {#delta-runtime}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| [`Builder Update Movement Threshold`]({{ '/docs/track-settings-reference.ru.html#builder-update-movement-threshold' | relative_url }}) | 0.15 → 0.1 | Обновлять звенья при меньшем изменении формы. |
| [`Track Builder`]({{ '/docs/track-settings-reference.ru.html#track-builder' | relative_url }}) | None → TrackBuilder_L | Связать Solver с Builder этого же борта. |
| [`Quality Selection`]({{ '/docs/track-settings-reference.ru.html#quality-selection' | relative_url }}) | Manual → LocalOwnership | Выбирать Full/Cheap по локальному управлению Pawn. |
| [`Lower Transition Tangent Scale`]({{ '/docs/track-settings-reference.ru.html#lower-transition-tangent-scale' | relative_url }}) | 0.35 → 0.6 | Форма переходов нижней ветви в Cheap. |
| [`Initialization Delay`]({{ '/docs/track-settings-reference.ru.html#beginplay-rebuild-delay' | relative_url }}) | 0.2 → 0.15 | Задержка начального расчёта. |
| [`Solve Interval`]({{ '/docs/track-settings-reference.ru.html#solve-interval' | relative_url }}) | 0.033 → 0.016 | Интервал расчёта формы, а не физики Chaos. |

### Отладочная отрисовка {#delta-debug}

| Поле | По умолчанию → Panzer IV | Для чего в примере |
| --- | --- | --- |
| `Draw Wheel Guide Circles` | Off → On | Сохранённая отладочная отрисовка; после проверки выключите. |
| `Draw Solved Track Loop` | Off → On | Сохранённая отладочная отрисовка; после проверки выключите. |

<div class="page-nav" markdown="1">
[← Подготовка]({{ '/docs/track-manual-integration.ru.html' | relative_url }})
[Далее: Builder и проверка →]({{ '/docs/track-own-pawn-builder.ru.html' | relative_url }})
</div>
