---
layout: default
lang: ru
page_kind: reference
title: "Track — стыковка с Chaos Vehicles"
description: "Wheel Setups, физические радиусы Chaos и передача готовых результатов Pawn в Animation Blueprint"
product: track
doc_section: chaos
---

<p class="doc-breadcrumb">Сборка гусеницы / Стыковка с Chaos</p>

# Стыковка с Chaos Vehicles

Chaos Vehicles рассчитывает физическое движение машины, контакт катков с поверхностью и работу подвески.
[Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) рассчитывает **сплайн** по текущим положениям костей катков.
[Builder]({{ '/docs/track-links-motion.ru.html' | relative_url }}) размещает вдоль него звенья **гусеницы** и рассчитывает их прокрутку.

Здесь разобрана связь этих систем. Подключение компонентов и назначение полей — в
[«Своём Pawn»]({{ '/docs/track-manual-integration.ru.html' | relative_url }}), базовая настройка машины —
в [руководстве Epic по Chaos Vehicles](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

## Какие данные получает гусеница {#prerequisites}

Расчёт сплайна и прокрутка гусеницы используют разные источники данных:

| Компонент | Источник данных | Результат |
| --- | --- | --- |
| [Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) | Текущие трансформы костей или сокетов Skeletal Mesh; радиусы Solver | Сплайн с учётом положения катков и хода подвески. |
| Builder в режиме `Skeletal Bone`, как в текущем демо | Угол анимированной кости; физический радиус выбранного катка Chaos | Дистанция прокрутки, согласованная с видимым вращением. |
| [Builder]({{ '/docs/track-links-motion.ru.html' | relative_url }}) в режиме `Chaos Wheel` | Угол и физический радиус выбранного катка Chaos | Дистанция прокрутки звеньев вдоль сплайна. |

**Wheel Setups** задаёт физические катки Chaos. Для расчёта сплайна результат подвески должен быть применён
к костям исходного **Skeletal Mesh** через [Animation Blueprint](#animated-bones).
Для обоих способов прокрутки от вращения **Chaos Wheel Index** компонента Builder выбирает каток соответствующего борта для радиуса качения.

## Wheel Setups и движение борта {#wheel-setups}

Каждый элемент **Wheel Setups** связывает **Wheel Class** — параметры физического катка —
с **Bone Name** — его положением в скелете машины.
Chaos создаёт физические катки по этому массиву, а **Wheel Controller** применяет их состояние к указанным костям.
[Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }}) обращается к одному элементу через
[Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}).
Создание Wheel Blueprint и заполнение Wheel Setups описаны в
[официальном руководстве Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

{% include unreal-shot.html id='chaos-wheel-setups-expanded' %}

Builder переводит изменение угла в пройденную дистанцию: **Δs = Δφ × R**,
где угол выражен в радианах, а радиус берётся из физического катка Chaos.
В **Chaos Wheel** угол тоже берётся из этой записи массива;
в **Skeletal Bone** — из выбранной анимированной кости.
В текущем Panzer IV это `VehicleMesh`, `LM_Wheel_01` слева и `RM_Wheel_01` справа, ось **Y**.
Так прокрутка повторяет видимое вращение, которое Blueprint может усреднять или останавливать отдельно от физического катка.
[Настройка источников вращения]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).
Если источник угла вращается независимо от остальных катков или выбран неподходящий радиус,
прокрутка звеньев будет расходиться с движением машины.

В Panzer IV источником служит первый нижний каток каждого борта.
Крайние катки имеют другой размер и другую роль в контакте; их вращение не используется как опорная скорость для звеньев.

| Борт | Группа Wheel Setups | Крайние катки | Источник прокрутки Builder |
| --- | --- | --- | --- |
| Правый | `0–9` | `0–1` | `2` → `RM_Wheel_01` |
| Левый | `10–19` | `10–11` | `12` → `LM_Wheel_01` |

Индекс — номер элемента **Wheel Setups**, начиная с нуля; он не связан с номером в имени кости.
В Panzer IV элемент **12** содержит `LM_Wheel_01`.
Если этот элемент переместить на позицию **13**, в **Chaos Wheel Index** также нужно указать **13**.
После удаления или вставки элементов перед выбранным катком его индекс тоже изменяется.

### Ведущие катки и источник прокрутки {#driven-wheels}

**Affected by Engine** в **Wheel Class** включает участие катка Chaos в передаче крутящего момента двигателя.
Назначение этого параметра — в [руководстве Epic по Wheel Blueprint](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingandeditingchaoswheelblueprints).

{% include unreal-shot.html id='chaos-affected-engine' %}

[Rear Drive Wheel Bone]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-bone' | relative_url }}) компонента Solver
задаёт кость заднего крайнего катка для расчёта сплайна.
[Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) компонента Builder
выбирает каток для радиуса качения, а в режиме **Chaos Wheel** — также для угла вращения.
Эти поля не назначают физический привод катка.

<div class="mesh-role-pair track-drive-pair">
{% include unreal-shot.html id='chaos-drive-bone' %}
{% include unreal-shot.html id='chaos-wheel-source' %}
</div>

В демонстрационных машинах контакт катков Chaos с поверхностью используется
вместо физического контакта звеньев гусеницы.

В пяти примерах тяга распределяется по бортам, а четыре крайние опоры также получают привод.
Это обеспечивает физический контакт и тягу при заезде крайней частью гусеницы на препятствие.
Такая модель не рассчитывает передачу усилия от ведущего катка через звенья:
видимые звенья Builder не имеют физической коллизии и не передают тягу корпусу.

Общий порядок массива нужен и внутреннему дифференциальному управлению демо:
оно разделяет катки на две последовательные группы и задаёт им разную тягу и торможение.
Выбор одного катка в Builder эту группировку не заменяет.
[Разбор внутреннего узла управления бортами]({{ '/docs/track-blueprint-nodes.ru.html#differential-drive' | relative_url }}).

## Опора машины у края поверхности {#physical-support}

**Wheel Width** класса Chaos и **Track Contact Width** Solver не задают одну и ту же физическую ширину.

- В UE 5.4 **Sweep Shape = Spherecast** ищет опору сферой радиуса **Wheel Radius**. **Wheel Width** не ограничивает этот запрос по ширине. У нижнего катка Panzer IV радиус 41,7 см даёт диаметр сферы 83,4 см: она может встретить уступ сбоку от видимого катка.
- **Track Contact Width** задаёт поперечные точки проверки поверхности для формы гусеницы. Solver не прикладывает силы подвески к корпусу; уменьшение этого поля не устраняет физическую опору Chaos.
- Если на краю зависает сама машина, сначала проверьте попадания запросов подвески и коллизии Physics Asset. Если корпус падает, а видимая гусеница остаётся на уступе, проверяйте запросы Solver и его ширину контакта.

Во всех пяти сохранённых примерах **Wheel Width = 26 см**, классы используют **Spherecast**, а оба Solver имеют **Track Contact Width = 44 см**. Это снимок конфигурации, не подтверждение правильной опоры на узком уступе. Для проверки в PIE включите **`p.Vehicle.ShowSuspensionRaycasts 1`**; **`p.Vehicle.ShowRaycastComponent 1`** показывает компоненты, в которые попадают запросы Chaos. Сначала сравните точку попадания с видимым катком, затем подбирайте решение; не меняйте одновременно радиус, ширину Solver и тип запроса.

## Почему радиусы Chaos и Solver различаются {#two-radii}

У Panzer IV видимый нижний каток имеет радиус **32 см**, Solver использует **33 см**,
а каток Chaos — **41,7 см**. Эти числа описывают разные поверхности:

| Радиус | Значение Panzer IV | Назначение |
| --- | --- | --- |
| Видимый каток | **32 см** | Размер геометрии катка; используется при расчёте его видимого вращения. |
| [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) Solver | **32 + 1 = 33 см** | Радиус сплайна вокруг катка, у внутренней поверхности звеньев. |
| Wheel Radius Chaos | **33 + 8,7 = 41,7 см** | Физическая опора до наружной поверхности звена, которая соприкасается с грунтом. |

В демонстрации толщина используемого `SM_Track` между внутренней и опорной поверхностями составляет около **8,7 см**.
Если физическую опору уменьшить до 33 см, её поверхность окажется у внутренней стороны звеньев: их толщина до грунта не будет учтена.
Если увеличить радиус Solver до 41,7 см, сплайн сместится к наружной поверхности звеньев и гусеница отдалится от катка.

{% include unreal-shot.html id='chaos-ground-contact' measured=true %}

**1 см** зазора и **8,7 см** толщины относятся к геометрии поставляемого примера.
Для своей ходовой радиусы согласуются с её катками и звеньями, а не копируются как универсальные поправки.

В **Wheel Class** задаётся физический радиус Chaos, в **TrackSolver_L** — радиусы расчёта сплайна:

<div class="mesh-role-pair track-radius-pair">
{% include unreal-shot.html id='chaos-wheel-radius' %}
{% include unreal-shot.html id='chaos-solver-radius' %}
</div>

Верхние ролики имеют радиус обвода Solver **18 см** и поддерживают возвратную ветвь.
В Wheel Setups Panzer IV их нет: они не являются опорами корпуса на грунт.
Их положения используются при расчёте сплайна, но не при расчёте контакта катков Chaos с грунтом.

## Почему Solver зависит от анимации костей {#animated-bones}

Chaos рассчитывает смещение подвески. В **Animation Blueprint** узел **Wheel Controller** применяет это смещение
к костям, назначенным в **Wheel Setups**. Solver использует обновлённые трансформы этих костей для расчёта сплайна.
Без обновления костей изменение подвески не учитывается в сплайне.
[Создание Animation Blueprint и подключение Wheel Controller — документация Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4#creatingananimationblueprintwiththewheelcontrollernode).

{% include unreal-shot.html id='chaos-wheel-controller' %}

В Panzer IV кость `LM_Wheel_01` назначена и в **Wheel Setups**, и в **Solver**.
Wheel Controller обновляет её трансформ; Solver получает из него центр нижнего катка.
Если риг использует разные кости для физического и видимого катка, Animation Blueprint должен
передавать смещение подвески на кость видимого катка. Именно эту кость нужно назначить Solver.
[Имена и иерархия костей]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).

Назначение **Anim Class** компоненту Mesh описано в [«Своём Pawn»]({{ '/docs/track-manual-integration.ru.html#animation' | relative_url }}).
Solver не требует Animation Blueprint как отдельный источник данных: при другом способе анимации
необходимо обеспечить те же актуальные трансформы костей.

### Настройка Animation Blueprint: готовые результаты Pawn {#animation-blueprint-results}

В демонстрации master рассчитывает вращение катков с учётом параметров варианта.
Animation Blueprint получает **готовые углы вращения** и применяет их к костям.
Ниже показана только настройка Animation Blueprint; расчётные графы master не входят в эту схему.

#### Ссылка на Pawn

Используйте **VehicleAnimationInstance** как **Parent Class** и Skeleton своей машины.
В **Event Blueprint Initialize Animation** подключите **Try Get Pawn Owner** к **Cast To** класса своего Pawn,
затем сохраните результат в переменную-ссылку **TrackDemoVehicle**.
В `ABP_PanzerIV` её тип — `BP_PanzerIV Object Reference`; у другого варианта тип должен соответствовать его Pawn.

{% include unreal-shot.html id='chaos-abp-owner' %}

#### Значения вращения

В **AnimGraph** получайте следующие переменные через сохранённую ссылку на Pawn.
Суффиксы `_L` и `_R` обозначают левый и правый борта:

| Готовый результат Pawn | Кости Panzer IV |
| --- | --- |
| `RoadWheelAngularVelocity_L` / `_R` | `LM_Wheel_01–08` / `RM_Wheel_01–08` — нижние катки. |
| `FrontWheelAngularVelocity_L` / `_R` | `LF_Wheel_00` / `RF_Wheel_00` — передние крайние катки. |
| `RearWheelAngularVelocity_L` / `_R` | `LB_Wheel_99` / `RB_Wheel_99` — задние крайние катки. |
| `TopWheelAngularVelocity_L` / `_R` | `TopWheel01_L–04_L` / `TopWheel01_R–04_R` — верхние ролики. |

Несмотря на `AngularVelocity` в именах переменных, их результат в демо — **угол в градусах**, а не скорость в градусах в секунду.
Передавайте его непосредственно в **Make Rotator → Y (Pitch)**, без умножения на Delta Seconds.
Для Skeleton Panzer IV **X (Roll)** и **Z (Yaw)** равны нулю. У другой модели ось вращения определяется ориентацией её костей.

{% include unreal-shot.html id='chaos-abp-results' %}

#### Применение к костям

После **Mesh Space Ref Pose → Wheel Controller** последовательно подключите **Transform (Modify) Bone**
для катков и верхних роликов. На вход **Rotation** каждого узла передайте **Make Rotator** соответствующей группы и борта.
Один результат нижних катков используется для всех восьми катков этого борта; **Bone to Modify** у каждого узла свой.

{% include unreal-shot.html id='chaos-abp-rotation' %}

Для `LM_Wheel_01` в Panzer IV заданы:

- **Translation Mode = Ignore** — сохраняется смещение подвески от Wheel Controller.
- **Rotation Mode = Replace Existing**, **Rotation Space = Component Space** — применяется готовый угол вращения.
- **Scale Mode = Ignore**, **Alpha = 1**.

{% include unreal-shot.html id='chaos-abp-bone' %}

Завершите цепочку через **Component To Local → Output Pose**.
Для другой ходовой замените **Bone to Modify** и ось в **Make Rotator**, сохранив соответствие результата и группы катков.
Схема задаёт вращение видимых катков; прокрутка звеньев отдельно настраивается в
[источниках прокрутки Builder]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

### Порядок обновления {#tick-order}

Порядок обработки кадра: **Chaos Movement → обновление позы и костей Skeletal Mesh → Solver**.
У компонента **TrackSolver_L** требуется **Details → Component Tick → Advanced → Tick Group = Post Physics**.
Расчёт до обновления костей использует трансформы предыдущего кадра.
При включённом [Solve Every Tick]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }})
Solver добавляет зависимости от исходного меша и Chaos Movement, обеспечивая этот порядок.

{% include unreal-shot.html id='chaos-panzer-solver-tick' %}

### Обновление костей вне видимости {#mesh-pose-updates}

Chaos продолжает расчёт физики, когда **Skeletal Mesh** не отображается камерой.
Solver также должен получать актуальные трансформы костей в этих кадрах.
Обновление только видимого меша оставляет прежние центры катков: сплайн не учитывает текущую подвеску,
а после появления машины в кадре пересчитывается по новой позе.

Для рекомендуемой схемы у **Mesh (VehicleMesh)** требуется **Details → Optimization → Advanced →
Visibility Based Anim Tick Option = Always Tick Pose and Refresh Bones**.
Режим обновляет и анимационную позу, и трансформы костей независимо от видимости.
Это настройка **Skeletal Mesh Component**, а не Tick Group компонента Solver.
В [«Своём Pawn»]({{ '/docs/track-manual-integration.ru.html#mesh-pose' | relative_url }}) приведено действие по её назначению.

{% include unreal-shot.html id='chaos-mesh-pose-tick' %}

## Диагностика интеграции с Chaos {#troubleshooting}

| Наблюдение | Возможное рассогласование |
| --- | --- |
| Подвеска изменяет положение катков, сплайн не обновляется | Solver читает другие кости либо исходный меш не обновляет их трансформы. |
| Сплайн соответствует каткам, один борт прокручивается неверно | Builder читает каток другого борта или каток, вращение которого не соответствует скорости этого борта. |
| Катки и звенья проваливаются в грунт либо машина стоит слишком высоко | Физическая опора Chaos не согласована с геометрией катков и толщиной звеньев. |
| Сплайн обновляется с задержкой после появления машины в кадре | Поза и кости не обновлялись вне видимости. |

<a id="track-speed-input"></a>
[Передача собственной скорости звеньев]({{ '/docs/track-links-motion.ru.html#track-speed-input' | relative_url }}) относится к управлению Builder, а не к чтению катка Chaos.

<a id="example-steering"></a><a id="rpm-component"></a><a id="rpm-purpose"></a><a id="rpm-setup"></a><a id="rpm-wheel-groups"></a>
Вспомогательная логика демо вынесена в справочник: [управление бортами]({{ '/docs/track-blueprint-nodes.ru.html#differential-drive' | relative_url }})
и [обороты двигателя]({{ '/docs/track-blueprint-nodes.ru.html#rpm-component' | relative_url }}).

<div class="page-nav" markdown="1">
[← Свой Pawn]({{ '/docs/track-manual-integration.ru.html' | relative_url }})
[Форма по каткам →]({{ '/docs/track-wheel-shape.ru.html' | relative_url }})
</div>
