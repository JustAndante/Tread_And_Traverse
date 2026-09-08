---
layout: default
lang: ru
page_kind: reference
title: "Weapon — Прицел и UI"
description: "Подключение кэшированных точек прицеливания к пользовательскому интерфейсу"
product: weapon
doc_section: ui
---

<p class="doc-breadcrumb">Сборка системы · Шаг 3 из 3</p>

# Прицел и UI

<div class="task-outcome" markdown="1">
**Результат:** Прицел показывает готовые данные нужного оружия, без повторного расчёта в виджете.
</div>

## Что потребуется {#prerequisites}

Рабочее наведение, известный Weapon ID и ваш локальный UMG-виджет.
[Наведение]({{ '/docs/weapon-aiming.ru.html' | relative_url }}).


UI должен читать готовый runtime-кэш. Не запускайте из виджета вторую
трассировку или баллистический расчёт.

## Подключите виджет {#connect-widget}

Свяжите свой виджет с системой нужной машины; конкретный UI Blueprint не требуется.
Ниже показан пример такого потребителя в `BP_UI_Base`.

1. Получите Weapon System нужной машины через `Find Vehicle Weapon System`.
   Сохраните найденную ссылку и обновляйте её при смене управляемой машины.
2. После обновления Weapon System запросите данные выбранного `Weapon ID`
   через `Get Weapon HUD Screen Data`.
3. Передайте готовые экранные точки и признаки доступности в свой UMG-виджет.
   Не показывайте маркер как достоверный, если соответствующие данные недоступны.

## Используйте готовые данные

- `Get Weapon HUD Screen Data` — полный экранный набор одного Weapon ID;
- `Get Weapon Muzzle Trace HUD Data` — физический muzzle trace оружия;
- `Get Weapon Ballistic Aim HUD Data` — его баллистическая точка;
- `Get Vehicle Weapon HUD Snapshot` — масштабируемый снимок всего оружия;
- `Find Vehicle Weapon System` — поиск компонента без жёсткой ссылки.

`Refresh Vehicle Weapon HUD Cache (Advanced)` нужен только проекту с явным
Player Controller или отдельным расписанием UI.

{% include unreal-shot.html id='master-hud-screen-data' %}

## Проверка

1. Runtime обновляется раньше чтения UI-кэша.
2. Переключение камеры меняет source, а не создаёт новый trace path.
3. Виджет не разбирает большие runtime-структуры каждый Tick.
4. Simulated proxy не использует локальную камеру владельца.

Подробности: [Modular UI Frame]({{ '/docs/vehicle-weapon-reference.ru.html#ui-frame' | relative_url }}).

## Если не работает {#troubleshooting}

Если точка устарела, проверьте порядок обновления и выбранный Weapon ID.
[Диагностика по симптомам]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Наведение]({{ '/docs/weapon-aiming.ru.html' | relative_url }})
[Далее: репликация →]({{ '/docs/weapon-replication.ru.html' | relative_url }})
</div>

