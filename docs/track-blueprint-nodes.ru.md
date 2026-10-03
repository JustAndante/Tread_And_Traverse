---
layout: default
title: "Blueprint-ноды гусеницы — Русский"
description: "Справочник Blueprint-нод Track Spline Builder и Track Physics Solver"
lang: ru
page_kind: reference
product: track
doc_section: nodes
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Справочник</p>

# Blueprint-ноды гусеницы

Справочник действий [Track Spline Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }})
и [Track Physics Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}). Снимок каждой ноды из **Unreal Editor 5.4**
показан прямо в таблице. На нём видны штатные входы, выходы и значения по умолчанию;
входы **Advanced** раскрыты. Нажмите снимок, чтобы открыть его в полном размере.

Здесь перечислены все **26** собственных `BlueprintCallable`/`BlueprintPure` функций Track-плагина, включая две внутренние. Унаследованные узлы Unreal Engine и служебные Getter/Setter совместимости в этот список не входят.

Для ноды компонента перетащите нужный Solver или Builder из **Components** в граф как **Get**.
Создайте ноду из выхода этой ссылки: в **Target** будет выбран именно этот компонент.

## Применение нод

Новые компоненты используют [автоматический запуск]({{ '/docs/track-own-pawn-solver.ru.html#solver-startup' | relative_url }}) по умолчанию.
Blueprint-ноды позволяют отдельно управлять генерацией, сборкой и движением:

| Задача | Когда вызывать |
| --- | --- |
| <a id="generate-controls-from-wheel-rig"></a> `Generate Controls From Wheel Rig` | Пересоздать [управляющие точки]({{ '/docs/track-settings-reference.ru.html#control-points' | relative_url }}) после изменения костей или радиусов при ручной генерации. |
| <a id="rebuild-track"></a> `Rebuild Track` | Пересоздать звенья после изменения меша, количества или настроек сборки. Не каждый кадр. |
| <a id="set-track-speed"></a> `Set Track Speed` / `Set Distance Offset` | Задать движение вручную вместо чтения вращения катка. |

Зависимости Solver и Builder описаны в разделе
[«Компоненты на каждый борт»]({{ '/docs/track-manual-integration.ru.html#components' | relative_url }}).

{% include unreal-shot.html id='reader-startup' %}

<a id="builder-nodes"></a>

## Track Spline Builder — Core

| Нода | Когда использовать | Результат |
|---|---|---|
| `Rebuild Track` | После изменения сплайна, меша, количества звеньев, соединителей или ориентации. | Полностью пересоздаёт экземпляры мешей и возвращает их количество. |
| <a id="update-track-offset"></a> `Update Track Offset` | Для перемещения уже созданных звеньев по сплайну без изменения их количества. | Обновляет положение, поворот и масштаб экземпляров без полной пересборки. |
| <a id="set-distance-offset"></a> `Set Distance Offset` | Для прямого управления положением звеньев вдоль замкнутого контура. | Задаёт смещение всей цепи вдоль сплайна в сантиметрах; при `Update Now` сразу обновляет положение звеньев. |
| `Set Track Speed` | Для автоматической прокрутки при включённом [Animate From Track Speed]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}). | Задаёт линейную скорость прокрутки в см/с; отрицательное значение меняет направление. |

## Track Spline Builder — Diagnostics и Advanced

| Нода | Назначение |
|---|---|
| <a id="get-expected-link-count"></a> `Get Expected Link Count` | Считает ожидаемое количество основных звеньев по текущему сплайну и настройкам, не перестраивая гусеницу. |
| <a id="clear-auto-created-instances"></a> `Clear Auto Created Instances` | Очищает экземпляры звеньев и соединителей в выходных ISM, найденных по ссылкам или именам Builder. Сами компоненты сохраняются; очистка затрагивает и явно назначенные выходы. |

## Stateless-ноды Track Spline Builder

Эти функции не требуют компонента `Track Spline Builder`: сплайн, выходной ISM, меш и настройки
передаются непосредственно во входы ноды. Используйте их, если сборкой управляет собственный Blueprint.

| Нода | Назначение |
|---|---|
| <a id="rebuild-track-from-spline"></a> `Rebuild Track From Spline` | Полностью строит ISM-слой из переданных spline, mesh и build settings. |
| <a id="update-track-offset-from-spline"></a> `Update Track Offset From Spline` | Обновляет только положение уже существующих экземпляров мешей. Количество звеньев не меняет. |
| <a id="calculate-track-link-count"></a> `Calculate Track Link Count` | Возвращает расчётное количество звеньев без создания экземпляров мешей. |

Компонент Builder сохраняет настройки и данные предыдущего расчёта между кадрами.
У функций этого раздела нужные ссылки и настройки передаются при каждом вызове.

## Фазы движения Track Spline Builder

Эти ноды возвращают новое значение фазы; они не обновляют звенья сами по себе. В компактном отображении Blueprint подписи пинов скрыты, поэтому входы указаны в таблице.

| Нода | Назначение |
|---|---|
| `Advance Wheel Rotation Phase` | Складывает `Current Angle Degrees` и `Delta Angle Degrees`, затем ограничивает угол эквивалентным оборотом. `Freeze Motion` оставляет прежнюю фазу. Результат — угол в градусах. |
| `Advance Track Distance Phase` | Складывает `Current Distance` и `Delta Distance`, затем оборачивает дистанцию по длине замкнутого `Track Spline`, сохраняя остаток шага. Результат — дистанция в сантиметрах. |

<a id="solver-nodes"></a>

## Track Physics Solver — Core

| Нода | Когда использовать | Результат |
|---|---|---|
| `Generate Controls From Wheel Rig` | После назначения скелетного меша, стороны, имён костей катков и радиусов. | Пересобирает управляющие точки по настроенной ходовой и обновляет результат проверки настройки. |
| <a id="update-track-physics-spline"></a> `Update Track Physics Spline` | Только для собственного расписания расчёта, когда автоматический Tick отключён. | Продвигает физическую модель на `Delta Time`, записывает рассчитанный контур в целевой сплайн и возвращает число точек. |

При ручном вызове [Update Track Physics Spline](#update-track-physics-spline) отключите [Solve Every Tick]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }}),
чтобы исключить двойной расчёт за кадр.

## Track Physics Solver — Setup

| Нода | Назначение |
|---|---|
| <a id="auto-assign-components"></a> `Auto Assign Components` | Ищет сплайн, исходный меш и Builder на том же Actor. После выполнения проверьте найденные ссылки. |
| <a id="validate-setup"></a> `Validate Setup` | Проверяет зависимости, катки, управляющие точки и основные ограничения; возвращает количество обнаруженных проблем. |

## Track Physics Solver — Advanced

| Нода | Назначение |
|---|---|
| <a id="rebuild-track-physics-spline"></a> `Rebuild Track Physics Spline` | Выполняет немедленный полный расчёт. `Snap` сбрасывает переход и сразу принимает новое положение. |
| <a id="reset-track-physics-state"></a> `Reset Track Physics State` | Очищает накопленные позиции, скорости, контактную память и инерцию перед следующим расчётом. |

## Track Physics Solver — Runtime Quality

| Нода | Назначение |
|---|---|
| <a id="refresh-runtime-quality-selection"></a> `Refresh Runtime Quality Selection` | Немедленно повторяет локальный выбор после смены управления Pawn, камеры или настроек. |
| <a id="set-external-runtime-quality"></a> `Set External Runtime Quality` | Задаёт качество для текущей локальной копии машины при [Quality Selection]({{ '/docs/track-settings-reference.ru.html#quality-selection' | relative_url }}) = `External`. Это значение не передаётся другим клиентам. |
| <a id="clear-external-runtime-quality"></a> `Clear External Runtime Quality` | Очищает внешнее значение; `External` снова использует [Manual / Fallback Quality]({{ '/docs/track-settings-reference.ru.html#manual-fallback-quality' | relative_url }}). |
| <a id="get-effective-runtime-quality"></a> `Get Effective Runtime Quality` | Возвращает качество, которое фактически используется на этой машине после применения политики. |

Политика доступна в Details и Blueprint. Выбранный режим действует локально;
[правила выбора качества]({{ '/docs/track-quality-network.ru.html' | relative_url }})
применяются независимо на каждом клиенте.

## Track Physics Solver — Diagnostics

| Нода | Назначение |
|---|---|
| <a id="get-solved-track-point-count"></a> `Get Solved Track Point Count` | Возвращает число точек последнего рассчитанного физического контура. |

## Track Physics Solver — внутренний вызов

| Нода | Назначение |
|---|---|
| `Rebuild Track Spline Now` | Внутренняя обёртка: вызывает `Rebuild Track Physics Spline` с `Snap = true`. Помечена `BlueprintInternalUseOnly`; для собственного графа используйте открытую ноду [Rebuild Track Physics Spline](#rebuild-track-physics-spline). |

## Условия вызова

Вспомогательные функции движения машины и RPM разобраны [ниже](#vehicle-helpers); они не являются вызовами расчёта гусеницы.

- [Rebuild Track](#rebuild-track) нужен после изменения параметров сборки; для движения достаточно [Update Track Offset](#update-track-offset).
- Расчёт Solver выполняется либо автоматически, либо вручную через [Update Track Physics Spline](#update-track-physics-spline).
- Если управляющие точки изменены вручную, вызовите [Reset Track Physics State](#reset-track-physics-state) либо [Rebuild Track Physics Spline](#rebuild-track-physics-spline) со `Snap`.
- [Source Spline]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}) Builder должен совпадать с [Target Spline]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}) Solver этого борта.

## Вспомогательная логика демонстрационных машин {#vehicle-helpers}

| Нода | Назначение |
|---|---|
| `Apply Tracked Vehicle Differential Drive (Internal)` | Внутренний узел демо распределяет тягу и торможение между бортами через Chaos Movement; вручную собирать его вызов для гусеницы не требуется. |
| `Get Tracked Vehicle Engine RPM` | Возвращает симметричную оценку RPM по обоим бортам либо общее сглаженное значение добавленного RPM-компонента. |
| `Set Tracked Vehicle Automatic Downshift Guard Enabled` | На компоненте **Tracked Vehicle Engine RPM** включает или отключает только защиту автоматического понижения передачи при повороте. На расчёт симметричного RPM и форму гусеницы не влияет. |

### Apply Tracked Vehicle Differential Drive (Internal) {#differential-drive}

Внутренний узел функции `BP_TrackVehicle_Master → UpdateDriving` распределяет тягу и торможение между двумя бортами.
Он получает компонент **Chaos Movement**, команды движения и поворота, а также границу двух групп катков в Wheel Setups.
При повороте внутренний борт притормаживается, внешний получает тягу.
Выходы **Block Left Side / Block Right Side** передают состояние остановленного борта в расчёт видимого вращения катков.

{% include unreal-shot.html id='chaos-steering-nodes' %}

Группы идут последовательно: у Panzer IV правый борт занимает индексы **0–9**, левый — **10–19**.
Узел назначает момент и торможение всем каткам соответствующей группы, включая крайние опоры.
Это логика движения корпуса в демо; источник прокрутки Builder остаётся [отдельным выбором катка]({{ '/docs/track-chaos-vehicle.ru.html#wheel-setups' | relative_url }}).

### Get Tracked Vehicle Engine RPM {#rpm-component}

Нода возвращает **обороты двигателя в минуту**, учитывая вращение обоих бортов.
В Chaos UE 5.4 целевые обороты под нагрузкой берутся от последнего катка, для которого включён **Affected by Engine**.
Если этим катком оказывается заторможенный борт, штатное значение может упасть, хотя другой борт продолжает тянуть машину.
Здесь вместо одного последнего ведущего катка используются скорости двух групп:
для каждого борта рассчитывается медиана абсолютных угловых скоростей, затем выбирается большее значение и учитывается передаточное отношение.

- **Vehicle Movement** — ссылка на `ChaosWheeledVehicleMovementComponent` нужной машины.
- **First Side Wheel Count** — количество элементов первой группы Wheel Setups, а не индекс выбранного катка. Подробнее — [разбиение бортов](#rpm-wheel-groups).
- **Return Value** — RPM для звука двигателя, интерфейса или эффектов.

На схеме ссылка `Vehicle Movement Component` приводится к типу Chaos Movement и передаётся в RPM-ноду.
Выход — значение оборотов; конкретный звук или виджет выбирает вызывающий Blueprint.

{% include unreal-shot.html id='chaos-rpm-nodes' %}

По владельцу переданного Chaos Movement нода ищет компонент **Tracked Vehicle Engine RPM**.
Если он добавлен, нода читает его общее сглаженное значение; без него выполняет расчёт непосредственно по каткам.
В текущем сохранённом `BP_TrackVehicle_Master` этого компонента нет.
Сам компонент хранит и обновляет RPM один раз за кадр, поэтому звук и интерфейс могут читать одно и то же сглаженное значение.

На снимке показан дополнительный RPM-компонент в дереве машины. Он должен принадлежать тому же Pawn, что и переданный Chaos Movement.

{% include unreal-shot.html id='chaos-rpm-component' %}

### Разбиение катков для RPM и защиты коробки {#rpm-wheel-groups}

У Builder **Chaos Wheel Index** выбирает один каток для радиуса прокрутки и, в режиме Chaos Wheel, для угла вращения.
У RPM-ноды такого входа нет: она обрабатывает две группы целиком.
**First Side Wheel Count** задаёт границу между ними, включая крайние опоры и нижние катки.
У Panzer IV эта граница — **10**: элементы **0–9** относятся к правому борту, **10–19** — к левому.
Значение **0** автоматически делит чётный массив пополам; для двадцати элементов это та же граница.
Для разных размеров групп указывается количество катков первой группы.

Параметр в RPM-компоненте задаёт разбиение для его покадрового расчёта.
Вход ноды нужен для расчёта без компонента и для выбора совместимого сглаженного результата.
При значении **0** на входе нода принимает разбиение найденного компонента;
явное положительное значение должно совпадать с его **First Side Wheel Count**, иначе используется непосредственный расчёт.

{% include unreal-shot.html id='chaos-rpm-defaults' %}

В отличие от штатного выбора последнего ведущего катка, текущий расчёт RPM плагина **не фильтрует группу по Affected by Engine**.
В медиану попадают все её физические катки. Поэтому порядок массива и состав групп имеют значение даже при выборе отдельного катка для Builder.
Для схемы с необычным набором свободных и приводных катков это ограничение нужно учитывать: нода не выбирает ведущую звёздочку по её имени.

**Protect Automatic Downshifts While Turning** — отдельная функция RPM-компонента.
Она удерживает автоматическую коробку Chaos от понижения передачи из-за намеренно заторможенного внутреннего борта.
Для этого компоненту нужна команда поворота, которую передаёт внутренний дифференциальный узел демо.
Если используется своя логика переключения передач, этот параметр выключается; сглаживание RPM остаётся доступным.
