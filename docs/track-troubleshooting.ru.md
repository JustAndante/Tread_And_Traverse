---
layout: default
lang: ru
page_kind: reference
title: "Track — Диагностика"
description: "Быстрая диагностика Track Spline Builder по видимому симптому"
product: track
doc_section: troubleshooting
---

<p class="doc-breadcrumb">Помощь</p>

# Диагностика

Проверки сгруппированы по наблюдаемому симптому: форма контура, контакт с
поверхностью, ориентация и скорость звеньев, движение демонстрационной машины.

## Что подготовить {#prerequisites}

Укажите Blueprint машины, компонент и борт, на котором видна проблема.
Запишите версию плагина, симптом и действия, после которых он появляется.
Для сетевой сцены уточните, в каком окне PIE выполнена проверка: сервер, владелец машины или другой клиент.


## Симптомы и проверки {#symptoms}

| Симптом | Сначала проверьте |
| --- | --- |
| Корпус не едет | Сначала физика, катки, двигатель и ввод: [настройка машины в Chaos Vehicles — руководство Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine?application_version=5.4). |
| Контур не появился | При использовании Solver проверьте [Target Spline]({{ '/docs/track-settings-reference.ru.html#target-spline' | relative_url }}), [Source Mesh Component]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}), имена костей и [Validate Setup]({{ '/docs/track-blueprint-nodes.ru.html#validate-setup' | relative_url }}). Без Solver — замкнутый [Source Spline]({{ '/docs/track-builder-settings.ru.html#source-spline' | relative_url }}) и [Initialize Without Solver]({{ '/docs/track-builder-settings.ru.html#initialize-without-solver' | relative_url }}). |
| Стороны идут в разные направления | [Reverse Track Direction]({{ '/docs/track-builder-settings.ru.html#reverse-track-direction' | relative_url }}), ось вращения и [Use Skeletal Direction For Chaos]({{ '/docs/track-builder-settings.ru.html#use-skeletal-direction-for-chaos' | relative_url }}). |
| Скорость звеньев не совпадает с машиной | Для привода от катка — [источник, индекс Chaos и радиус]({{ '/docs/track-links-motion.ru.html#wheel-index' | relative_url }}). Для ручной скорости — [Track Speed]({{ '/docs/track-builder-settings.ru.html#track-speed' | relative_url }}) в см/с и выключенный Drive Offset From Wheel Rotation. |
| Гусеница реагирует на корпус | [Surface Query Mode]({{ '/docs/track-settings-reference.ru.html#surface-query-mode' | relative_url }}) = `World Static Only`; [фильтр и коллизии поверхности]({{ '/docs/track-ground-contact.ru.html' | relative_url }}). |
| Звенья переворачиваются | [локальные оси и опорную точку (pivot) меша]({{ '/docs/track-links-motion.ru.html#orientation' | relative_url }}) и [Orientation Mode]({{ '/docs/track-builder-settings.ru.html#orientation-mode' | relative_url }}). |
| Между соседними звеньями неравномерные зазоры | [Distribute Evenly Around Spline]({{ '/docs/track-builder-settings.ru.html#distribute-evenly-around-spline' | relative_url }}), замкнутый сплайн и pivot меша. При фиксированном числе звеньев равномерное изменение шага вместе с длиной деформируемого контура нормально. |
| Дрожание в покое | [Контакт с поверхностью]({{ '/docs/track-ground-contact.ru.html#troubleshooting' | relative_url }}) и наличие пересекающихся коллизий. |

### Управление бортами в демо {#example-steering}

Демонстрационные машины поворачивают за счёт раздельного управления тягой и
торможением бортов. Дополнительный компонент
[Tracked Vehicle Engine RPM]({{ '/docs/track-blueprint-nodes.ru.html#rpm-component' | relative_url }})
нужен для сглаженных оборотов звука/интерфейса и, при подключении к управлению,
защиты автоматического понижения передачи. В сохранённом мастере демо он не добавлен;
сама гусеница работает без него.

| Симптом примера | Что проверить |
| --- | --- |
| Поворот слишком слабый или резкий | Ввод поворота, распределение тяги и торможения между бортами, настройки движения машины. |
| При повороте коробка сразу переключается на первую передачу | Если используется RPM-компонент — [защиту понижения и её подключение]({{ '/docs/track-blueprint-nodes.ru.html#rpm-wheel-groups' | relative_url }}); также разбиение катков по бортам и настройки автоматической коробки Chaos. |
| При замедлении передача не понижается | `Change Down RPM`, автоматический режим коробки и разбиение катков по бортам. |

## Уточнение причины

1. Воспроизведите проблему на одной машине и одном борту. Запишите текущие значения изменённых полей.
2. Если проблема появилась после изменения параметров, верните только эту группу к последним рабочим значениям.
3. Для ошибки формы выберите Solver этого борта и вызовите [Validate Setup]({{ '/docs/track-blueprint-nodes.ru.html#validate-setup' | relative_url }}). Исправьте найденные привязки до настройки радиусов и физики.
4. Сопоставьте положения катков и рассчитанный контур через [отладочную отрисовку]({{ '/docs/track-diagnostics-reference.ru.html' | relative_url }}).

[Открыть полный справочник настроек]({{ '/docs/track-settings-reference.ru.html' | relative_url }}).

Если проверки выше не объясняют воспроизводимую проблему,
[отправьте отчёт об ошибке](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).

## Проверка исправления {#verify-fix}

Повторите те же шаги и убедитесь, что исчез именно исходный симптом.
Если проблема сохраняется, приложите к отчёту настройки и результаты проверок.

<div class="page-nav" markdown="1">
[← Качество и сеть]({{ '/docs/track-quality-network.ru.html' | relative_url }})
[Все настройки →]({{ '/docs/track-settings-reference.ru.html' | relative_url }})
</div>
