---
layout: default
lang: ru
page_kind: reference
title: "Track Spline Builder — Руководство"
description: "От движения машины в Chaos до формы и прокрутки визуальной гусеницы"
product: track
doc_section: guide
---

# Track Spline Builder

Builder размещает звенья и необязательные коннекторы по сплайну. Solver может
строить и деформировать этот сплайн по колёсам и поверхности. **Ни один из них
не приводит корпус в движение:** тяга, тормоза и подвеска принадлежат системе
движения, в маршруте ниже — Chaos Vehicles.

{% include track-dependencies.html %}

Инструкция рассчитана на вашу машину. **Т‑80 — явно обозначенный пример
настроек на скриншотах**, а не обязательный родительский Blueprint или набор значений.
Сначала соберите один борт, затем повторите для второго с его ссылками и направлением.

<a id="быстрый-старт"></a>

## Быстрый старт {#quick-start}

### 1. Сначала настройте движение в Chaos {#vehicle-motion}

Подготовьте `WheeledVehiclePawn`, Skeletal Mesh, Physics Asset, классы колёс,
`Wheel Setups`, двигатель/трансмиссию и ввод. Иначе звенья могут прокручиваться,
а корпус останется неподвижным.

Пройдите [настройку Chaos]({{ '/docs/track-chaos-vehicle.ru.html' | relative_url }})
и проверьте разгон, торможение и подвеску **до** добавления визуальной гусеницы.
Другую уже работающую систему движения заменять не требуется: Builder может
получать линейную скорость из Blueprint.

<a id="1-подготовьте-actor-машины"></a>

### 2. Добавьте сплайн и Builder {#prepare-components}

На один борт нужны `Spline Component` и `Track Spline Builder`.
Solver добавляется только для автоматической формы по колёсам.
Сплайн должен перемещаться вместе с корпусом; у бортов разные сплайны и Builder.

{% include unreal-shot.html id='t80-track-components' %}

<a id="3-постройте-контур-по-колёсам"></a>

### 3. Выберите способ получения формы {#shape-route}

| Маршрут | Настройка | Кто изменяет сплайн |
| --- | --- | --- |
| Ручной контур без wheel rig | Замкните и отредактируйте сплайн в Blueprint; Solver не добавляйте. | Вы или ваша логика. Автоматического обвода колёс/земли нет. |
| Автоматический контур | Добавьте Solver, задайте `Target Spline`, источник и имена центров колёс. | Solver; Builder читает результат. |

**Wheel rig здесь — набор доступных центров колёс**, а не требование поставить
Control Rig или отдельный Wheel Rig-плагин. Для автоматического маршрута Solver
нужны хотя бы два найденных центра опорных катков.
[Роли костей, префиксы и иерархия]({{ '/docs/track-wheel-shape.ru.html#bone-hierarchy' | relative_url }}).

В автоматическом маршруте задайте `Source Mesh Component`, префикс/индексы
катков, кости крайних колёс и контактные радиусы.
Включите `Generate Controls On BeginPlay`.

{% include unreal-shot.html id='t80-track-road-wheels' %}

<a id="2-настройте-визуальные-звенья"></a>

### 4. Назначьте звено и коннектор {#visual-links}

В Builder выберите `Source Spline` и `Track Link Mesh`. Включите
`Use Fixed Link Count`, задайте число звеньев и `Distribute Evenly Around Spline`,
чтобы деформация не меняла состав цепи. Число определяется вашей моделью.

`Planar Track` подходит для замкнутого контура одного борта: ориентация звена
вычисляется вдоль контура без нежелательного перекручивания от roll сплайна.
Это **не** запрет на провисание или деформацию. Для намеренно скрученного пути
есть `Spline Rotation`.
[Выбор режима ориентации]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }}).

{% include unreal-shot.html id='t80-track-mesh' %}

Если соединитель — отдельный меш, включите `Build Connector Layer`,
назначьте `Connector Mesh` и подберите `Connector Distance Offset` по его pivot.
Если соединитель уже входит в звено, второй слой не нужен.

{% include unreal-shot.html id='t80-track-connectors' %}

[Сами меши и разбор коннектора]({{ '/docs/track-links-motion.ru.html#mesh-roles' | relative_url }}).

<a id="4-свяжите-solver-и-builder"></a>

### 5. Выберите один путь запуска и движения {#startup-and-drive}

| Сборка | Запуск |
| --- | --- |
| Builder без Solver | Включите `Build Links On BeginPlay` на Builder. Контур уже должен существовать. |
| Builder с Solver | Выключите `Build Links On BeginPlay` на Builder. В Solver выберите `Track Builder`; включите `Solve Track On BeginPlay`, `Solve Every Tick`, `Update Track Builder After Solve`. |

{% include unreal-shot.html id='t80-track-startup' %}

Для привода от колеса включите `Drive Offset From Wheel Rotation`, выберите
`Rotation Source` и корректный `Chaos Wheel Index`; выключите `Animate From Track Speed`.
**Радиус здесь берётся из runtime-колеса Chaos даже при источнике угла
`Skeletal Bone`.** Поэтому Chaos должен быть уже инициализирован.

Альтернатива: выключите привод от колеса, включите `Animate From Track Speed`
и передавайте скорость борта в `Track Speed` (см/с). Это движение звеньев, не тяга корпуса.
[Источники скорости]({{ '/docs/track-links-motion.ru.html#drive-source' | relative_url }}).

<a id="5-проверьте-в-pie"></a>

### 6. Проверьте результат {#verify}

- Корпус едет и тормозит, подвеска работает независимо от визуальных звеньев.
- Сплайн замкнут, число звеньев постоянно, шов и коннекторы не расходятся.
- Прокрутка соответствует движению борта при разгоне, заднем ходе и повороте.
- С Solver контур реагирует на колёса и выбранные поверхности.
- Если используется Solver, выполните `Validate Setup` и устраните ошибки привязок.

`World Static Only` подходит для неподвижного мира; движущиеся платформы требуют
другого фильтра. К ручному контуру настройки контакта Solver не относятся.

## Выберите следующую задачу

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/track-chaos-vehicle.ru.html' | relative_url }}"><strong>0. Движение в Chaos</strong><span>Корпус, колёса, подвеска, трансмиссия и ввод.</span></a>
  <a class="task-card" href="{{ '/docs/track-wheel-shape.ru.html' | relative_url }}"><strong>1. Форма по колёсам</strong><span>Иерархия, префиксы, крайние колёса и ролики.</span></a>
  <a class="task-card" href="{{ '/docs/track-ground-contact.ru.html' | relative_url }}"><strong>2. Контакт с поверхностью</strong><span>Трассировка и неровности.</span></a>
  <a class="task-card" href="{{ '/docs/track-links-motion.ru.html' | relative_url }}"><strong>3. Звенья и движение</strong><span>Меши, коннекторы, ориентация и скорость.</span></a>
  <a class="task-card" href="{{ '/docs/track-quality-network.ru.html' | relative_url }}"><strong>4. Качество и сеть</strong><span>Локальные, удалённые и серверные экземпляры.</span></a>
</div>

## Как устроен раздел

Быстрый старт задаёт порядок подключения. Страницы задач объясняют выбор,
справочники [Builder]({{ '/docs/track-builder-settings.ru.html' | relative_url }})
и [Solver]({{ '/docs/track-settings-reference.ru.html' | relative_url }}) — поля.
При проблемах начните с [симптома]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).


