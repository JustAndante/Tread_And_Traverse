---
layout: default
lang: ru
page_kind: reference
title: "Track — Форма по колёсам"
description: "Настройка костей, радиусов и формы гусеницы по ходовой"
product: track
doc_section: wheel-shape
---

<p class="doc-breadcrumb">Сборка гусеницы · Шаг 1 из 3</p>

# Форма по колёсам

<div class="task-outcome" markdown="1">
**Результат:** Замкнутый контур огибает правильные колёса; подвеска меняет форму без смены числа точек.
</div>

## Что потребуется {#prerequisites}

Здесь описана настройка Solver по костям катков: компонент считывает их положения
и строит сплайн вокруг колёс. Для вручную заданного сплайна без Solver эти привязки не нужны.
[Быстрый старт]({{ '/docs/track-physics-solver.ru.html' | relative_url }}).


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/wheel-shape.svg' | relative_url }}" alt="Переднее и заднее крайние колёса, опорные катки и верхние ролики">
  <figcaption>Сначала сопоставьте роли колёс с костями рига, затем настраивайте радиусы обвода.</figcaption>
</figure>

Здесь задаётся исходный контур гусеницы. Сначала добейтесь правильной формы без
контакта с землёй и только затем настраивайте поверхность.

{% include track-bone-hierarchy.md %}

## Подготовьте кости

1. Используйте последовательные имена опорных катков.
2. Задайте отдельные префиксы для левой и правой стороны.
3. Укажите крайние колёса и поддерживающие ролики отдельно.
4. `Generate Controls On BeginPlay` включён по умолчанию: исходные точки
   создаются автоматически при запуске. Ручная регенерация после изменения
   структуры описана в [справочнике нод]({{ '/docs/track-blueprint-nodes.ru.html' | relative_url }}).

{% include unreal-shot.html id='t80-track-road-wheels' %}

## Проверьте радиусы

- Радиус в Solver описывает геометрию контакта колеса со сплайном.
- При приводе от колеса путь траков вычисляется по углу и runtime-радиусу
  колеса Chaos, не по радиусу Solver. При ручном приводе используется заданная
  скорость `Track Speed` в см/с; радиус Chaos для неё не нужен.
- Добавляйте поддерживающий ролик только там, где верхняя ветвь действительно
  должна иметь опору.

{% include unreal-shot.html id='t80-track-end-wheels' %}

{% include unreal-shot.html id='t80-track-top-rollers' %}

## Результат

- контур проходит по ожидаемой стороне каждого колеса;
- левая и правая стороны симметричны;
- крайние переходы не имеют резких изломов;
- изменение подвески двигает контур без смены количества точек.

Полный список полей: [Geometry Source и Wheels]({{ '/docs/track-settings-reference.ru.html#geometry-source' | relative_url }}).

## Если не работает {#troubleshooting}

Проверьте имена и порядок костей до изменения радиусов и контакта с землёй.
[Диагностика по симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Руководство]({{ '/docs/track-physics-solver.ru.html' | relative_url }})
[Далее: контакт с поверхностью →]({{ '/docs/track-ground-contact.ru.html' | relative_url }})
</div>

