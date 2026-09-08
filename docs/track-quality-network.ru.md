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

<div class="task-outcome" markdown="1">
**Результат:** Локальная и удалённая машины используют подходящее визуальное качество независимо друг от друга.
</div>

## Что потребуется {#prerequisites}

Рабочая гусеница в single-player; несколько машин для проверки владельца и расстояния.
[Звенья и движение]({{ '/docs/track-links-motion.ru.html' | relative_url }}).


Качество гусеницы — локальное визуальное решение. Оно не должно создавать
лишнюю репликацию или заставлять dedicated server считать косметическую физику.

## Выберите политику

Не путайте **качество** и **правило его выбора**.

`Full Physical` считает полную физическую форму. `Cheap Remote` использует
упрощённый контур с меньшей нагрузкой.

В поле `Quality Selection` выберите правило:

| Правило | Когда использовать |
| --- | --- |
| `Local Ownership` | Своей машине — `Locally Controlled Quality`, остальным — `Remote / Near Quality`. |
| `Local Ownership + Distance` | Дополнительно менять качество чужих машин по расстоянию. |
| `Manual` | Использовать одно значение `Manual / Fallback Quality`. |
| `External` | Ваш Blueprint задаёт качество через `Set External Runtime Quality`. |

Выбор делается отдельно на каждом клиенте. Он не меняет физику движения корпуса.

Пример политики для управляемой и удалённых машин: `Local Ownership`,
`Locally Controlled Quality = Full Physical`, `Remote / Near Quality = Cheap Remote`.
Переключение по расстоянию для этого варианта настройки не требуется.

{% include unreal-shot.html id='t80-track-quality' %}

## Проверьте роли

1. Локальная машина использует ожидаемое полное качество.
2. Удалённая машина переключается независимо от владельца.
3. Cosmetic quality не реплицируется.
4. Dedicated server не создаёт визуальные звенья и не запускает дорогой solve.

Полный список полей: [Simulation и Runtime]({{ '/docs/track-settings-reference.ru.html#simulation-runtime' | relative_url }}).

## Если не работает {#troubleshooting}

Проверьте выбранную quality policy и роль машины; не начинайте с параметров физики сплайна.
[Диагностика по симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Звенья и движение]({{ '/docs/track-links-motion.ru.html' | relative_url }})
[Далее: диагностика →]({{ '/docs/track-troubleshooting.ru.html' | relative_url }})
</div>

