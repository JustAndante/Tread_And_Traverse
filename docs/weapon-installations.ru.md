---
layout: default
lang: ru
page_kind: reference
title: "Weapon — Схемы установки"
description: "Настройка основного, спаренного, независимого и неподвижного оружия"
product: weapon
doc_section: installations
---

<p class="doc-breadcrumb">Сборка системы · Шаг 1 из 3</p>

# Схемы установки

<div class="task-outcome" markdown="1">
**Результат:** Установка связана с нужными осями и собственной дульной точкой.
</div>

## Что потребуется {#prerequisites}

Рабочая профильная конфигурация из быстрого старта; точные имена компонентов и сокетов.
[Быстрый старт]({{ '/docs/vehicle-weapon-system.ru.html' | relative_url }}).


Сначала выберите механическую схему. От неё зависит, нужна ли оружию собственная
группа осей и какой muzzle binding оно использует.

| Схема | Настройка |
| --- | --- |
| Основное + спаренное | Одна Axis Group, разные Weapon ID и дульные точки. |
| Независимая башня | Отдельная Axis Group и связанные с ней установки. |
| Установка на родителе | `Parent Mounted (Limited Cone)` и механический конус. |
| Неподвижное оружие | `Weapon Is Aimed By An Axis Group` выключено, muzzle definition сохранён. |
| Несколько независимо управляемых оружий | Отдельные installation и muzzle definition для каждого Weapon ID. |
| Несколько пусковых сокетов в одном залпе | Один Weapon ID, список сокетов в `Launcher Banks` его Loadout; [пример залпов]({{ '/docs/vehicle-weapon-reference.ru.html#smoke-banks' | relative_url }}). |

## Настройте запись оружия {#configure-installation}

### Пример отдельных групп: Т‑80 {#supplied-tanks}

`Weapon ID` — ключ, а не описание механики. Например, сохранённый `CoaxMG`
здесь связан с отдельной `MachineGunAxes`, а `InTowerMG` — с `InTowerMGAxes`.
Для настоящего спаренного оружия в своей конфигурации выберите общую группу
с основным орудием.

{% include unreal-shot.html id='t80-installations' %}

### Добавление своей установки

1. Откройте свою копию `DA_VWS_MyVehicle` — профиль `Aiming / Turret Setup`.
2. В `Weapon Installations` добавьте запись с новым `Weapon ID`.
   Для спаренного MG используйте Axis Group основного орудия; для независимой
   башни сначала создайте отдельную группу осей. У неподвижного оружия выключите
   `Weapon Is Aimed By An Axis Group`.
3. В `Muzzles / Traces` добавьте запись с тем же ID, выберите реальный
   компонент оружия и его дульный сокет. Оставьте `Ignore Owning Vehicle` включённым.
4. В своей копии Weapon Loadout и в `AmmoSystem → Ammo Type Definitions`
   добавьте настройки стрельбы и боеприпас для того же ID. Одна установка
   описывает геометрию; сама по себе она не выдаёт оружию боезапас.
5. Повторите инициализацию после изменения профиля и выполните
   `Validate Vehicle Weapon System Configuration`.

### Пример неподвижного сокета: Т‑90 {#fixed-socket-example}

У этой установки нет собственных осей. Это пример конкретного варианта,
а не обязательная схема для всех машин.

{% include unreal-shot.html id='t90-fixed-mg' %}

{% include unreal-shot.html id='t90-fixed-mg-muzzle' %}

## Проверка

- каждый `Weapon ID` уникален и стабилен;
- установка ссылается на ожидаемую Axis Group;
- дульная точка начинается на правильном компоненте и сокете;
- спаренное оружие не создаёт вторую копию тех же физических осей.

Подробные варианты: [Installation Patterns]({{ '/docs/vehicle-weapon-reference.ru.html#installations' | relative_url }}).

## Если не работает {#troubleshooting}

Проверьте одну установку и один Weapon ID, прежде чем добавлять следующую.
[Диагностика по симптомам]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Руководство]({{ '/docs/vehicle-weapon-system.ru.html' | relative_url }})
[Далее: наведение →]({{ '/docs/weapon-aiming.ru.html' | relative_url }})
</div>

