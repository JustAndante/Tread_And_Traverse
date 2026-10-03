---
layout: default
lang: ru
page_kind: reference
title: "Track — Качество и сеть"
description: "Выбор качества гусеницы для локальных, удалённых и серверных копий"
product: track
doc_section: quality-network
---

<p class="doc-breadcrumb">Запуск и поставка</p>

# Качество и сеть

Качество определяет способ расчёта визуального контура. Оно выбирается локально
на каждом клиенте и не меняет физику движения машины.

## Условия проверки {#prerequisites}

Гусеница должна быть настроена в одиночной игре. Для проверки политик понадобятся
несколько машин и два клиентских окна **Play In Editor (PIE)**.
Проверка [размещения и прокрутки звеньев]({{ '/docs/track-links-motion.ru.html' | relative_url }}) выполняется до выбора качества.


<a id="режимы-и-политика-выбора"></a>

## Режимы и политика выбора {#quality-selection}

`Full Physical` рассчитывает физическое поведение визуальной гусеницы, включая контакт с поверхностью.
`Cheap Remote` использует упрощённый контур с меньшей нагрузкой. Это режимы Solver,
а не настройки физики корпуса Chaos.

Выберите `TrackSolver_L` в **Components** и откройте **Details → Runtime → Quality Selection**.

В поле [Quality Selection]({{ '/docs/track-settings-reference.ru.html#quality-selection' | relative_url }}) выберите правило:

| Правило | Когда использовать |
| --- | --- |
| `Local Ownership` | Машине локального игрока назначается [Locally Controlled Quality]({{ '/docs/track-settings-reference.ru.html#locally-controlled-quality' | relative_url }}), остальным — [Remote / Near Quality]({{ '/docs/track-settings-reference.ru.html#remote-near-quality' | relative_url }}). |
| `Local Ownership + Distance` | Качество удалённых машин дополнительно зависит от расстояния до локальной камеры. |
| `Manual` | Использовать одно значение [Manual / Fallback Quality]({{ '/docs/track-settings-reference.ru.html#manual-fallback-quality' | relative_url }}). |
| `External` | Ваш Blueprint задаёт качество через [Set External Runtime Quality]({{ '/docs/track-blueprint-nodes.ru.html#set-external-runtime-quality' | relative_url }}). |

Для полной формы у своего игрока и упрощённой у остальных машин задайте:

1. [Quality Selection]({{ '/docs/track-settings-reference.ru.html#quality-selection' | relative_url }}) = `Local Ownership`.
2. [Locally Controlled Quality]({{ '/docs/track-settings-reference.ru.html#locally-controlled-quality' | relative_url }}) = `Full Physical`.
3. [Remote / Near Quality]({{ '/docs/track-settings-reference.ru.html#remote-near-quality' | relative_url }}) = `Cheap Remote`.

Повторите эти значения в Solver другого борта.

{% include unreal-shot.html id='five-track-quality' %}

## Проверка сетевых ролей

В меню рядом с **Play** выберите два игрока и запустите PIE в отдельных окнах.
На время проверки вызовите для каждого Solver Blueprint-ноду [Get Effective Runtime Quality]({{ '/docs/track-blueprint-nodes.ru.html#get-effective-runtime-quality' | relative_url }}) и передайте её результат в **Print String**.
При приведённой выше политике ожидаются следующие значения:

| Где смотрите | Машина игрока 1 | Машина игрока 2 |
| --- | --- | --- |
| Окно игрока 1 | `Full Physical` | `Cheap Remote` |
| Окно игрока 2 | `Cheap Remote` | `Full Physical` |

Одна машина использует `Full Physical` у своего владельца и `Cheap Remote`
у другого игрока. Проверка относится к клиентским окнам. На выделенном сервере нет локальной камеры;
поведение выбора качества без неё описано в [Remote Far Quality]({{ '/docs/track-settings-reference.ru.html#remote-far-quality' | relative_url }}). После проверки временный вывод диагностики можно удалить.

Для переключения удалённых машин по расстоянию выберите `Local Ownership + Distance`
и задайте [Remote Near Distance]({{ '/docs/track-settings-reference.ru.html#remote-near-distance' | relative_url }}), [Remote Far Quality]({{ '/docs/track-settings-reference.ru.html#remote-far-quality' | relative_url }})
и [Distance Hysteresis]({{ '/docs/track-settings-reference.ru.html#distance-hysteresis' | relative_url }}). Последнее поле создаёт запас у границы расстояния,
чтобы качество не переключалось туда-обратно при небольшом движении камеры.

Полный список полей: [Simulation и Runtime]({{ '/docs/track-settings-reference.ru.html#simulation-runtime' | relative_url }}).

## Диагностика {#troubleshooting}

Если оба окна показывают `Full Physical`, сначала проверьте
[Quality Selection]({{ '/docs/track-settings-reference.ru.html#quality-selection' | relative_url }}), затем [Remote / Near Quality]({{ '/docs/track-settings-reference.ru.html#remote-near-quality' | relative_url }}). Если собственная машина
получает `Cheap Remote`, проверьте локальное владение Pawn и вызовите
[Refresh Runtime Quality Selection]({{ '/docs/track-blueprint-nodes.ru.html#refresh-runtime-quality-selection' | relative_url }}) после передачи управления Pawn.
[Диагностика по симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Звенья и движение]({{ '/docs/track-links-motion.ru.html' | relative_url }})
[Далее: диагностика →]({{ '/docs/track-troubleshooting.ru.html' | relative_url }})
</div>
