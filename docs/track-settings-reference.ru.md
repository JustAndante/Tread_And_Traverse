---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Настройки Solver"
description: "Поля формы, контакта, физической симуляции и обновления Track Physics Solver"
product: track
doc_section: settings
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Справочник</p>

# Настройки Track Physics Solver

Выберите `TrackSolver_L` в **Components**. Ниже описаны поля его **Details**. Порядок подключения описан в
[интеграции со своим Pawn]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).
Действия, которые вызываются из Blueprint, описаны в
[справочнике Blueprint-нод]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

<a id="solver-settings"></a>

## Обозначения

Названия полей соответствуют панели Details в Unreal Engine. В таблицах
приведены исходные значения класса; настройки демонстрационных машин могут
отличаться. Пометка Advanced обозначает расширенные параметры.
Если не указано иное, расстояния заданы в сантиметрах Unreal.

## Output: целевой сплайн

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="target-spline"></a> `Target Spline` | None | Имя компонента сплайна, в который записывается рассчитанный замкнутый контур гусеницы. Укажите тот же сплайн, который использует соответствующий `Track Spline Builder`. |

<a id="geometry-source"></a>

## Setup: источник геометрии

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="closed-track-loop"></a> `Closed Track Loop` (Advanced) | On | Соединяет первую и последнюю рассчитанные точки. Для непрерывной гусеницы оставьте контур замкнутым. |
| <a id="source-mesh-component"></a> `Source Mesh Component` | None | Компонент, из которого считываются положения костей или сокетов катков. Обычно это Skeletal Mesh ходовой с обновляемой позой подвески. |
| <a id="auto-detect-wheel-counts"></a> `Auto Detect Wheel Counts` | On | Ищет последовательно пронумерованные кости и останавливается после окончания ряда опорных катков или верхних роликов. |
| <a id="wheel-auto-detection-limit"></a> `Wheel Auto-Detection Limit` (Advanced) | 32 | Максимальное число индексов, проверяемых для каждого префикса опорных катков и верхних роликов. Видно только при автоматическом определении количества. |

{% include unreal-shot.html id='reader-solver-bindings' %}

### Сгенерированные и сохранённые данные (только чтение) {#control-points}

**Управляющие точки Solver (`Control Points`)** — исходные опоры расчёта формы гусеницы.
Каждая описывает привязку к кости или сокету, смещение относительно него и правила
участия в расчёте. В обычной настройке Solver создаёт их автоматически по заданным каткам.

**Точки сплайна** задают итоговую линию, по которой [Builder]({{ '/docs/track-links-motion.ru.html' | relative_url }}) размещает звенья.
Solver рассчитывает её по управляющим точкам с учётом поверхности и выбранного режима,
затем записывает результат в [Target Spline](#target-spline).

Массив Control Points доступен только для чтения. Для изменения формы настройте кости,
радиусы и остальные поля Setup; правила пересоздания описаны в [автоматическом обновлении](#automatic-controls).

| Поле | Что означает |
| --- | --- |
| `Control Points` | Описания управляющих точек, по которым строится желаемый контур. В обычном процессе массивом управляет генератор по костям. |

<a id="road-wheels"></a>

## Setup: опорные катки

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="road-wheel-prefix"></a> `Road Wheel Prefix` | `LM_Wheel_` | Текст перед числовым индексом кости опорного катка. Задаётся явно для каждой стороны гусеницы. |
| <a id="road-wheel-suffix"></a> `Road Wheel Suffix` | Пусто | Текст после числового индекса кости. Для имён вида `LM_Wheel_01` поле остаётся пустым. |
| <a id="first-road-wheel-index"></a> `First Road Wheel Index` | 1 | Индекс первой кости опорного катка в последовательности. |
| <a id="road-wheel-count"></a> `Road Wheel Count` | 7 | Количество опорных катков при ручной настройке. Видно только при выключенном [Auto Detect Wheel Counts](#auto-detect-wheel-counts). |
| <a id="road-wheel-index-digits"></a> `Road Wheel Index Digits` (Advanced) | 2 | Минимальное количество цифр в индексе. Значение 2 создаёт имена с `01`, `02` и далее. |
| <a id="pin-edge-road-wheel-anchors-guided"></a> `Pin Edge Road Wheel Anchors (Guided)` (Advanced) | Off | Жёстко удерживает крайние точки привязки опорных катков на их радиусе только в режимах Fast Follow и Spring. Physical Chain по-прежнему может двигать обычные точки катков. |
| <a id="trace-free-wheel-anchors"></a> `Trace Free Wheel Anchors` (Advanced) | On | Разрешает свободным точкам привязки катков искать допустимую поверхность вместо безусловного следования интерполяции. |
| <a id="trace-ground-between-road-wheels"></a> `Trace Ground Between Road Wheels` | On | Выполняет трассировку поверхности для нижних промежуточных точек между центрами соседних опорных катков. Выключайте только для жёсткой или чисто интерполированной нижней ветви. |
| <a id="road-wheel-contact-radius"></a> `Road Wheel Contact Radius` | 39 cm | Радиус формы Solver и контакта с катком. Не задаёт скорость звеньев: Builder использует текущий радиус Chaos только при приводе от катка, а при ручном приводе — [Track Speed]({{ '/docs/track-builder-settings.ru.html#track-speed' | relative_url }}). |

{% include unreal-shot.html id='five-track-road-wheels' %}

<a id="top-rollers"></a>

## Setup: поддерживающие ролики

Все дочерние параметры этого раздела скрываются при выключенном
[Generate Top Rollers](#generate-top-rollers).

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="generate-top-rollers"></a> `Generate Top Rollers` | On | Включает настроенные поддерживающие ролики в создаваемую верхнюю ветвь. |
| <a id="top-roller-bone-prefix"></a> `Top Roller Bone Prefix` (Advanced) | `TopWheel` | Текст перед числовым индексом кости верхнего ролика. |
| <a id="top-roller-bone-suffix"></a> `Top Roller Bone Suffix` (Advanced) | `_L` | Текст после индекса. Задаётся явно, если стороны используют разные суффиксы. |
| <a id="first-top-roller-index"></a> `First Top Roller Index` | 1 | Индекс первой кости верхнего ролика. |
| <a id="top-roller-count"></a> `Top Roller Count` | 4 | Количество верхних роликов при ручной настройке. Видно только при выключенном автоматическом определении количества. |
| <a id="top-roller-index-digits"></a> `Top Roller Index Digits` (Advanced) | 2 | Минимальное количество цифр при составлении имён костей верхних роликов. |
| <a id="detail-points-to-next"></a> `Detail Points To Next` (Advanced) | 2 | Число дополнительных точек между текущим верхним роликом и следующей управляющей точкой. |
| <a id="sag-to-next"></a> `Sag To Next` (Advanced) | 8 cm | Добавочный провис участка после верхнего ролика. |
| <a id="top-roller-contact-radius"></a> `Top Roller Contact Radius` | 22 cm | Радиус, по которому гусеница огибает верхний ролик и соблюдает одностороннее ограничение его окружности. |
| <a id="allow-top-roller-detach"></a> `Allow Top Roller Detach` | Off | Разрешает верхним точкам отходить от точного положения кости, сохраняя ограничение радиусом. Верхняя ветвь получает возможность реагировать на удары и инерцию подвески. |
| <a id="top-run-physics"></a> `Top Run Physics` | On | Включает физическую симуляцию верхней возвратной ветви. Выключение оставляет упрощённую процедурную форму. |
| <a id="upper-run-physics-weight"></a> `Upper Run Physics Weight` (Advanced) | 0.45 | Сила физического движения и инерции для отсоединённых верхних точек. Видно только при одновременно включённых верхней физике и отсоединении. |
| <a id="upper-run-impulse-multiplier"></a> `Upper Run Impulse Multiplier` (Advanced) | 1.0 | Масштабирует импульсы корпуса и подвески только для физической верхней ветви. Не меняет гравитацию, ограничения или нижнюю ветвь. |
| <a id="detached-upper-travel-limit"></a> `Detached Upper Travel Limit` (Advanced) | 18 cm | Максимальное отклонение отсоединённых верхних точек от созданной формы. Значение 0 отключает это ограничение. |
| <a id="speed-tension"></a> `Speed Tension` | Off | Уменьшает провисание верхней ветви с ростом скорости машины, не меняя нижнюю контактную форму. Точная реакция задаётся его дочерними полями. |
| <a id="speed-tension-start"></a> `Speed Tension Start` (Advanced) | 250 cm/s | Скорость начала натяжения. |
| <a id="speed-tension-full"></a> `Speed Tension Full` (Advanced) | 950 cm/s | Скорость полного действия натяжения. |
| <a id="speed-tension-strength"></a> `Speed Tension Strength` (Advanced) | 0.85 | Доля убираемого верхнего провиса на полной скорости. |

{% include unreal-shot.html id='five-track-top-rollers' %}

<a id="end-wheels"></a>

## Setup: концевые катки {#setup-концевые-колёса}

Раздел `End Wheels` задаёт переднюю и заднюю дуги гусеницы. Поля привязаны к
положению катков в контуре; ведущий каток машины может находиться с любой стороны.

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="generate-end-wheels"></a> `Generate End Wheels` | On | Строит переднюю и заднюю дуги концевых катков, соединяющие верхнюю и нижнюю ветви. |
| <a id="front-end-wheel-bone"></a> `Front End Wheel Bone` | `LF_Wheel_00` | Кость, используемая как центр передней дуги обвода. |
| <a id="rear-drive-wheel-bone"></a> `Rear Drive Wheel Bone` | `LB_Wheel_08` | Кость в центре задней дуги обвода. Источник прокрутки настраивается отдельно в Builder. |
| <a id="front-end-wheel-wrap-radius"></a> `Front End Wheel Wrap Radius` | 55 cm | Радиус дуги центра звена вокруг переднего концевого катка. |
| <a id="rear-drive-wheel-wrap-radius"></a> `Rear Drive Wheel Wrap Radius` | 0 cm | Радиус обвода заднего крайнего катка. Значение 0 использует [Front End Wheel Wrap Radius](#front-end-wheel-wrap-radius). |
| <a id="wrap-points-per-end-wheel"></a> `Wrap Points Per End Wheel` | 3 | Количество основных управляющих точек на каждой концевой дуге. Большее значение точнее описывает окружность, но увеличивает объём расчёта. |
| <a id="edge-road-wheel-guard-points"></a> `Edge Road Wheel Guard Points` | 3 | Добавляет точки формы рядом с первым и последним опорным катком, чтобы spline-интерполяция не срезала крупный крайний каток. |
| <a id="end-wheel-wrap-arc"></a> `End Wheel Wrap Arc` (Advanced) | 130 degrees | Угловая длина части окружности, используемой для построения обвода каждого концевого катка. |
| <a id="end-wheel-wrap-angle-offset"></a> `End Wheel Wrap Angle Offset` (Advanced) | 0 degrees | Поворачивает обе дуги вокруг центров катков для настройки переходов к верхней и нижней ветвям. |
| <a id="end-wheel-physics-weight"></a> `End Wheel Physics Weight` (Advanced) | 0 | Доля физического движения, разрешённая основным точкам концевых дуг. |
| <a id="trace-lower-transitions"></a> `Trace Lower Transitions` (Advanced) | On | Разрешает нижним переходам между крайним опорным катком и концевой дугой искать поверхность. |
| <a id="transition-detail-points"></a> `Transition Detail Points` (Advanced) | 2 | Число точек трассировки на каждом нижнем переходе. |
| <a id="transition-sag-to-next"></a> `Transition Sag To Next` (Advanced) | 0 cm | Добавочное провисание нижнего перехода до следующей управляющей точки. |

{% include unreal-shot.html id='five-track-end-wheels' %}

## Setup: детализация формы

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="generate-detail-points-by-spacing"></a> `Generate Detail Points By Spacing` | On | Добавляет промежуточные точки на длинных участках, чтобы плотность зависела от заданного расстояния, а не только от количества основных точек катков. |
| <a id="target-detail-point-spacing"></a> `Target Detail Point Spacing` | 35 cm | Желаемый максимальный шаг промежуточных точек. Меньшее значение создаёт больше промежуточных точек и увеличивает нагрузку расчёта. |
| <a id="maximum-detail-points-per-segment"></a> `Maximum Detail Points Per Segment` (Advanced) | 6 | Защитный предел количества автоматически создаваемых точек между двумя соседними основными управляющими точками. |
| <a id="trace-generated-detail-points"></a> `Trace Generated Detail Points` | On | Разрешает промежуточным точкам искать поверхность, а не только интерполироваться между основными управляющими точками. Важно для ступеней и препятствий между катками. |
| <a id="unsupported-span-sag-ratio"></a> `Unsupported Span Sag Ratio` | 0.08 | Глубина провиса как доля длины неподдерживаемого участка. Также масштабирует слабину физической цепи и предел дополнительного провиса, поэтому крупные изменения влияют и на желаемую форму, и на физическую реакцию. |
| <a id="contact-solve-iterations"></a> `Contact Solve Iterations` (Advanced) | 4 | Число локальных проходов уточнения контакта неподдерживаемого участка. |
| <a id="runtime-point-merge-radius"></a> `Runtime Point Merge Radius` (Advanced) | 2 cm | Объединяет почти совпавшие рассчитанные точки после построения контура и защищает от микросегментов. |

### Базовая детализация

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="auto-subdivisions-to-next"></a> `Auto Subdivisions to Next` | 1 | Базовое число дополнительных точек на участке между опорными катками; автоматическая детализация по расстоянию может добавить больше. Это не число видимых звеньев. |
| <a id="auto-sag-to-next"></a> `Auto Sag to Next` | 0 cm | Начальный провис участка между катками при генерации формы; отдельная настройка от динамического провиса Physical Chain. |

<a id="surface-tracing"></a>

## Setup: трассировка поверхности

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="surface-query-mode"></a> `Surface Query Mode` | World Static Only | Общий фильтр коллизий для трассировок, проверок движения и предварительного поиска пересечений физической цепи. `World Static Only` принимает только объекты типа WorldStatic; отдельный канал проекта не требуется. |
| <a id="surface-object-types"></a> `Surface Object Types` | Пусто | Типы объектов, принимаемые в режиме `Object Types`. Подходит для подвижных платформ и пользовательских объектных каналов. При пустом списке поверхности не принимаются. |
| <a id="surface-trace-channel"></a> `Surface Trace Channel` | Visibility | Канал, используемый только в режиме `Trace Channel`. Этот режим совместимости или пользовательской настройки принимает любой компонент, блокирующий выбранный канал. |
| <a id="enable-ground-tracing"></a> `Enable Ground Tracing` | On | Разрешает созданным точкам с включённой трассировкой находить поверхности мира и формировать контакты нижней ветви. |
| <a id="snap-trace-points-to-ground"></a> `Snap Trace Points To Ground` | On | Помещает принятую точку прямо на результат контакта. При выключении используется [Ground Alignment Strength](#ground-alignment-strength) для более мягкого сближения. |
| <a id="ground-trace-length"></a> `Ground Trace Length` | 350 cm | Полная длина поиска вниз для автоматически созданных точек трассировки. |
| <a id="ground-trace-start-height"></a> `Ground Trace Start Height` | 120 cm | Высота начала трассировки над созданной точкой. |
| <a id="track-contact-width"></a> `Track Contact Width` | 0 cm | Расстояние между крайними поперечными пробами. Значение 0 оставляет пробы на центральной линии. При форме Sphere внешний охват дополнительно расширяется на Ground Trace Radius с каждой стороны; [подбор ширины]({{ '/docs/track-ground-contact.ru.html#contact-width' | relative_url }}). |
| <a id="ground-trace-shape"></a> `Ground Trace Shape` (Advanced) | Sphere | `Line` использует луч нулевого радиуса. `Sphere` выполняет проверку перемещением сферы заданного радиуса и лучше переносит мелкие щели и резкие детали меша. |
| <a id="ground-trace-radius"></a> `Ground Trace Radius` (Advanced) | 3 cm | Радиус сферы при выбранной форме `Sphere`. |
| <a id="ground-alignment-strength"></a> `Ground Alignment Strength` (Advanced) | 0.35 | Сила сближения с принятой поверхностью, когда прямое прилипание [Snap Trace Points To Ground](#snap-trace-points-to-ground) выключено. |
| <a id="maximum-ground-snap-distance"></a> `Maximum Ground Snap Distance` (Advanced) | 26 cm | Отклоняет контакт, если для его принятия точку нужно переместить дальше этого расстояния. Защищает от захвата далёкой или посторонней поверхности. |
| <a id="maximum-ground-search-drop"></a> `Maximum Ground Search Drop` (Advanced) | 90 cm | Отклоняет поверхность, найденную слишком низко относительно созданной точки, даже если она находится внутри полной длины трассировки. |

[Ground Trace Length](#ground-trace-length) определяет, где решатель может искать поверхность.
[Maximum Ground Snap Distance](#maximum-ground-snap-distance) и [Maximum Ground Search Drop](#maximum-ground-search-drop) определяют,
какой найденный результат разрешено принять. Эти параметры решают разные
задачи и не заменяют друг друга.

Фильтр поверхности влияет только на визуальный решатель гусеницы и не меняет
коллизии Chaos-машины. Если гусеница должна повторять подвижную платформу или
другую явно настроенную поверхность, выберите `Object Types` либо
`Trace Channel`; в остальных случаях оставьте исходный режим
`World Static Only`.

{% include unreal-shot.html id='five-track-ground' %}

### Толщина, ширина и допустимая поверхность {#trace-filtering}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="ground-contact-offset"></a> `Ground Contact Offset` | 0 cm | Поднимает опирающиеся на землю точки над результатом трассировки на толщину звена под осевой линией. Не смещает обводы катков и верхнюю ветвь. |
| <a id="auto-trace-fan-count"></a> `Auto Trace Fan Count` | 1 | Заданное количество поперечных проб. При положительном [Track Contact Width](#track-contact-width) используются как минимум три: центр и два края, даже при значении 1. Нулевая ширина оставляет проверку центра. Дополнительные пробы увеличивают число запросов; Cheap Remote не трассирует. |
| <a id="min-surface-up-dot"></a> `Min Surface Up Dot` | 0.35 | Минимальное совпадение нормали поверхности с направлением вверх машины: ближе к 1 — принимаются только более пологие поверхности. |
| <a id="fan-edge-lift-threshold"></a> `Fan Edge Lift Threshold` | 3 cm | Разница высот между поперечными пробами, после которой более высокий результат считается краем препятствия. |
| <a id="fan-edge-lift-bias"></a> `Fan Edge Lift Bias` | 1.0 | Насколько предпочитать высокий результат после превышения Fan Edge Lift Threshold вместо равномерного усреднения. |
| <a id="ignore-attached-actors"></a> `Ignore Attached Actors` | Вкл. | Исключает прикреплённые к владельцу Actor из запросов поверхности: навесная часть машины не становится землёй для своей гусеницы. |
| <a id="reject-initial-penetration"></a> `Reject Initial Penetration` | Вкл. | Отклоняет результат, если проба началась уже внутри коллизии. |
| <a id="recover-initial-penetration"></a> `Recover Initial Penetration` | Вкл. | При старте внутри коллизии пробует дополнительный запрос поверхности; не означает разрешение проникновения. |
| <a id="trace-complex"></a> `Trace Complex` | Выкл. | Использует треугольную коллизию вместо простой для запросов Solver. Может увеличить стоимость; не меняет коллизию Chaos. |

### Удержание и память контакта {#contact-memory}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="ground-contact-release-hysteresis"></a> `Ground Contact Release Hysteresis` | 6 cm | Дополнительный запас расстояния перед отпусканием уже принятого контакта, пока трассировка ещё видит поверхность. Уменьшает дрожание у границы Maximum Ground Snap Distance. |
| <a id="trace-hit-memory"></a> `Trace Hit Memory` | Вкл. | Временно использует последний допустимый контакт, если очередная трассировка не обнаружила поверхность. |
| <a id="trace-memory-time"></a> `Trace Memory Time` | 0.12 s | Предельный возраст попадания, которое ещё можно использовать из памяти. |
| <a id="trace-memory-max-distance"></a> `Trace Memory Max Distance` | 45 cm | Предельное перемещение точки, после которого сохранённое попадание перестаёт подходить. |

## Отладочная отрисовка в Solver

Поля [Draw Wheel Guide Circles]({{ '/docs/track-diagnostics-reference.ru.html#draw-wheel-guide-circles' | relative_url }}), [Draw Solved Track Loop]({{ '/docs/track-diagnostics-reference.ru.html#draw-solved-track-loop' | relative_url }}) и [Draw Interval]({{ '/docs/track-diagnostics-reference.ru.html#draw-interval' | relative_url }})
находятся в группе `Debug Drawing` Solver и доступны только в редакторе.
[Как пользоваться отрисовкой]({{ '/docs/track-diagnostics-reference.ru.html' | relative_url }}).

## Утилиты настройки

| Утилита | Где доступна | Назначение |
| --- | --- | --- |
| <a id="auto-assign-components"></a> `Auto Assign Components` | Details / Blueprint | Находит обычные компоненты spline, source mesh и Builder на том же actor, если выбор однозначен. |
| <a id="validate-setup"></a> `Validate Setup` | Details / Blueprint | Возвращает количество проблем настройки. Готовая конфигурация должна вернуть 0. |
| <a id="generate-controls-from-wheel-rig"></a> `Generate Controls From Wheel Rig` | Blueprint | Пересоздаёт управляющие точки после изменения состава катков, имён костей или радиусов. |

<a id="simulation-runtime"></a>

## Simulation: физическое поведение

Эти поля управляют движением и деформацией визуального контура. Они не задают массу,
тягу или сцепление физических катков Chaos. Количество видимых звеньев задаётся отдельно
в [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}).

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="solver-mode"></a> `Solver Mode` (Advanced) | Physical Chain | Алгоритм расчёта формы: физическая цепь, следование за целевым контуром или пружинная модель. |
| <a id="chain-gravity-scale"></a> `Chain Gravity Scale` | 1.0 | Множитель гравитации во время интеграции физической цепи. |
| <a id="generated-shape-pull"></a> `Generated Shape Pull` | 0.35 | Притягивает симулируемые точки к желаемой форме. Большее значение лучше контролирует форму; меньшее отдаёт приоритет контактам, ограничениям и инерции. |
| <a id="wheel-guide-pull"></a> `Wheel Guide Pull` (Advanced) | 0.10 | Минимальное притяжение к формам верхних и концевых катков. Отсоединённые верхние точки получают уменьшенную долю. |
| <a id="per-segment-slack-ratio"></a> `Per-Segment Slack Ratio` | 0 | Добавляет податливую слабину длины сегментов в покое каждому физическому сегменту. Итоговая слабина также масштабируется [Unsupported Span Sag Ratio](#unsupported-span-sag-ratio). |
| <a id="chain-velocity-damping"></a> `Chain Velocity Damping` (Advanced) | 0.15 | Гасит скорость физических точек на каждом шаге. Большие значения быстрее успокаивают движение; чрезмерные делают гусеницу жёсткой. |
| <a id="preserve-ground-contacts"></a> `Preserve Ground Contacts` (Advanced) | On | Сохраняет принятые контакты с поверхностью во время решения ограничения вместо немедленного отрыва цепи. |
| <a id="physical-contact-hold-strength"></a> `Physical Contact Hold Strength` (Advanced) | 1.0 | Сила сохранения уже принятого физического контакта с землёй. Не управляет выравниванием по трассировке. |
| <a id="maximum-extra-sag"></a> `Maximum Extra Sag` | 35 cm | Максимальное дополнительное движение вниз относительно процедурной формы неподдерживаемого участка. Значение 0 отключает предел. |
| <a id="keep-track-outside-wheels"></a> `Keep Track Outside Wheels` | On | Применяет односторонние радиусные ограничения опорных, верхних и концевых катков. Не даёт физическим точкам пройти сквозь каток, но не притягивает уже свободные точки обратно к окружности. |
| <a id="wheel-clearance"></a> `Wheel Clearance` (Advanced) | 0 cm | Единственный дополнительный радиальный зазор для всех ограничений катков. |
| <a id="wheel-surface-following"></a> `Wheel Surface Following` (Advanced) | 0 | Направляет близкие физические точки вдоль окружности после радиусного ограничения. |
| <a id="traced-point-physics-weight"></a> `Traced Point Physics Weight` (Advanced) | 0.2 | Участие в физике точек, созданных трассировками поверхности. Не меняет выравнивание по трассировке и силу удержания контакта. |

### Шаги и ограничения Physical Chain {#physical-constraints}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="constraint-iterations"></a> `Constraint Iterations` | 12 | Число проходов ограничений длины и изгиба на физический подшаг. Больше проходов точнее выдерживают форму, но увеличивают работу CPU. |
| <a id="max-substep-time"></a> `Max Substep Time` | 0.016 s | Максимальный размер одного физического подшага перед делением времени расчёта на части. |
| <a id="max-substeps"></a> `Max Substeps` | 4 | Лимит числа подшагов одного расчёта; ограничивает нагрузку при длинном кадре. |
| <a id="length-stiffness"></a> `Length Stiffness` | 0.85 | Сила ограничения длины соседних сегментов. Увеличение уменьшает растяжение цепи. |
| <a id="bend-stiffness"></a> `Bend Stiffness` | 0.18 | Сопротивление резкому сгибу между соседними сегментами. |
| <a id="max-slack-per-segment"></a> `Max Slack Per Segment` | 8 cm | Абсолютный предел дополнительной свободной длины одного сегмента. |
| <a id="ground-contact-slack-scale"></a> `Ground Contact Slack Scale` | 0.25 | Доля заданной слабины, сохраняемая для опирающегося на землю сегмента. |
| <a id="rest-length-adapt-speed"></a> `Rest Length Adapt Speed` | 12.0 | Темп адаптации свободных длин сегментов к текущему целевому контуру. |
| <a id="max-point-speed-cm-s"></a> `Max Point Speed (cm/s)` | 2200 | Защитный предел скорости физических точек; не ограничение скорости машины. |
| <a id="max-constraint-correction"></a> `Max Constraint Correction` | 35 cm | Предельная коррекция позиции точки одним ограничением за один проход. |
| <a id="ground-contact-friction"></a> `Ground Contact Friction` | 0.5 | Гасит касательную скорость точки в контакте. Не заменяет коэффициенты сцепления катков Chaos. |
| <a id="ground-normal-damping"></a> `Ground Normal Damping` | 0.85 | Гасит составляющую скорости в направлении внутрь опорной поверхности. |
| <a id="extra-sag-limit-strength"></a> `Extra Sag Limit Strength` | 0.65 | Сила возврата точек, вышедших за предел Maximum Extra Sag. |

### Направляющие катков и плоскость {#wheel-guides}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="wheel-surface-guide-band"></a> `Wheel Surface Guide Band` | 18 cm | Радиальная полоса около катка, где на близкие точки действует Wheel Surface Following. |
| <a id="guides-affect-nearby-points"></a> `Guides Affect Nearby Points` | Вкл. | Распространяет направляющие с самих катковых якорей на соседние физические точки. |
| <a id="wheel-limits-use-track-plane"></a> `Wheel Limits Use Track Plane` | Вкл. | Проверяет радиальные ограничения в плоскости гусеницы: боковой уход не должен создавать ложный зазор до катка. |
| <a id="track-plane-strength"></a> `Track Plane Strength` | 0.85 | Сила удержания физических точек в заданной плоскости гусеницы. Это не Orientation Mode Builder. |

### Режимы Fast Follow / Spring и свободные точки {#guided-modes}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="fast-follow-speed"></a> `Fast Follow Speed` | 80.0 | Темп приближения к сгенерированной форме в Fast Follow, не линейная скорость в cm/s. Больше — быстрее; 0 даёт немедленный переход. |
| <a id="downward-speed-multiplier"></a> `Downward Speed Multiplier` | 3.0 | Множитель Fast Follow при движении точки вниз к опоре. |
| <a id="spring-strength"></a> `Spring Strength` | 45.0 | Сила ускорения к целевой форме в режиме Spring. |
| <a id="spring-max-point-speed"></a> `Spring Max Point Speed` | 2500 cm/s | Предел скорости точки в Spring; не настройка Physical Chain. |
| <a id="pin-non-trace-points-guided"></a> `Pin Non-Trace Points (Guided)` | Вкл. | Ограничивает свободную симуляцию нетрассируемых точек на сгенерированных направляющих. Несмотря на подпись Guided, действует и в Physical Chain, а не только Fast Follow / Spring. |
| <a id="free-point-physics-weight"></a> `Free Point Physics Weight` | 0.35 | Запасной вес физического участия нетрассируемых точек с нулевым заданным весом при отключённой фиксации. Используется и в Physical Chain. |

### Движение владельца и инерция {#owner-inertia}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="carry-simulation-with-owner"></a> `Carry Simulation With Owner` | Вкл. | Переносит сохранённое состояние вместе с движением владельца перед следующим расчётом. Это перенос системы отсчёта, не добавление импульса. |
| <a id="owner-inertia-on-free-points"></a> `Owner Inertia On Free Points` | Вкл. | Передаёт линейное и угловое движение владельца свободным физическим точкам. |
| <a id="linear-inertia-scale"></a> `Linear Inertia Scale` | 0.12 | Доля линейного ускорения владельца, передаваемая свободным точкам. |
| <a id="angular-inertia-scale"></a> `Angular Inertia Scale` | 0.08 | Масштаб влияния углового движения владельца на свободные точки. |
| <a id="max-inertia-kick-speed"></a> `Max Inertia Kick Speed` | 220 cm/s | Ограничивает скорость, добавляемую одной точке инерцией за обновление. |

### Защита формы {#geometry-guard}

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="guard-bad-geometry"></a> `Guard Bad Geometry` | Вкл. | Отклоняет результат с недопустимо длинными или растянутыми сегментами. Не исправляет неправильные имена костей. |
| <a id="snap-recover-bad-geometry"></a> `Snap Recover Bad Geometry` | Вкл. | Для отклонённой формы пробует чистое восстановление без инерционного перехода; при неудаче сохраняет предыдущий валидный сплайн. |
| <a id="max-segment-length"></a> `Max Segment Length` | 180 cm | Абсолютный предел длины сегмента для Guard Bad Geometry. |
| <a id="max-segment-stretch-ratio"></a> `Max Segment Stretch Ratio` | 6.0 | Предельное отношение рассчитанной длины сегмента к опорной. |

## Output: рассчитанный сплайн и Track Builder

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="spline-point-type"></a> `Spline Point Type` (Advanced) | Curve | Тип интерполяции Unreal, записываемый в точки сплайна. `Curve` — обычный вариант для гусеницы. |
| <a id="skip-stable-builder-updates"></a> `Skip Stable Builder Updates` (Advanced) | On | Не пересобирает положение и ориентацию звеньев, если рассчитанный сплайн изменился недостаточно для видимого результата. |
| <a id="builder-update-movement-threshold"></a> `Builder Update Movement Threshold` (Advanced) | 0.15 cm | Максимальное движение точки, при котором стабильное обновление Builder ещё можно пропустить. |
| <a id="track-builder"></a> `Track Builder` | None | Builder своего борта, который автоматически получает рассчитанный контур. `None` — расчёт только сплайна, без управления Builder. Если выбранное имя не найдено, другой компонент не подставляется. |

<a id="update-track-builder-after-solve"></a><a id="update-linked-builder"></a>
Обновление звеньев после расчёта определяется ссылкой [Track Builder](#track-builder).
Укажите Builder нужного борта; при `None` Solver обновляет только сплайн.
В старых проектах автоматический выбор может сохраняться как `Auto (Legacy)`.

## Runtime

Качество выбирается отдельно на каждом клиенте и не реплицируется вместе с машиной.
[Пример настройки и проверка в двух окнах PIE]({{ '/docs/track-quality-network.ru.html' | relative_url }}).
Для управления из Blueprint выберите `External`, затем вызывайте
[Set External Runtime Quality]({{ '/docs/track-blueprint-nodes.ru.html#set-external-runtime-quality' | relative_url }}).
[Clear External Runtime Quality]({{ '/docs/track-blueprint-nodes.ru.html#clear-external-runtime-quality' | relative_url }}) возвращает
[Manual / Fallback Quality](#manual-fallback-quality).

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="solve-track-on-beginplay"></a><a id="automatic-initialization"></a> `Automatic Initialization` | On | После задержки подготавливает управляющие точки, рассчитывает контур и обновляет связанный Builder. Builder ждёт первого успешного расчёта; обычные обновления не опережают инициализацию. Если источник ещё не готов, Solver повторяет попытку. Выключайте для собственного запуска из Blueprint. |
| <a id="manual-fallback-quality"></a> `Manual / Fallback Quality` | Full Physical | Используется напрямую политикой `Manual` и как резервное значение, пока `External` не получил значение. `Full Physical` запускает полный расчёт с трассировками поверхности, `Cheap Remote` оставляет упрощённую процедурную форму, `Advanced Material Track` включает постоянную material-chain отрисовку. |
| <a id="quality-selection"></a> `Quality Selection` | Manual | `Manual` ничего не переопределяет. `Local Ownership` назначает локальное качество Pawn, которым управляет локальный игрок, и качество удалённых машин остальным. `Local Ownership + Distance` дополнительно делит удалённые Pawn на ближние и дальние по ближайшей локальной камере. `External` принимает явное локальное решение из Blueprint/C++. |
| <a id="locally-controlled-quality"></a> `Locally Controlled Quality` | Full Physical | Качество Pawn под управлением локального человеческого Player Controller. AI-контроллер не считается локальным игроком. |
| <a id="remote-near-quality"></a> `Remote / Near Quality` | Cheap Remote | Качество нелокальных Pawn в `Local Ownership` или ближних нелокальных Pawn в политике выбора по расстоянию. |
| <a id="remote-far-quality"></a> `Remote Far Quality` | Cheap Remote | Качество, которое политика выбора по расстоянию использует для дальних нелокальных Pawn, а также на клиенте или dedicated server без корректной локальной камеры. В `Local Ownership` все нелокальные Pawn используют [Remote / Near Quality](#remote-near-quality). |
| <a id="remote-near-distance"></a> `Remote Near Distance` | 5000 cm | Расстояние от камеры, разделяющее ближние и дальние удалённые Pawn. Каждый клиент вычисляет его независимо. |
| <a id="distance-hysteresis"></a> `Distance Hysteresis` | 500 cm | Не даёт качеству постоянно переключаться около границы расстояния. |
| <a id="selection-update-interval"></a> `Selection Update Interval` | 0.25 s | Интервал между повторными проверками владения и расстояния: меньше — чаще. После мгновенной смены управления Pawn или камеры вызовите [Refresh Runtime Quality Selection]({{ '/docs/track-blueprint-nodes.ru.html#refresh-runtime-quality-selection' | relative_url }}). |
| <a id="lower-shoe-tangent-scale"></a> `Lower Shoe Tangent Scale` | 0.55 | Длина касательной нижнего участка звеньев в режиме Cheap Remote. |
| <a id="lower-transition-tangent-scale"></a> `Lower Transition Tangent Scale` | 0.35 | Длина касательной в месте перехода нижней ветви к концевой дуге в Cheap Remote. |
| <a id="beginplay-rebuild-delay"></a><a id="initialization-delay"></a> `Initialization Delay` (Advanced) | 0.2 s | Минимальная задержка автоматической инициализации после BeginPlay. Если источник ещё не готов, повторные попытки продолжаются без предварительного построения звеньев связанным Builder. |
| <a id="solve-every-tick"></a> `Solve Every Tick` | On | Включает непрерывный расчёт во время игры с учётом [Solve Interval](#solve-interval). |
| <a id="solve-interval"></a> `Solve Interval` (Advanced) | 0.033 s | Минимальное время между расчётами. 0 означает расчёт каждый Tick; большие значения уменьшают нагрузку и частоту реакции. |
| <a id="max-solve-delta-time"></a> `Max Solve Delta Time` (Advanced) | 0.05 s | Максимальный временной шаг одного расчёта. Более длинные накопленные кадры ограничиваются, защищая физику от резкого скачка. |

<a id="generate-controls-on-beginplay"></a><a id="regenerate-saved-controls-on-start"></a>
### Обновление управляющих точек {#automatic-controls}

Здесь речь об [управляющих точках Solver](#control-points), а не о ручном редактировании сплайна.
Генерация выполняется автоматически: Solver создаёт недостающие управляющие точки.
Если изменить параметры катков, заменить исходный меш или изменить исходное расположение его костей,
Solver пересоздаёт привязки по новым данным. Обычный ход подвески обновляет положения,
но не требует пересоздания привязок.
При непрерывном расчёте изменения настроек проверяются раз в 0,25 с;
при запуске и явном пересчёте — сразу.

Неизменённые сохранённые управляющие точки полного режима используются повторно. Старые раскладки без
сведений об исходных параметрах принимаются как исходное состояние при загрузке,
чтобы обновление плагина не меняло их форму. Прежние Blueprint-вызовы поддерживаются
для совместимости. Для явного пересоздания остаётся
[Generate Controls From Wheel Rig]({{ '/docs/track-blueprint-nodes.ru.html#generate-controls-from-wheel-rig' | relative_url }}).
Если новые привязки невалидны, Solver сохраняет прежние управляющие точки и не записывает
новый контур в сплайн до исправления источника.
