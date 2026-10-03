---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Настройки Builder"
description: "Поля визуальных звеньев, соединителей и движения гусеницы"
product: track
doc_section: settings
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Справочник</p>

# Настройки Track Spline Builder

Выберите `TrackBuilder_L` в **Components**: справочник описывает поля его **Details**.
Builder размещает [звенья и соединители]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}) на готовом сплайне
и прокручивает их вдоль него. Форму задаёт [Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) или сохранённый сплайн.
Пошаговое подключение — в разделе [«Свой Pawn»]({{ '/docs/track-own-pawn-builder.ru.html#links' | relative_url }}).

<figure class="doc-figure">
  <img src="{{ '/assets/images/track/links-motion.svg' | relative_url }}" alt="Постоянное число звеньев и движение по рассчитанному сплайну">
  <figcaption>Размещение звеньев и соединителей вдоль сплайна.</figcaption>
</figure>

## Builder без Solver {#without-solver}

Этот вариант подходит для заранее заданного контура без автоматического расчёта по каткам:

1. В **Components** добавьте `Spline Component` как дочерний компонент меша корпуса.
2. В Details сплайна включите **Closed Loop** и задайте его точки вокруг катков в редакторе Blueprint.
3. Выберите этот компонент в [Source Spline](#source-spline) Builder.
4. Запустите **Play**. [Initialize Without Solver](#initialize-without-solver) по умолчанию включён:
   Builder размещает звенья по сохранённому сплайну.

В такой конфигурации форма меняется при изменении точек сплайна в редакторе или Blueprint.
Solver нужен, если контур должен пересчитываться по каткам и поверхности.
Источник прокрутки настраивается независимо — вращение катка или [Track Speed](#track-speed).

## Основные параметры

| Параметр | Назначение |
| --- | --- |
| <a id="source-spline"></a> `Source Spline` | Ручной или рассчитанный Solver сплайн этой стороны. |
| <a id="track-output"></a> `Track Output` | Необязательная ссылка на существующий ISM/HISM для звеньев. Если ссылка не задана, [Auto Create Instanced Mesh](#auto-create-instanced-mesh) создаёт ISM автоматически. |
| <a id="track-link-mesh"></a> `Track Link Mesh` | Меш одного звена. |
| <a id="build-links-on-beginplay"></a><a id="initialize-without-solver"></a> `Initialize Without Solver` (Advanced) | По умолчанию включён: Builder без автоматически запускаемого Solver строит звенья по сохранённому сплайну. Если запуском и публикацией управляет связанный Solver, Builder автоматически ждёт его первый успешный расчёт независимо от этой настройки. Выключайте для собственного запуска Builder из Blueprint без Solver. |
| <a id="auto-create-instanced-mesh"></a> `Auto Create Instanced Mesh` | Включён по умолчанию. Создаёт отсутствующие выходные ISM для звеньев и соединителей. |

Ссылки на компоненты выбираются в Details. Для их замены во время игры
предусмотрены [Blueprint-ноды]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

## Количество и шаг звеньев {#количество-и-шаг-звеньев}

Выберите группу **Details → Settings**. В таблице — исходные значения класса,
не настройки варианта Panzer IV на снимке ниже.

| Параметр | По умолчанию | Назначение |
| --- | ---: | --- |
| <a id="use-fixed-link-count"></a> `Use Fixed Link Count` | Off | Сохраняет заданное число звеньев при изменении длины сплайна. Включите, если число звеньев непрерывной цепи должно оставаться постоянным. |
| <a id="link-count"></a> `Link Count` | 96 | Число основных звеньев в замкнутом контуре. |
| <a id="target-link-spacing"></a> `Target Link Spacing` | 28 cm | Используется вместо фиксированного количества, когда [Use Fixed Link Count](#use-fixed-link-count) выключен. |
| <a id="distribute-evenly-around-spline"></a> `Distribute Evenly Around Spline` | On | Распределяет звенья с равным шагом по всей длине замкнутого сплайна, включая стык последнего и первого звена. |
| <a id="track-travel-offset"></a> `Track Travel Offset` | 0 cm | Начальное смещение всей цепи вдоль сплайна, в сантиметрах. |
| <a id="open-spline-start-padding"></a> `Open Spline Start Padding` (Advanced) | 0 cm | Отступ только для начала открытого сплайна. Для замкнутой гусеницы не применяется. |
| <a id="open-spline-end-padding"></a> `Open Spline End Padding` (Advanced) | 0 cm | Отступ только для конца открытого сплайна. Для замкнутой гусеницы не применяется. |
| <a id="max-instances"></a> `Max Instances` (Advanced) | 512 | Верхний предел количества экземпляров. |
| <a id="skip-links-at-closed-loop-seam"></a> `Skip Links At Closed-Loop Seam` (Advanced) | Off | Не создаёт звенья рядом со швом замкнутого контура. |
| <a id="closed-loop-seam-padding"></a> `Closed-Loop Seam Padding` (Advanced) | 1 cm | Полуширина пропуска у стыка начала и конца сплайна при включённом [Skip Links At Closed-Loop Seam](#skip-links-at-closed-loop-seam). |

При фиксированном количестве и равномерном распределении деформация меняет
фактический шаг, а не заданное число звеньев. Ограничение [Max Instances](#max-instances)
и пропуск звеньев у шва могут уменьшать видимое количество.

{% include unreal-shot.html id='five-track-mesh' %}

## Ориентация и трансформ {#orientation}

[Режимы ориентации звеньев]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }})
определяют положение локальных осей меша относительно сплайна.

| Параметр | Назначение |
| --- | --- |
| <a id="local-offset"></a> `Local Offset` | Смещение каждого звена в рассчитанной локальной системе координат, см. Не продольная фаза всей цепи. |
| <a id="rotation-offset"></a> `Rotation Offset` | Поворот меша после расчёта ориентации. |
| <a id="instance-scale"></a> `Instance Scale` | Масштаб экземпляра меша; не меняет число звеньев. |
| <a id="inherit-spline-scale"></a> `Inherit Spline Scale` (Advanced) | Передаёт масштаб сплайна экземплярам. Обычно выключен для жёстких звеньев. |
| <a id="orientation-mode"></a> `Orientation Mode` | `Planar Track` вычисляет ориентацию по плоскости контура; `Spline Rotation` использует полное вращение сплайна. Форму контура это поле не ограничивает. |
| <a id="mesh-forward-axis"></a> `Mesh Forward Axis` | Локальная ось меша вдоль движения цепи. |
| <a id="mesh-normal-axis"></a> `Mesh Normal Axis` | Локальная ось меша поперёк поверхности звена. Должна отличаться от Forward Axis. |
| <a id="face-spline-center"></a> `Face Spline Center` | Выбирает сторону нормали относительно центра замкнутого контура. |
| <a id="flip-normal"></a> `Flip Normal` | Меняет сторону нормали звена, не направление прокрутки. |
| <a id="fallback-normal"></a> `Fallback Normal` (Advanced) | Запасное направление, если устойчивую нормаль получить не удалось. |
| <a id="planar-tangent-sample-distance"></a> `Planar Tangent Sample Distance` (Advanced) | Расстояние выборок касательной, см. Используется не менее половины фактического шага. |
| <a id="planar-normal-smoothing"></a> `Planar Normal Smoothing` (Advanced) | 0 — рассчитанная нормаль; рост к 1 усиливает согласованность с предыдущей ориентацией вдоль цепи. Не сглаживает скорость. |

## Соединители

| Параметр | Назначение |
| --- | --- |
| <a id="build-connector-layer"></a> `Build Connector Layer` | Создаёт отдельный слой соединителей с тем же шагом, что у основных звеньев. |
| <a id="connector-output"></a> `Connector Output` | ISM/HISM для экземпляров соединителя, отдельный от выходного компонента звеньев. |
| <a id="connector-mesh"></a> `Connector Mesh` | Необязательный меш второго слоя, обычно соединяющая соседние звенья деталь. |
| <a id="connector-distance-offset"></a> `Connector Distance Offset` | Сдвиг соединителя вдоль сплайна, см. Подберите по pivot: половина шага подходит не для каждого меша. |
| <a id="connector-local-offset"></a> `Connector Local Offset` | Поправка позиции в рассчитанной локальной системе координат соединителя, см. |
| <a id="connector-rotation-offset"></a> `Connector Rotation Offset` | Дополнительный локальный поворот меша после расчёта ориентации. |
| <a id="connector-scale"></a> `Connector Scale` | Масштаб экземпляра соединителя; не меняет шаг и количество. |
| <a id="connector-mesh-forward-axis"></a> `Connector Mesh Forward Axis` (Advanced) | Ось меша соединителя вдоль движения; может отличаться от оси основного звена. |
| <a id="connector-mesh-normal-axis"></a> `Connector Mesh Normal Axis` (Advanced) | Ось меша соединителя поперёк его поверхности. |
| <a id="connector-flip-normal"></a> `Connector Flip Normal` (Advanced) | Разворачивает нормаль соединителя, не направление движения цепи. |
| <a id="skip-connector-at-spline-seam"></a> `Skip Connector At Spline Seam` (Advanced) | Не создаёт соединители в области шва. |
| <a id="connector-seam-padding"></a> `Connector Seam Padding` (Advanced) | Полуширина этой пропускаемой области, см. |

Оба слоя используют одинаковое базовое количество и шаг. Их взаимное положение
задаётся смещением соединителя. При отключении элементов у шва видимые количества
могут различаться. [Меши и смещение в демо]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).

{% include unreal-shot.html id='five-track-connectors' %}

## Движение

Выберите один источник прокрутки: вращение катка либо [Track Speed из Blueprint]({{ '/docs/track-links-motion.ru.html#track-speed-input' | relative_url }}).
Параметры выбранного режима разобраны в [инструкции по движению звеньев]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

| Параметр | Назначение |
| --- | --- |
| <a id="animate-from-track-speed"></a> `Animate From Track Speed` | Прокручивает звенья с заданной линейной скоростью [Track Speed](#track-speed). |
| <a id="track-speed"></a> `Track Speed` | Линейная скорость прокрутки в см/с. Используется при включённом [Animate From Track Speed](#animate-from-track-speed). |
| <a id="drive-offset-from-wheel-rotation"></a> `Drive Offset From Wheel Rotation` | Получает пройденное расстояние из вращения катка. Имеет приоритет над Animate From Track Speed: скорости не складываются. Для ручной скорости выключите привод от катка. |
| <a id="rotation-source"></a> `Rotation Source` | `Skeletal Bone` читает угол кости; `Chaos Wheel` читает угол катка Chaos. |
| <a id="drive-source-component"></a> `Drive Source Component` | Компонент с костью, из которой читается вращение в режиме [Skeletal Bone](#rotation-source). |
| <a id="drive-wheel-name"></a> `Drive Wheel Name` | Кость — источник угла в режиме Skeletal Bone. |
| <a id="drive-rotation-axis"></a> `Drive Rotation Axis` | Локальная ось вращения, читаемая у этой кости. |
| <a id="chaos-wheel-index"></a> `Chaos Wheel Index` | Индекс элемента [Wheel Setups]({{ '/docs/track-chaos-vehicle.ru.html#wheel-setups' | relative_url }}), начиная с нуля. В режиме Chaos Wheel это источник угла и радиуса; в Skeletal Bone — источник радиуса. |
| <a id="use-skeletal-direction-for-chaos"></a> `Use Skeletal Direction For Chaos` (Advanced) | Совместимость знака Chaos с направлением одноимённой кости. |
| <a id="reverse-track-direction"></a> `Reverse Track Direction` | Меняет направление прокрутки, не ориентацию самих мешей. |
| <a id="wrap-distance-offset"></a> `Wrap Distance Offset` (Advanced) | Удерживает накопленное смещение в пределах длины сплайна при прокрутке замкнутой гусеницы. Скорость не меняется. |

Для проверки привода от катка сравните путь звеньев с изменением угла в
радианах, умноженным на текущий радиус Chaos. При ручной скорости сравнивайте
путь с `Track Speed × время`. Сверяйте с движением корпуса на прямой без пробуксовки.

{% include unreal-shot.html id='five-track-drive' %}

<a id="output-components"></a>

## Выходные компоненты

[Auto Create Instanced Mesh](#auto-create-instanced-mesh) включён по умолчанию: при построении Builder создаёт
отсутствующий ISM и прикрепляет его к компоненту [Source Spline](#source-spline).
Для двух бортов задайте разные [Auto-Created Track ISM Name](#auto-created-track-ism-name),
например `TrackLinks_ISM_L` и `TrackLinks_ISM_R`. При отдельном слое соединителей
так же разделите [Auto-Created Connector ISM Name](#auto-created-connector-ism-name).

| Advanced-параметр | Назначение |
| --- | --- |
| <a id="auto-created-track-ism-name"></a> `Auto-Created Track ISM Name` | Имя автоматически создаваемого выходного компонента звеньев. |
| <a id="auto-created-connector-ism-name"></a> `Auto-Created Connector ISM Name` | Имя автоматически создаваемого выходного компонента соединителей. |
| <a id="auto-create-ism-in-blueprint-template"></a> `Auto Create ISM In Blueprint Template` | Разрешает создание компонентов в дереве Blueprint при редактировании шаблона. По умолчанию выключен; автоматическое создание во время игры работает независимо. |

Явное назначение [Track Output](#track-output) и [Connector Output](#connector-output) предназначено для интеграции
с существующими ISM/HISM. В этом случае используются назначенные компоненты;
их родительская связь сохраняется. Автоматический путь создаёт обычный ISM,
поэтому для HISM нужен заранее добавленный компонент.
Действия пересборки, очистки, скорости и фазы описаны в [справочнике Blueprint-нод]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Обзор]({{ '/docs/track-physics-solver.ru.html' | relative_url }})
[Настройки Solver →]({{ '/docs/track-settings-reference.ru.html' | relative_url }})
</div>
