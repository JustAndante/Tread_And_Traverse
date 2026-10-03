---
layout: default
lang: ru
page_kind: reference
title: "Track — Контакт с поверхностью"
description: "Настройка трассировки и фильтрации поверхности гусеницы"
product: track
doc_section: ground-contact
---

<p class="doc-breadcrumb">Дополнительная настройка / Поверхность</p>

# Контакт с поверхностью

[Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}) проверяет поверхность под нижней ветвью и корректирует по ней контур.
Проверка коллизии называется **трассировкой**. Фильтр определяет, какие объекты она принимает,
а ширина контакта — какую область под гусеницей проверяет.

## Исходные данные {#prerequisites}

Сначала настройте [контур по каткам]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}) и подготовьте ровную поверхность с коллизией.
Выберите `TrackSolver_L` в **Components**. Настройки фильтра находятся в **Details → Collision**, а параметры трассировки — в **Details → Setup → Trace**.
Раздел описывает контакт, рассчитываемый Solver.


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/ground-contact.svg' | relative_url }}" alt="Центральные и боковые пробы нижней ветви ищут World Static">
  <figcaption>Область проверки поверхности под нижней ветвью.</figcaption>
</figure>

## Фильтрация поверхности

1. В **Collision** проверьте [Surface Query Mode]({{ '/docs/track-settings-reference.ru.html#surface-query-mode' | relative_url }}) = `World Static Only`.
   В **Setup → Trace** проверьте [Enable Ground Tracing]({{ '/docs/track-settings-reference.ru.html#enable-ground-tracing' | relative_url }}) = `On`. Оба значения заданы по умолчанию.
   Этот фильтр принимает статические поверхности.
2. Выберите компонент пола. В его **Details → Collision** проверьте, что коллизия разрешает запросы поверхности, а **Object Type** — `WorldStatic`.
   Список [Surface Object Types]({{ '/docs/track-settings-reference.ru.html#surface-object-types' | relative_url }}) не действует в этом режиме.
3. Проверьте движение по ровной поверхности и через невысокую неровность.
   Нижняя ветвь должна следовать за поверхностью без перехода на коллизию корпуса.

Для **подвижной платформы** выберите [Surface Query Mode]({{ '/docs/track-settings-reference.ru.html#surface-query-mode' | relative_url }}) = `Object Types`.
В [Surface Object Types]({{ '/docs/track-settings-reference.ru.html#surface-object-types' | relative_url }}) добавьте тип её коллизии.
После изменения фильтра проверьте, что он не принимает корпус машины.

<a id="ширина-и-смещение"></a>

## Ширина и смещение {#width-offset}

- [Track Contact Width]({{ '/docs/track-settings-reference.ru.html#track-contact-width' | relative_url }}) — расстояние между крайними поперечными пробами под гусеницей, в сантиметрах.
  Ориентируйтесь на ширину звена; **0** оставляет только центральную проверку.
  При положительной ширине используются как минимум три поперечные пробы: центр и два края,
  даже если **Auto Trace Fan Count = 1**. Это относится к режимам с трассировкой, не к Cheap Remote.
- [Ground Contact Offset]({{ '/docs/track-settings-reference.ru.html#ground-contact-offset' | relative_url }}) поднимает контур над найденной поверхностью с учётом
  толщины звена под линией контура. Подберите смещение так, чтобы меш звена не уходил в пол.

{% include unreal-shot.html id='reader-panzer-ground-context' directed=true %}

### Визуальная ширина и ширина контакта {#contact-width}

**Track Contact Width** не растягивает звенья. Ширина видимого звена зависит от исходного меша
и поперечного **Instance Scale** в Builder. Для `SM_Track` поперечная ось — **Y**.
Масштаб **Y = 1,2** увеличит ширину на 20%, сохранив длину по X и толщину по Z.
В Panzer IV масштаб оставлен **(1, 1, 1)**, а ширина контакта Solver задана **44 см**.

При **Ground Trace Shape = Sphere** каждая проба имеет собственный
[Ground Trace Radius]({{ '/docs/track-settings-reference.ru.html#ground-trace-radius' | relative_url }}).
Поэтому внешний охват шире расстояния между крайними пробами: при сохранённых
**44 см** и радиусе **4 см** он достигает **52 см**. При **Line** этого расширения нет.
У края ступени проверяйте обе настройки; **44 см** — значение примера, которое нужно согласовать со своей геометрией.

<figure class="doc-figure">
  <a href="{{ '/assets/images/track/contact-width.ru.svg' | relative_url }}" target="_blank" rel="noopener"><img src="{{ '/assets/images/track/contact-width.ru.svg' | relative_url }}" width="1000" height="360" alt="Вид сверху: Instance Scale меняет ширину звеньев, Track Contact Width задаёт полосу проверки под ними"></a>
  <figcaption>Две независимые настройки ширины. Фиолетовый пунктир — сплайн; зелёные точки — пробы центра и краёв.</figcaption>
</figure>

1. Измерьте поперечную ширину своего звена с учётом масштаба экземпляра.
2. В Solver задайте расстояние между крайними пробами в **Track Contact Width** — не половину. Начните с ширины звена и учтите дополнительный охват сферических проб.
3. На краю невысокой ступени проверьте, что контакт учитывает ширину гусеницы, но не захватывает соседнюю поверхность далеко за её краем.

Если звенья слишком узкие или широкие, исправляйте меш либо масштаб **Y** в Builder.
Если полоса проверки слишком узкая или широкая, меняйте **Track Contact Width** в Solver.
Соединители масштабируются отдельно через **Connector Scale**.
[Настройка визуальной ширины в своём Pawn]({{ '/docs/track-own-pawn-builder.ru.html#link-width' | relative_url }}).

{% include unreal-shot.html id='reader-panzer-builder-current' directed=true %}

### Толщина звена под сплайном {#shoe-thickness}

Solver рассчитывает **линию сплайна**, а Builder размещает вдоль неё объёмные звенья.
Если часть звена находится ниже этой линии, сплайн на уровне пола поместит эту часть внутрь пола.
**Ground Contact Offset** оставляет между поверхностью и сплайном место для неё.

<figure class="doc-figure">
  <a href="{{ '/assets/images/track/shoe-thickness.ru.svg' | relative_url }}" target="_blank" rel="noopener" aria-label="Открыть схему толщины звена в полном размере"><img src="{{ '/assets/images/track/shoe-thickness.ru.svg' | relative_url }}" width="1000" height="330" alt="Вид сбоку: сплайн выше поверхности на Ground Contact Offset, нижняя часть звена занимает этот промежуток"></a>
  <figcaption>Схема в разрезе. Нужна толщина ниже сплайна, а не полная высота меша.</figcaption>
</figure>

Выберите Solver нужного борта и в **Details → Setup → Trace** подберите **Ground Contact Offset**
на ровном полу: низ звена должен касаться поверхности без погружения и заметного зазора.
Учитывайте опорную точку меша, его масштаб и **Local Offset** в Builder — это не всегда половина толщины.
Не используйте это поле вместо исправления [радиусов катков]({{ '/docs/track-chaos-vehicle.ru.html#two-radii' | relative_url }}).

Если поверхность не находится, проверьте [Ground Trace Start Height]({{ '/docs/track-settings-reference.ru.html#ground-trace-start-height' | relative_url }})
и [Ground Trace Length]({{ '/docs/track-settings-reference.ru.html#ground-trace-length' | relative_url }}): они задают начало и длину поиска вниз.
[Maximum Ground Snap Distance]({{ '/docs/track-settings-reference.ru.html#maximum-ground-snap-distance' | relative_url }}) и
[Maximum Ground Search Drop]({{ '/docs/track-settings-reference.ru.html#maximum-ground-search-drop' | relative_url }}) ограничивают, какой найденный контакт можно принять.

## Проверка контакта

- Гусеница реагирует на пол, но не на корпус и оружие машины;
- На ровной поверхности нет переключения между соседними коллизиями;
- На мелкой неровности контур меняется плавно;
- После отрыва от поверхности прежняя точка контакта освобождается.

Полный список полей: [Surface Tracing]({{ '/docs/track-settings-reference.ru.html#surface-tracing' | relative_url }}).

## Диагностика {#troubleshooting}

| Симптом | Первая проверка |
| --- | --- |
| Контур цепляет корпус | Верните `World Static Only`; в режиме `Trace Channel` корпус может блокировать выбранный канал. |
| Контур не находит пол | Проверьте `WorldStatic`, [Enable Ground Tracing]({{ '/docs/track-settings-reference.ru.html#enable-ground-tracing' | relative_url }}), [Ground Trace Start Height]({{ '/docs/track-settings-reference.ru.html#ground-trace-start-height' | relative_url }}), [Ground Trace Length]({{ '/docs/track-settings-reference.ru.html#ground-trace-length' | relative_url }}) и ограничения допустимого контакта. |
| Контур скачет между поверхностями | На ровной площадке найдите конкурирующие коллизии, затем проверьте ширину контакта и выбранный фильтр. |

[Диагностика по остальным симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Форма по каткам]({{ '/docs/track-wheel-shape.ru.html' | relative_url }})
[Далее: звенья и движение →]({{ '/docs/track-links-motion.ru.html' | relative_url }})
</div>
