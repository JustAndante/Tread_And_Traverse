---
layout: default
lang: ru
page_kind: reference
title: "Weapon — Наведение и стабилизация"
description: "Настройка источников цели, режимов осей и механического привода"
product: weapon
doc_section: aiming
---

<p class="doc-breadcrumb">Сборка системы · Шаг 2 из 3</p>

# Наведение и стабилизация

<div class="task-outcome" markdown="1">
**Результат:** Оружие следует за выбранной целью и сохраняет механические ограничения.
</div>

## Что потребуется {#prerequisites}

Установка с назначенными осями, рабочая дульная точка и источник цели — камера или ваша логика наведения.
[Схемы установки]({{ '/docs/weapon-installations.ru.html' | relative_url }}).


Сначала выберите, чья камера или цель управляет каждой осью. У основной и
командирской башни могут быть разные источники.

## Обычный порядок

1. Обновите трассировки и баллистику через `Update Weapon Traces And Ballistics`.
2. Передайте свои камеры/цели в `Update Vehicle Aim Sources`.
3. При изменении режима передайте группы осей и стабилизацию в
   `Configure Weapon Axis Aim And Stabilization`.
4. Вызовите `Update Vehicle Weapon System` с текущим Delta Time.

`Submit Manual Weapon Axis Input` сообщает, по какой оси есть ручной ввод;
сама нода не прибавляет угол. Направление задаётся выбранной целью.
Передавайте yaw и pitch раздельно: `(YawDelta, 0)` и `(0, PitchDelta)`.

Не пересоздавайте настройки осей каждый кадр. Параметры механики остаются в VWS,
а меняющиеся камеры и ввод — в графе машины.

{% include unreal-shot.html id='t80-main-axes' %}

{% include unreal-shot.html id='t80-main-limits' %}

{% include unreal-shot.html id='master-aim-axis-update' %}

## Проверка

- каждая физическая ось движется только в разрешённом направлении;
- механические лимиты сохраняются при смене камеры;
- стабилизация не накладывается второй раз в Blueprint;
- спаренные установки используют одну физическую позу.

Подробности: [Aiming and Stabilization]({{ '/docs/vehicle-weapon-reference.ru.html#aiming-stabilization' | relative_url }}).

## Если не работает {#troubleshooting}

Сначала проверьте источник цели и владельца осей; не меняйте одновременно чувствительность и лимиты.
[Диагностика по симптомам]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Схемы установки]({{ '/docs/weapon-installations.ru.html' | relative_url }})
[Далее: прицел и UI →]({{ '/docs/weapon-ui.ru.html' | relative_url }})
</div>

