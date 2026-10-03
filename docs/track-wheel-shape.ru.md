---
layout: default
lang: ru
page_kind: reference
title: "Track — Форма по каткам"
description: "Настройка костей, радиусов и формы гусеницы по ходовой"
product: track
doc_section: wheel-shape
---

<p class="doc-breadcrumb">Настройка гусеницы / Кости и контур</p>

# Форма по каткам {#форма-по-колёсам}

[Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}) рассчитывает контур гусеницы по положениям костей и заданным радиусам катков.
При анимации подвески положения обновляются, и контур следует за катками.

## Исходные данные {#prerequisites}

Для расчёта нужны компонент Skeletal Mesh ходовой, имена костей катков и радиусы,
по которым гусеница огибает эти катки. Выберите `TrackSolver_L` в **Components**;
ниже настраивается левый борт. Базовую форму проверяют при выключенном [Enable Ground Tracing]({{ '/docs/track-settings-reference.ru.html#enable-ground-tracing' | relative_url }});
[контакт с поверхностью]({{ '/docs/track-ground-contact.ru.html' | relative_url }}) настраивают после привязки катков.

{% include unreal-shot.html id='five-panzer-wheel-debug' %}

{% include track-bone-hierarchy.md %}

## Привязка костей и генерация контура

1. Выберите [Source Mesh Component]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) с костями ходовой.
2. В группе **Road Wheels** задайте [префикс, начальный индекс и суффикс нижних катков]({{ '/docs/track-settings-reference.ru.html#road-wheels' | relative_url }}) левого борта по именам из **Skeleton Tree**.
3. Укажите [верхние ролики]({{ '/docs/track-settings-reference.ru.html#top-rollers' | relative_url }}) и [крайние катки]({{ '/docs/track-settings-reference.ru.html#end-wheels' | relative_url }}).
4. Задайте радиусы каждой группы катков. При запуске **Play** Solver с настройками по умолчанию автоматически рассчитывает контур и записывает его в выбранный **Target Spline**.

{% include unreal-shot.html id='five-track-road-wheels' %}

## Автоопределение количества катков {#auto-wheel-counts}

[Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }})
считает нижние катки и верхние ролики по настроенным префиксу, суффиксу,
начальному индексу и числу цифр. Это поиск имён костей, а не распознавание геометрии меша.
После первой найденной кости Solver читает последовательные номера до первого пропуска;
область поиска ограничена [Wheel Auto-Detection Limit]({{ '/docs/track-settings-reference.ru.html#wheel-auto-detection-limit' | relative_url }}).
Если совпадений нет, используется заданное вручную количество.

Для ручного количества выключите Auto Detect Wheel Counts и задайте
[Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}) и
[Top Roller Count]({{ '/docs/track-settings-reference.ru.html#top-roller-count' | relative_url }}).
Радиусы и имена двух крайних катков в обоих случаях задаются отдельно.

## Радиусы обвода

- Радиус Solver задаёт окружность вокруг центра катка, которую огибает рассчитанный контур. Он не меняет размер катка Chaos.
- Радиусы крайних катков задаются отдельно в [Front End Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-wrap-radius' | relative_url }})
  и [Rear Drive Wheel Wrap Radius]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-wrap-radius' | relative_url }}); катков и роликов — в [Road Wheel Contact Radius]({{ '/docs/track-settings-reference.ru.html#road-wheel-contact-radius' | relative_url }})
  и [Top Roller Contact Radius]({{ '/docs/track-settings-reference.ru.html#top-roller-contact-radius' | relative_url }}).
- Расчёт скорости использует другой источник: текущий радиус катка Chaos
  при приводе от вращения или [Track Speed]({{ '/docs/track-builder-settings.ru.html#track-speed' | relative_url }}) при ручной подаче скорости.
  Подробности — в разделе [«Источники прокрутки»]({{ '/docs/track-links-motion.ru.html#rotation-sources' | relative_url }}).

{% include unreal-shot.html id='five-track-end-wheels' %}

{% include unreal-shot.html id='five-track-top-rollers' %}

### Замена ходовой во время игры {#runtime-wheel-change}

Если Blueprint заменяет Skeletal Mesh, имена костей или радиусы катков во время игры,
обновите соответствующие поля Solver. При включённом [Solve Every Tick]({{ '/docs/track-settings-reference.ru.html#solve-every-tick' | relative_url }})
Solver обнаруживает изменения и пересоздаёт [управляющие точки]({{ '/docs/track-settings-reference.ru.html#control-points' | relative_url }}) —
привязки, по которым рассчитывается контур. Обычный ход подвески не требует пересоздания этих привязок.

Для немедленного пересчёта вызовите [Rebuild Track Physics Spline]({{ '/docs/track-blueprint-nodes.ru.html#rebuild-track-physics-spline' | relative_url }})
со `Snap`. Для отдельного пересоздания привязок есть
[Generate Controls From Wheel Rig]({{ '/docs/track-blueprint-nodes.ru.html#generate-controls-from-wheel-rig' | relative_url }}).
Вызывать генерацию каждый кадр не требуется. [Правила автоматического обновления]({{ '/docs/track-settings-reference.ru.html#automatic-controls' | relative_url }}).

## Проверка контура

- Контур проходит по ожидаемой стороне каждого катка;
- Каждый борт связан со своими костями;
- Крайние переходы не имеют резких изломов;
- При ходе подвески контур следует за катками.

Для другого борта повторите настройку с его компонентом Solver и именами костей.

Полный список полей: [Geometry Source и Wheels]({{ '/docs/track-settings-reference.ru.html#geometry-source' | relative_url }}).

## Диагностика {#troubleshooting}

| Симптом | Проверка |
| --- | --- |
| После замены ходовой контур остался прежним | Сверьте Source Mesh Component и имена костей. Невалидная новая привязка не заменяет сохранённые точки. После исправления запустите расчёт; для явного пересоздания используйте Generate Controls From Wheel Rig. [Правила автоматического обновления]({{ '/docs/track-settings-reference.ru.html#automatic-controls' | relative_url }}). |
| После нескольких катков ряд обрывается | При [Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }}) проверьте непрерывные индексы, [First Road Wheel Index]({{ '/docs/track-settings-reference.ru.html#first-road-wheel-index' | relative_url }}) и [Road Wheel Index Digits]({{ '/docs/track-settings-reference.ru.html#road-wheel-index-digits' | relative_url }}); в ручном режиме — [Road Wheel Count]({{ '/docs/track-settings-reference.ru.html#road-wheel-count' | relative_url }}). |
| Контур огибает не те катки | Сверьте имена с Skeleton Tree и [Source Mesh Component]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) до изменения радиусов. |
| Левая и правая стороны не совпадают | Сравните префиксы, суффиксы и имена крайних катков в двух Solver. |

[Другие симптомы]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Руководство]({{ '/docs/track-physics-solver.ru.html' | relative_url }})
[Далее: контакт с поверхностью →]({{ '/docs/track-ground-contact.ru.html' | relative_url }})
</div>

