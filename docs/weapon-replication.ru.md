---
layout: default
lang: ru
page_kind: reference
title: "Weapon — Репликация"
description: "Проверка сетевой роли осей и локального визуального runtime"
product: weapon
doc_section: replication
---

<p class="doc-breadcrumb">Запуск и поставка</p>

# Репликация

<div class="task-outcome" markdown="1">
**Результат:** Владелец управляет оружием, а другие игроки видят согласованную позу и стрельбу.
</div>

## Что потребуется {#prerequisites}

Рабочий single-player вариант и тестовая карта для listen server с клиентом.
[Прицел и UI]({{ '/docs/weapon-ui.ru.html' | relative_url }}).

## Сначала — Actor и владелец {#network-prerequisites}

Включите `Replicates` у Actor машины. Управляемый Pawn должен быть создан
на сервере и передан нужному Player Controller через possession; это даёт
управляющему клиенту сетевое владение. Локальный нереплицируемый Actor не
начнёт синхронизироваться от одного флажка осей компонента.

| Роль | Что это означает в тесте |
| --- | --- |
| Authority | Серверная копия машины; принимает выстрел и меняет боезапас. |
| Owning client | Клиент игрока, управляющего этой машиной; отправляет ввод. |
| Simulated proxy | Копия чужой машины на наблюдающем клиенте; показывает полученную позу. |

На listen server машина хоста одновременно локально управляемая и
авторитетная. Поэтому отдельно проверьте машину подключённого клиента.

## Включите синхронизацию осей

Параметр `Enable Optimized Axis Replication` находится в разделе
`Replication` компонента `Vehicle Weapon System`.

В своей интеграции включите этот параметр, если оси должен синхронизировать
Weapon System. Для переключения во время игры есть
`Set Optimized Turret Replication Enabled`. Не отправляйте те же углы вторым
набором RPC. Камеры и HUD каждый игрок обновляет только для себя.

{% include unreal-shot.html id='t80-axis-replication' %}

## Порядок проверки

1. Подтвердите работу в single-player.
2. Проверьте owning client и серверную копию на listen server.
3. Проверьте simulated proxy второго игрока.
4. После этого запускайте dedicated server.

## Инварианты

- Axis Group ID и Weapon ID одинаковы на сервере и клиентах;
- authority применяет механические пределы;
- remote proxy получает позу, но не рассчитывает локальный camera runtime;
- серверная стрельба использует текущий физический muzzle socket сервера.

Защищайте специфичную для машины подготовку camera, AimCube и widgets на proxy
через `Should Evaluate Local Weapon Runtime`.
Этот gate относится к локальной подготовке камеры/UI, а не к серверной
обработке выстрела, боезапаса или завершения перезарядки.

Подробности: [Replication]({{ '/docs/vehicle-weapon-reference.ru.html#replication' | relative_url }}).

## Если не работает {#troubleshooting}

Запишите, на какой роли возникает отличие: сервер, владелец или наблюдающий клиент.
[Диагностика по симптомам]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Прицел и UI]({{ '/docs/weapon-ui.ru.html' | relative_url }})
[Далее: диагностика →]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }})
</div>

