---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Настройки Builder"
description: "Поля визуальных траков, коннекторов и движения гусеницы"
product: track
doc_section: settings
---

# Настройки Track Spline Builder

Builder не рассчитывает физическую форму. Он читает готовый сплайн, размещает
по нему траки и необязательные коннекторы и сдвигает их по контуру.

<figure class="doc-figure">
  <img src="{{ '/assets/images/track/links-motion.svg' | relative_url }}" alt="Постоянное число траков и движение по рассчитанному сплайну">
  <figcaption>Формой управляет Solver либо автор ручного сплайна; Builder отвечает за размещение и движение мешей.</figcaption>
</figure>

## Builder без Solver {#without-solver}

Для заранее заданной формы добавьте `Spline Component` как дочерний мешу
корпуса. В Details сплайна включите `Closed Loop` и расставьте точки вокруг
колёс в редакторе Blueprint. Выберите этот сплайн в `Source Spline` Builder.
`Build Links On BeginPlay` у нового Builder уже включён: он построит траки
по сохранённому контуру при запуске.

В такой конфигурации форма меняется только при редактировании точек сплайна.
Solver нужен, если контур должен пересчитываться по каткам и поверхности.
Источник прокрутки настраивается независимо — колесо Chaos или `Track Speed`.

## Обязательная настройка

| Параметр | Назначение |
| --- | --- |
| <a id="source-spline"></a> `Source Spline` | Ручной или рассчитанный Solver сплайн этой стороны. |
| `Track Output` | ISM/HISM-компонент, в который записываются основные траки. |
| <a id="track-link-mesh"></a> `Track Link Mesh` | Меш одного башмака или трака. |
| <a id="build-links-on-beginplay"></a> `Build Links On BeginPlay` | Включите при самостоятельной работе Builder. В связке с Solver выключите: запуском владеет Solver с `Solve Track On BeginPlay` и `Update Track Builder After Solve`. |
| `Auto Create Instanced Mesh` | Создаёт выходной ISM автоматически, если `Track Output` не выбран. |

`Source Spline`, `Track Output` и источник вращения выбираются одним обычным
селектором. Runtime override задаётся Blueprint-нодами и не хранится как ещё
одно конкурирующее поле в Details.

## Количество и шаг траков {#количество-и-шаг-звеньев}

Эти поля находятся внутри `Settings`. В таблице — исходные значения класса,
не настройки примера Т‑80 на снимке ниже.

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="use-fixed-link-count"></a> `Use Fixed Link Count` | Off | Сохраняет заданное число траков при изменении длины сплайна. Включите, если число траков непрерывной цепи должно оставаться постоянным. |
| <a id="link-count"></a> `Link Count` | 96 | Число основных траков в замкнутом контуре. |
| `Target Link Spacing` | 28 cm | Используется вместо фиксированного количества, когда `Use Fixed Link Count` выключен. |
| <a id="distribute-evenly-around-spline"></a> `Distribute Evenly Around Spline` | On | Равномерно распределяет накопленную ошибку шага по всему замкнутому контуру. |
| `Track Travel Offset` | 0 cm | Начальная фаза траков вдоль сплайна. |
| `Open Spline Start Padding` (Advanced) | 0 cm | Отступ только для начала открытого сплайна. Для замкнутой гусеницы не применяется. |
| `Open Spline End Padding` (Advanced) | 0 cm | Отступ только для конца открытого сплайна. Для замкнутой гусеницы не применяется. |
| `Max Instances` (Advanced) | 512 | Предохранитель от случайного создания чрезмерного числа экземпляров. UI допускает обычную тонкую настройку, а runtime дополнительно ограничивает только аварийно большие значения. |
| `Skip Links At Closed-Loop Seam` (Advanced) | Off | Не создаёт траки рядом со швом замкнутого контура. |
| `Closed-Loop Seam Padding` (Advanced) | 1 cm | Полуширина пропуска у шва, если предыдущий параметр включён. |

При фиксированном количестве и равномерном распределении деформация меняет
фактический шаг, а не заданное число траков. Ограничение `Max Instances`
и пропуск траков у шва могут уменьшать видимое количество.

{% include unreal-shot.html id='t80-track-mesh' %}

## Ориентация и трансформ {#orientation}

[Выбор Planar или Spline Rotation с объяснением]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }}).
Эти настройки меняют рамку меша, а не физику движения машины.

| Параметр | Назначение |
| --- | --- |
| `Local Offset` | Смещение каждого трака в его рассчитанной рамке, см. Не продольная фаза всей цепи. |
| `Rotation Offset` | Поворот меша после расчёта ориентации. |
| `Instance Scale` | Масштаб экземпляра меша; не меняет число траков. |
| `Inherit Spline Scale` (Advanced) | Передаёт масштаб сплайна экземплярам. Обычно выключен для жёстких траков. |
| <a id="orientation-mode"></a> `Orientation Mode` | `Planar Track` вычисляет ориентацию по плоскости контура; `Spline Rotation` использует полное вращение сплайна. Форму контура это поле не ограничивает. |
| `Mesh Forward Axis` | Локальная ось меша вдоль движения цепи. |
| `Mesh Normal Axis` | Локальная ось меша поперёк поверхности башмака. Должна отличаться от Forward Axis. |
| `Face Spline Center` | Выбирает сторону нормали относительно центра замкнутого контура. |
| `Flip Normal` | Единственный явный разворот нормали. |
| `Fallback Normal` (Advanced) | Запасное направление, если устойчивую нормаль получить не удалось. |
| `Planar Tangent Sample Distance` (Advanced) | Расстояние выборок касательной, см. Используется не менее половины фактического шага. |
| `Planar Normal Smoothing` (Advanced) | 0 — рассчитанная нормаль; рост к 1 усиливает согласованность с предыдущей рамкой вдоль цепи. Не сглаживает скорость. |

## Коннекторы

| Параметр | Назначение |
| --- | --- |
| <a id="build-connector-layer"></a> `Build Connector Layer` | Включает второй равномерно сопряжённый слой экземпляров. |
| `Connector Output` | ISM/HISM для экземпляров коннектора, отдельный от выходного компонента траков. |
| `Connector Mesh` | Необязательный меш второго слоя, обычно соединяющая соседние башмаки деталь. |
| <a id="connector-distance-offset"></a> `Connector Distance Offset` | Сдвиг коннектора вдоль сплайна, см. Подберите по pivot: половина шага подходит не для каждого меша. |
| `Connector Local Offset` | Поправка позиции в рассчитанной рамке коннектора, см. |
| `Connector Rotation Offset` | Дополнительный локальный поворот меша после расчёта рамки. |
| `Connector Scale` | Масштаб экземпляра коннектора; не меняет шаг и количество. |
| `Connector Mesh Forward Axis` (Advanced) | Ось меша коннектора вдоль движения; может отличаться от оси основного трака. |
| `Connector Mesh Normal Axis` (Advanced) | Ось меша коннектора поперёк его поверхности. |
| `Connector Flip Normal` (Advanced) | Разворачивает нормаль коннектора, не направление движения цепи. |
| `Skip Connector At Spline Seam` (Advanced) | Не создаёт коннекторы в области шва. |
| `Connector Seam Padding` (Advanced) | Полуширина этой пропускаемой области, см. |

Builder создаёт одинаковое количество основных и парных элементов. Коннектор
должен использовать тот же решённый шаг, а не отдельную динамическую сетку.
При отключении элементов у шва фактические видимые количества могут различаться.
[Реальные меши и пример смещения]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).

{% include unreal-shot.html id='t80-track-connectors' %}

## Движение

| Параметр | Назначение |
| --- | --- |
| `Animate From Track Speed` | Сдвигает фазу по явной линейной скорости `Track Speed`. |
| `Track Speed` | Линейная скорость в cm/s для ручного или Blueprint-управления. |
| <a id="drive-offset-from-wheel-rotation"></a> `Drive Offset From Wheel Rotation` | Получает пройденное расстояние из вращения колеса. Не включайте одновременно с ручной анимацией скорости. |
| `Rotation Source` | `Skeletal Bone` читает угол кости; `Chaos Wheel` читает угол колеса Chaos. |
| `Drive Source Component` | Единственный компонент-источник вращения. |
| `Drive Wheel Name` | Кость — источник угла в режиме Skeletal Bone. |
| `Drive Rotation Axis` | Локальная ось вращения, читаемая у этой кости. |
| <a id="chaos-wheel-index"></a> `Chaos Wheel Index` | Индекс колеса для `Chaos Wheel`. Runtime-радиус берётся из этого Chaos wheel независимо от источника угла. |
| `Use Skeletal Direction For Chaos` (Advanced) | Совместимость знака Chaos с направлением одноимённой кости. |
| `Reverse Track Direction` | Единственный обычный ручной разворот направления движения. |
| `Wrap Distance Offset` (Advanced) | Нормализует накопленную фазу внутри длины контура; не меняет скорость. |

Для проверки привода от колеса сравните путь траков с изменением угла в
радианах, умноженным на runtime-радиус Chaos. При ручной скорости сравнивайте
путь с `Track Speed × время`. Сверяйте с движением корпуса на прямой без пробуксовки.

{% include unreal-shot.html id='t80-track-drive' %}

## Автоматически создаваемые компоненты

| Advanced-параметр | Назначение |
| --- | --- |
| `Auto-Created Track ISM Name` | Имя автоматически создаваемого выходного компонента траков. |
| `Auto-Created Connector ISM Name` | Имя автоматически создаваемого выходного компонента коннекторов. |
| `Auto Create ISM In Blueprint Template` | Разрешает автоматическое создание выходных компонентов при редактировании Blueprint template. |

Если ISM/HISM назначены явно, оставьте эти поля без изменений.
Действия пересборки, очистки, скорости и фазы описаны в [справочнике Blueprint-нод]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Быстрый старт]({{ '/docs/track-physics-solver.ru.html' | relative_url }})
[Настройки Solver →]({{ '/docs/track-settings-reference.ru.html' | relative_url }})
</div>
