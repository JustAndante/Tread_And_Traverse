---
layout: default
lang: ru
page_kind: reference
title: "Weapon — Диагностика"
description: "Быстрая диагностика Vehicle Weapon System по видимому симптому"
product: weapon
doc_section: troubleshooting
---

<p class="doc-breadcrumb">Помощь</p>

# Быстрая диагностика

<div class="task-outcome" markdown="1">
**Результат:** найден первый проверяемый источник проблемы; меняется одна
группа настроек, а не вся конфигурация сразу.
</div>

## Что подготовить {#prerequisites}

Запишите версию плагина, точный симптом и шаги воспроизведения. Для сетевой
проблемы укажите роль: сервер, владелец или наблюдающий клиент.


## Начните с симптома {#symptoms}

| Симптом | Сначала проверьте |
| --- | --- |
| Runtime не готов | Связи Tank Variant/Armament, дубли ID, отсутствующие bindings и инициализацию профиля. |
| Выстрел не повторяется от удержания | `Trigger Behavior` в Loadout и передачу `Trigger Held` при нажатии и отпускании. |
| Снаряд расходуется, но нет выстрела или reload | Обработчик `On Configured Weapon Trigger Pulse` и обратную связь ammo-моста; не добавляйте вторую цепочку списания боезапаса. |
| Башня не движется | Axis Group ID, yaw/pitch pivots, режим оси и порядок runtime-вызовов. |
| Прицел уходит после смены камеры | Активный aim source и `Aim Target Policy`. |
| Спаренное оружие смотрит отдельно | Обе установки должны ссылаться на одну Axis Group. |
| UI показывает старую точку | Порядок runtime update и чтение кэша после него. |
| Клиент видит другую позу | Репликацию оси, стабильные ID и одинаковую конфигурацию. |

## Если первой проверки недостаточно

1. Выполните `Validate Vehicle Weapon System Configuration`.
2. Исправьте первую ошибку, а не весь список одновременно.
3. Найдите точную ноду через поиск по плагину.
4. Сравните configured и ready counts после инициализации профиля.

[Открыть справочник Blueprint-нод]({{ '/docs/vehicle-weapon-blueprint-nodes.ru.html' | relative_url }}).

Если проверки выше не объясняют воспроизводимую проблему,
[создайте структурированный bug report](https://github.com/JustAndante/Tread_And_Traverse/issues/new?template=bug_report.yml).

{% include unreal-shot.html id='t80-main-trigger' %}

## Гильза Т‑90 появляется не вовремя {#t90-ejection-timing}

Здесь две разные задержки. В `DA_WeaponLoadout_T90 → MainGun` поле
`Ejection Delay` отсчитывает время от выстрела до создания гильзы. В
`BP_T90_Variant → Variant Main Gun Fire` первый `Delay` задаёт начало анимации.
В текущем примере это 2 с и 1 с соответственно: гильза появляется через секунду
после начала анимации. Второй `Delay = 3 с` сбрасывает флаг анимации и не
управляет созданием гильзы.

{% include unreal-shot.html id='t90-case-timing' %}

{% include unreal-shot.html id='t90-ejection-animation' %}

При повторной инициализации, смене профиля или отключении вооружения
незавершённый отложенный выброс отменяется. Обычное отпускание огня его не отменяет.

## Проверьте исправление {#verify-fix}

Повторите те же шаги и убедитесь, что исчез именно исходный симптом.
Если он остаётся, приложите к отчёту настройки и результат проверок выше;
не маскируйте проблему одновременным изменением нескольких параметров.

<div class="page-nav" markdown="1">
[← Репликация]({{ '/docs/weapon-replication.ru.html' | relative_url }})
[Подробная интеграция →]({{ '/docs/vehicle-weapon-reference.ru.html' | relative_url }})
</div>

