---
layout: default
lang: ru
page_kind: reference
title: "Track — Звенья и движение"
description: "Настройка количества, ориентации, направления и скорости звеньев"
product: track
doc_section: links-motion
---

<p class="doc-breadcrumb">Дополнительная настройка / Звенья и скорость</p>

# Звенья гусеницы и их движение {#звенья-и-движение}

[Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }}) размещает звенья на сплайне и рассчитывает их перемещение вдоль контура.
Количество звеньев, ориентация меша и источник скорости настраиваются независимо.

## Исходные данные {#prerequisites}

Подготовьте замкнутый сплайн и Static Mesh одного звена. Сплайн может быть
[рассчитан Solver]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) или [задан в редакторе]({{ '/docs/track-builder-settings.ru.html#without-solver' | relative_url }}).
Выберите `TrackBuilder_L` в **Components**. Ниже настраивается левый борт;
его сплайн — `TrackSpline_L`. [Контакт с поверхностью]({{ '/docs/track-ground-contact.ru.html' | relative_url }}) настраивается в Solver.

<figure class="doc-figure">
  <img src="{{ '/assets/images/track/links-motion.svg' | relative_url }}" alt="Фиксированное число звеньев и соединителей движется по замкнутому сплайну">
  <figcaption>Фиксированное количество звеньев на замкнутом сплайне.</figcaption>
</figure>

Для сохранения количества звеньев замкнутой цепи включите [Use Fixed Link Count]({{ '/docs/track-builder-settings.ru.html#use-fixed-link-count' | relative_url }}): при деформации
контура количество звеньев сохраняется, а расстояние между ними меняется.

## Звено и соединитель {#mesh-roles}

**Звено** — отдельный повторяющийся элемент гусеницы. **Соединитель** — отдельная
деталь между соседними звеньями, если так устроена ваша модель.
Builder отображает оба слоя как экземпляры мешей с отключённой коллизией.
У меша со встроенными соединителями [Build Connector Layer]({{ '/docs/track-builder-settings.ru.html#build-connector-layer' | relative_url }}) оставьте выключенным.

<div class="mesh-role-pair">
{% include unreal-shot.html id='five-link-mesh-preview' %}
{% include unreal-shot.html id='five-connector-mesh-preview' %}
</div>

В поставляемом примере: [Track Link Mesh]({{ '/docs/track-builder-settings.ru.html#track-link-mesh' | relative_url }}) = `SM_Track`, [Connector Mesh]({{ '/docs/track-builder-settings.ru.html#connector-mesh' | relative_url }}) = `SM_Connector`.
Для соединителя включён отдельный слой; `Connector Distance Offset ≈ 7,81 см`
сдвигает его относительно звена вдоль сплайна. Величина смещения зависит от
расположения опорных точек (pivot) исходных мешей.

## Размещение звеньев {#разместите-звенья}

<a id="link-count-spacing"></a>

### Количество или целевой шаг

При [Use Fixed Link Count]({{ '/docs/track-builder-settings.ru.html#use-fixed-link-count' | relative_url }}) количество задаёт
[Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}).
С включённым [Distribute Evenly Around Spline]({{ '/docs/track-builder-settings.ru.html#distribute-evenly-around-spline' | relative_url }})
звенья распределяются по всей длине контура: при его деформации количество сохраняется, а шаг меняется.
В Panzer IV используется эта схема, **101 звено** на борт.

Для размещения по целевому шагу выключите **Use Fixed Link Count** и задайте
[Target Link Spacing]({{ '/docs/track-builder-settings.ru.html#target-link-spacing' | relative_url }}).
Builder подбирает количество по длине контура и заданному шагу; при изменении длины количество может измениться.

### Назначение мешей

1. В Details компонента `TrackBuilder_L` выберите [Track Link Mesh]({{ '/docs/track-builder-settings.ru.html#track-link-mesh' | relative_url }}) и `TrackSpline_L` в [Source Spline]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}).
2. В **Details → Settings** включите [Use Fixed Link Count]({{ '/docs/track-builder-settings.ru.html#use-fixed-link-count' | relative_url }}), задайте [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})
   и оставьте [Distribute Evenly Around Spline]({{ '/docs/track-builder-settings.ru.html#distribute-evenly-around-spline' | relative_url }}) включённым.
3. Если звенья повёрнуты боком, проверьте [Mesh Forward Axis]({{ '/docs/track-builder-settings.ru.html#mesh-forward-axis' | relative_url }}),
   [Mesh Normal Axis]({{ '/docs/track-builder-settings.ru.html#mesh-normal-axis' | relative_url }}) и ориентацию исходного меша.
4. Если у звена отдельный соединитель, включите [Build Connector Layer]({{ '/docs/track-builder-settings.ru.html#build-connector-layer' | relative_url }})
   и назначьте [Connector Mesh]({{ '/docs/track-builder-settings.ru.html#connector-mesh' | relative_url }}). [Connector Distance Offset]({{ '/docs/track-builder-settings.ru.html#connector-distance-offset' | relative_url }}) смещает его
   вдоль гусеницы относительно основного звена.

{% include unreal-shot.html id='five-track-mesh' %}

{% include unreal-shot.html id='five-track-connectors' %}

## Ориентация звеньев {#orientation}

| Режим | Когда выбирать | Что происходит |
| --- | --- | --- |
| `Planar Track` | Обычная гусеница с контуром в плоскости борта. | Ориентация определяется направлением пути и плоскостью контура. Продольное скручивание сплайна не передаётся звеньям. |
| `Spline Rotation` | Пространственная лента с заданным скручиванием. | Ориентация, включая поворот вокруг продольной оси, берётся из сплайна. |

[Orientation Mode]({{ '/docs/track-builder-settings.ru.html#orientation-mode' | relative_url }}) определяет ориентацию мешей. Форма сплайна, включая
провисание и контакт с поверхностью, по-прежнему рассчитывается Solver.

- [Mesh Forward Axis]({{ '/docs/track-builder-settings.ru.html#mesh-forward-axis' | relative_url }}) — локальная ось меша вдоль продвижения звеньев.
- [Mesh Normal Axis]({{ '/docs/track-builder-settings.ru.html#mesh-normal-axis' | relative_url }}) — локальная нормаль к поверхности звена; она должна
  отличаться от Forward Axis.
- [Face Spline Center]({{ '/docs/track-builder-settings.ru.html#face-spline-center' | relative_url }}) задаёт ориентацию нормали к центру контура;
  [Flip Normal]({{ '/docs/track-builder-settings.ru.html#flip-normal' | relative_url }}) меняет её сторону.
- [Planar Tangent Sample Distance]({{ '/docs/track-builder-settings.ru.html#planar-tangent-sample-distance' | relative_url }}) задаёт расстояние выборок касательной в см.
  В расчёте используется не менее половины фактического шага.
- [Planar Normal Smoothing]({{ '/docs/track-builder-settings.ru.html#planar-normal-smoothing' | relative_url }}): ближе к 0 — ближе к рассчитанной нормали,
  ближе к 1 — сильнее сохраняется согласованность с предыдущей ориентацией вдоль цепи.

После выбора осей и режима положение меша уточняется через [Local Offset]({{ '/docs/track-builder-settings.ru.html#local-offset' | relative_url }})
и [Rotation Offset]({{ '/docs/track-builder-settings.ru.html#rotation-offset' | relative_url }}). [Параметры ориентации]({{ '/docs/track-builder-settings.ru.html#orientation' | relative_url }}).

## Прокрутка по контуру {#drive-source}

Каждый Builder получает движение своего борта и переводит его в линейное
смещение звеньев по сплайну.

### Индекс катка и радиус качения {#wheel-index}

[Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) — индекс записи в `Wheel Setups`, начиная с нуля.
Builder использует текущее значение радиуса качения этого катка.
В режиме `Chaos Wheel` он даёт и угол вращения; в `Skeletal Bone` угол читается
из [Drive Wheel Name]({{ '/docs/track-builder-settings.ru.html#drive-wheel-name' | relative_url }}) на компоненте [Drive Source Component]({{ '/docs/track-builder-settings.ru.html#drive-source-component' | relative_url }}).

Один Builder сдвигает все звенья своего борта на одинаковое расстояние, поэтому
ему достаточно одного источника вращения, соответствующего движению этого борта.

В текущем демо Panzer IV `TrackBuilder_L` использует [Rotation Source]({{ '/docs/track-builder-settings.ru.html#rotation-source' | relative_url }}) = `Skeletal Bone`:
источник — `VehicleMesh`, кость — `LM_Wheel_01`, ось вращения — `Y`.
Это согласует прокрутку с видимым вращением, которое Blueprint мастера усредняет и может останавливать отдельно от физического катка.
[Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) = `12` по-прежнему выбирает запись `Wheel Setups` для радиуса качения.
Для прямой анимации от физического катка можно выбрать `Chaos Wheel` с тем же индексом — такой вариант показан на скриншоте ниже.
Для собственной модели выбирайте каток того же борта и источник, совпадающий с видимым вращением.
[Как найти индекс в Wheel Setups]({{ '/docs/track-chaos-vehicle.ru.html#wheel-setups' | relative_url }}).

<a id="rotation-sources"></a>

### Источники прокрутки

| Источник | Что передаёт движение в Builder | Настройка |
| --- | --- | --- |
| Кость катка | Угол анимированной кости в выбранном Skeletal Mesh | [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}) = `On`, [Rotation Source]({{ '/docs/track-builder-settings.ru.html#rotation-source' | relative_url }}) = `Skeletal Bone` |
| Физический каток Chaos | Угол катка из `Wheel Setups` | [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}) = `On`, [Rotation Source]({{ '/docs/track-builder-settings.ru.html#rotation-source' | relative_url }}) = `Chaos Wheel` |
| Линейная скорость борта | Значение Track Speed, переданное из Blueprint в см/с | [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}) = `Off`, [Animate From Track Speed]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}) = `On`; обновляйте [Track Speed]({{ '/docs/track-builder-settings.ru.html#track-speed' | relative_url }}) |

Для обоих вариантов привода от вращения катка
[Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}) также задаёт источник радиуса качения.

Привод от катка имеет приоритет над [Animate From Track Speed]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}): скорости не складываются.
В Panzer IV оба флажка включены, но прокрутку задаёт каток. Чтобы перейти на ручную скорость, выключите **Drive Offset From Wheel Rotation**.
Для режима `Skeletal Bone` дополнительно задаются [Drive Source Component]({{ '/docs/track-builder-settings.ru.html#drive-source-component' | relative_url }}),
[Drive Wheel Name]({{ '/docs/track-builder-settings.ru.html#drive-wheel-name' | relative_url }}) и [Drive Rotation Axis]({{ '/docs/track-builder-settings.ru.html#drive-rotation-axis' | relative_url }}). Направление прокрутки меняется
через [Reverse Track Direction]({{ '/docs/track-builder-settings.ru.html#reverse-track-direction' | relative_url }}).

{% include unreal-shot.html id='five-track-drive' %}

Положение всех звеньев вдоль сплайна задаётся общим смещением — **фазой**.
Для прямого задания этого смещения предусмотрена нода [Set Distance Offset]({{ '/docs/track-blueprint-nodes.ru.html#set-distance-offset' | relative_url }}).
Не обновляйте смещение вручную одновременно с автоматической прокруткой от катка или Track Speed.

### Передача скорости из Blueprint {#track-speed-input}

Режим **Track Speed** нужен, когда скорость борта уже рассчитана вашей логикой и Builder не должен получать её из вращения катка.
Для него [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}) выключен,
а [Animate From Track Speed]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}) включён.
Нода [Set Track Speed]({{ '/docs/track-blueprint-nodes.ru.html#set-track-speed' | relative_url }}) принимает **линейную скорость в см/с**.
Отображение Details может быть в м/с: **1 m/s** на снимке соответствует **100 см/с** на входе ноды.

{% include unreal-shot.html id='chaos-track-speed' %}

В примере события `UpdateTrackSpeeds` левое значение записывается в `TrackBuilder_L`, правое — в `TrackBuilder_R`.
Именно ссылка в **Target** определяет, скорость какого борта меняется.
Builder использует последнее заданное значение между вызовами; ноду нужно вызывать при изменении скорости, а не для пересборки звеньев.

{% include unreal-shot.html id='chaos-speed-nodes' %}

Отрицательное значение меняет направление прокрутки. Газ `0–1` сюда не подходит:
это управляющий ввод двигателя, а не линейная скорость ленты.

Управление бортами и RPM-компонент демо разобраны в [справочнике вспомогательных нод]({{ '/docs/track-blueprint-nodes.ru.html#vehicle-helpers' | relative_url }}).

Для другого борта повторите настройки с его Builder, сплайном и источником прокрутки.

## Проверка движения

- Число звеньев не меняется при раскачке;
- Расстояние между ними визуально равномерно;
- Отдельные звенья не переворачиваются;
- Скорость и направление соответствуют движению машины;
- Прокрутка обоих бортов соответствует их скорости в повороте.

Runtime-действия: [Blueprint-ноды]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

## Диагностика {#troubleshooting}

| Симптом | Что проверить |
| --- | --- |
| Звенья стоят на месте | [Drive Offset From Wheel Rotation]({{ '/docs/track-builder-settings.ru.html#drive-offset-from-wheel-rotation' | relative_url }}), [Rotation Source]({{ '/docs/track-builder-settings.ru.html#rotation-source' | relative_url }}) и [Chaos Wheel Index]({{ '/docs/track-builder-settings.ru.html#chaos-wheel-index' | relative_url }}); при ручной скорости — [Animate From Track Speed]({{ '/docs/track-builder-settings.ru.html#animate-from-track-speed' | relative_url }}) и Track Speed. |
| Прокрутка идёт назад | [Reverse Track Direction]({{ '/docs/track-builder-settings.ru.html#reverse-track-direction' | relative_url }}); при чтении кости — её [Drive Rotation Axis]({{ '/docs/track-builder-settings.ru.html#drive-rotation-axis' | relative_url }}). |
| Звенья развёрнуты поперёк гусеницы | [Mesh Forward Axis]({{ '/docs/track-builder-settings.ru.html#mesh-forward-axis' | relative_url }}), [Mesh Normal Axis]({{ '/docs/track-builder-settings.ru.html#mesh-normal-axis' | relative_url }}) и [Orientation Mode]({{ '/docs/track-builder-settings.ru.html#orientation-mode' | relative_url }}). |

[Диагностика по симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Контакт с поверхностью]({{ '/docs/track-ground-contact.ru.html' | relative_url }})
[Далее: качество и сеть →]({{ '/docs/track-quality-network.ru.html' | relative_url }})
</div>
