---
layout: default
title: "Blueprint-ноды гусеницы — Русский"
description: "Справочник Blueprint-нод Track Spline Builder и Track Physics Solver"
lang: ru
page_kind: reference
product: track
doc_section: nodes
---


# Blueprint-ноды гусеницы

Ноды для ручной настройки и управления компонентами `Track Spline Builder`
и `Track Physics Solver`. Раскрывайте схему у нужной ноды, чтобы увидеть пины.

## Что обычно нужно в графе

Универсальной обязательной цепочки
`Generate Controls From Wheel Rig → Rebuild Track → Set Track Speed` нет.
Автоматический запуск включается в Details. Builder без Solver использует
готовый сплайн; генерация из wheel rig относится только к маршруту с Solver.

Настройка находится в компонентах. Ручные ноды нужны для отдельных задач:

| Задача | Когда вызывать |
| --- | --- |
| `Generate Controls From Wheel Rig` | Пересоздать точки после изменения костей или радиусов, если вы управляете генерацией вручную. |
| `Rebuild Track` | Пересоздать звенья после изменения меша, количества или настроек сборки. Не каждый кадр. |
| `Set Track Speed` / `Set Distance Offset` | Задать движение вручную вместо чтения вращения колеса. |

Это разные действия, а не последовательность запуска. Для своей машины начните
с [настройки компонентов]({{ '/docs/track-physics-solver.ru.html#quick-start' | relative_url }}).

{% include unreal-shot.html id='t80-track-startup' %}

<a id="builder-nodes"></a>

## Track Spline Builder — Core

| Нода | Когда использовать | Результат |
|---|---|---|
| `Rebuild Track` | После изменения сплайна, меша, количества звеньев, коннекторов или ориентации. | Полностью пересоздаёт инстансы и возвращает их количество. |
| `Update Track Offset` | Когда топология уже собрана, а нужно только прокрутить существующие звенья. | Обновляет трансформы без полного rebuild. |
| `Set Distance Offset` | Для прямого управления положением звеньев вдоль замкнутого контура. | Записывает offset; при `Update Now` сразу обновляет инстансы. |
| `Set Track Speed` | Для автоматической прокрутки при включённом `Animate From Track Speed`. | Меняет скорость движения звеньев по сплайну. |

## Track Spline Builder — Diagnostics и Advanced

| Нода | Назначение |
|---|---|
| `Get Expected Link Count` | Считает ожидаемое количество основных звеньев по текущему сплайну и настройкам, не перестраивая гусеницу. |
| `Clear Auto Created Instances` | Удаляет только автоматически созданные solver/builder компоненты инстансов. Используйте перед ручной заменой автоматически созданного слоя. |

## Stateless-ноды Track Spline Builder

Эти функции находятся в Blueprint Function Library. Они нужны, когда вы не хотите добавлять `Track Spline Builder` как компонент и передаёте все зависимости явно.

| Нода | Назначение |
|---|---|
| `Rebuild Track From Spline` | Полностью строит ISM-слой из переданных spline, mesh и build settings. |
| `Update Track Offset From Spline` | Обновляет только положение уже существующих инстансов. Количество звеньев не меняет. |
| `Calculate Track Link Count` | Возвращает расчётное количество звеньев без создания инстансов. |

Для обычной машины предпочтительнее компонентный API: он хранит настройки, кэш ориентации и scratch-массивы между кадрами.

<a id="solver-nodes"></a>

## Track Physics Solver — Core

| Нода | Когда использовать | Результат |
|---|---|---|
| `Generate Controls From Wheel Rig` | После назначения скелетного меша, стороны, имён костей колёс и радиусов. | Пересобирает контрольные точки по настроенной ходовой и обновляет setup-статус. |
| `Update Track Physics Spline` | Только для собственного расписания solve, когда автоматический Tick отключён. | Продвигает физическую модель на `Delta Time`, записывает solved loop в target spline и возвращает число точек. |

Не вызывайте `Update Track Physics Spline` параллельно с включённым
`Solve Every Tick`: это даст два solve за кадр.

## Track Physics Solver — Setup

| Нода | Назначение |
|---|---|
| `Auto Assign Components` | Ищет подходящие spline, source mesh и track builder у владельца компонента. После выполнения проверьте найденные ссылки. |
| `Validate Setup` | Проверяет зависимости, колёса, контрольные точки и основные ограничения; возвращает количество обнаруженных проблем. |

## Track Physics Solver — Advanced

| Нода | Назначение |
|---|---|
| `Rebuild Track Physics Spline` | Выполняет немедленный полный solve. `Snap` сбрасывает переход и сразу принимает новое положение. |
| `Reset Track Physics State` | Очищает накопленные позиции, скорости, контактную память и инерцию перед следующим solve. |

## Track Physics Solver — Runtime Quality

| Нода | Назначение |
|---|---|
| `Refresh Runtime Quality Selection` | Немедленно повторяет локальный выбор после смены possession, камеры или настроек. |
| `Set External Runtime Quality` | Передаёт локальное нереплицируемое качество, используемое политикой `External`. |
| `Clear External Runtime Quality` | Очищает внешнее значение; `External` снова использует `Manual / Fallback Quality`. |
| `Get Effective Runtime Quality` | Возвращает качество, которое фактически используется на этой машине после применения политики. |

Сама политика полностью доступна в Details и Blueprint. Результат намеренно
локальный; не реплицируйте его, если проекту не требуется одинаковая стоимость
отрисовки на всех клиентах.

## Track Physics Solver — Diagnostics

| Нода | Назначение |
|---|---|
| `Get Solved Track Point Count` | Возвращает число точек последнего рассчитанного физического контура. Удобно для проверки успешного старта solver. |

## Типовые ошибки

- Не вызывайте `Rebuild Track` каждый кадр: для движения используйте offset-only update.
- Не смешивайте автоматический Tick и ручной `Update Track Physics Spline`.
- После изменения количества контрольных точек сбросьте физическое состояние либо выполните rebuild со `Snap`.
- Builder должен читать тот же target spline, в который пишет соответствующий solver.
