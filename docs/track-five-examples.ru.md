---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — пять примеров"
description: "Различия пяти демонстрационных ходовых: катки, Solver, Builder и катки Chaos"
product: track
doc_section: guide
---

<p class="doc-breadcrumb">Документация / Track Spline Builder / Примеры</p>

# Пять примеров

Демонстрация содержит пять компоновок ходовой. Все варианты используют один корпус,
одинаковые [звенья и соединители]({{ '/docs/track-terms.ru.html#links-connectors' | relative_url }}).
Каждый вариант использует свой Skeletal Mesh, Animation Blueprint,
Physics Asset и настройки компонентов. Chaos Vehicles обеспечивает движение машины;
[Solver]({{ '/docs/track-terms.ru.html#solver' | relative_url }}) строит контур гусеницы, [Builder]({{ '/docs/track-terms.ru.html#builder' | relative_url }})
размещает и перемещает звенья.

Подготовка физического движения — в [официальном руководстве Chaos Vehicles](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4).

Ниже — параметры пяти ходовых для сравнения. Все количества при описании машин указаны из расчёта **на один борт**.
Подключение компонентов и подробная настройка на примере Panzer IV — в разделе
[«Свой Pawn»]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).

## Общая схема {#shared}

- Все пять Pawn наследуются от [`BP_TrackVehicle_Master`]({{ '/docs/track-physics-solver.ru.html#other-assets' | relative_url }}) в
  `TreadAndTraverseDemo/VehicleCore/Blueprint/Pawn`.
- Мастер содержит ввод, камеру, движение и по одному комплекту [Solver → Spline → Builder]({{ '/docs/track-manual-integration.ru.html#components' | relative_url }}) на борт.
- Дочерние Blueprint находятся в `TreadAndTraverseDemo/<папка варианта>/Blueprint/Pawn`;
  каждый задаёт свои Skeletal Mesh, Animation Blueprint, Physics Asset, Wheel Setups и настройки Chaos, Solver и Builder.

Порядок назначения этих ассетов и компонентов — в [подготовке своего Pawn]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).

{% include unreal-shot.html id='five-browser-master' %}

### Full Physical и Cheap Remote {#runtime-quality}

Во всех пяти вариантах уже выбрана политика **Local Ownership** для обоих Solver:
машина, которой управляет локальный игрок, использует **Full Physical**, остальные — **Cheap Remote**.
Таким образом, у себя вы видите полный расчёт гусеницы, а у «соседа» — упрощённый.
Выбор здесь зависит от управления Pawn, не от расстояния; физика движения Chaos не меняется.
[Режимы качества и настройка политики]({{ '/docs/track-quality-network.ru.html#quality-selection' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-quality-context' %}

## Panzer IV {#panzer-iv}

Blueprint: `02_PanzerIV_Demo/Blueprint/Pawn/BP_PanzerIV`.

Восемь нижних катков и четыре верхних ролика на борт.

<div class="track-example-parameters" markdown="1">

1. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — **8**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — **33 см**.

2. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) — **включён**.
   - [Top Roller Count]({{ '/docs/track-settings-reference.ru.html#top-roller-count' | relative_url }}) — **4**.
   - [Top Roller Contact Radius]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}) — **18 см**.

3. **[Крайние катки — End Wheels]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — **51 см**.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — **45 см**.

4. **[Звенья — Builder]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})**

   - [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — **101**.

</div>

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-layout-panzer-iv' %}
{% include unreal-shot.html id='reader-debug-panzer' %}
</div>

## T-34 {#t34}

Blueprint: `01_T34_Demo/Blueprint/Pawn/BP_T34`.

Пять крупных нижних катков. Верхняя ветвь свободна.

<div class="track-example-parameters" markdown="1">

1. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — **5**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — **56 см**.

2. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) — **выключен**.

3. **[Крайние катки — End Wheels]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — **47 см**.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — **51 см**.

4. **[Звенья — Builder]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})**

   - [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — **107**.

</div>

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-layout-t34' %}
{% include unreal-shot.html id='reader-debug-t34' %}
</div>

## Panther {#panther}

Blueprint: `03_Panther_Demo/Blueprint/Pawn/BP_Panther`.

Девять позиций нижних катков с перекрывающимися дисками. Верхняя ветвь свободна.

<div class="track-example-parameters" markdown="1">

1. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — **9**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — **44 см**.

2. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) — **выключен**.

3. **[Крайние катки — End Wheels]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — **56 см**.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — **49 см**.

4. **[Звенья — Builder]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})**

   - [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — **107**.

</div>

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-layout-panther' %}
{% include unreal-shot.html id='reader-debug-panther' %}
</div>

## Churchill {#churchill}

Blueprint: `04_Churchill_Demo/Blueprint/Pawn/BP_Churchill`.

Одиннадцать нижних катков и шесть верхних роликов на борт.

<div class="track-example-parameters" markdown="1">

1. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — **11**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — **26 см**.

2. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) — **включён**.
   - [Top Roller Count]({{ '/docs/track-settings-reference.ru.html#top-roller-count' | relative_url }}) — **6**.
   - [Top Roller Contact Radius]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}) — **15 см**.

3. **[Крайние катки — End Wheels]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — **48 см**.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — **52 см**.

4. **[Звенья — Builder]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})**

   - [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — **110**.

</div>

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-layout-churchill' %}
{% include unreal-shot.html id='reader-debug-churchill' %}
</div>

## Sherman {#sherman}

Blueprint: `05_Sherman_Demo/Blueprint/Pawn/BP_Sherman`.

Шесть нижних катков тремя парами и три верхних ролика. Пары заданы положением костей.

<div class="track-example-parameters" markdown="1">

1. **[Нижние катки — Road Wheels]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }})**

   - [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) — **6**.
   - [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }}) — **39 см**.

2. **[Верхние ролики — Top Rollers]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }})**

   - [Generate Top Rollers]({{ '/docs/track-settings-reference.ru.html#generate-top-rollers' | relative_url }}) — **включён**.
   - [Top Roller Count]({{ '/docs/track-settings-reference.ru.html#top-roller-count' | relative_url }}) — **3**.
   - [Top Roller Contact Radius]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}) — **19 см**.

3. **[Крайние катки — End Wheels]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }})**

   - [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }}) — **53 см**.
   - [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}) — **44 см**.

4. **[Звенья — Builder]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }})**

   - [Link Count]({{ '/docs/track-builder-settings.ru.html#link-count' | relative_url }}) — **99**.

</div>

<div class="track-vehicle-gallery">
{% include unreal-shot.html id='five-layout-sherman' %}
{% include unreal-shot.html id='reader-debug-sherman' %}
</div>

<a id="demo-setup"></a>

## Адаптация примера {#reuse}

При сохранении схемы ходовой можно изменить геометрию [Skeletal Mesh]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }})
готового примера, сохранив имена, положение костей и привязку вершин к ним.
При изменении размеров или состава катков обновите соответствующие [параметры Solver]({{ '/docs/track-settings-reference.ru.html#geometry-source' | relative_url }}).
После изменения параметров катков или исходного меша Solver автоматически обновляет
форму при следующем расчёте.
Подробности автоматического обновления — в [справочнике Solver]({{ '/docs/track-settings-reference.ru.html#automatic-controls' | relative_url }}).

<a id="setup"></a><a id="solver"></a><a id="builder"></a>

Связи компонентов, кости и параметры Panzer IV разобраны в разделе [«Свой Pawn»]({{ '/docs/track-manual-integration.ru.html' | relative_url }}).

[Запуск пяти примеров в Play]({{ '/docs/track-demo-play.ru.html' | relative_url }}).
