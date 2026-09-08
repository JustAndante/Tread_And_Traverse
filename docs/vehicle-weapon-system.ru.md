---
layout: default
lang: ru
page_kind: reference
title: "Vehicle Weapon System — Руководство"
description: "Профильная настройка и практические задачи Vehicle Weapon System"
product: weapon
doc_section: guide
---

# Vehicle Weapon System

Орудия, пулемёты и дым используют одну систему настроек. Начните с одного
рабочего орудия; дополнительные установки, прицел и сеть подключайте после
первой успешной проверки.

<div class="task-outcome" markdown="1">
**Результат:** машина стреляет из правильной дульной точки, расходует выбранный
боеприпас и снова готова к выстрелу после перезарядки.
</div>

## Перед началом {#before-you-start}

Потребуются ваш Actor/Pawn, меши с дульными сокетами, класс снаряда и
система боеприпасов. Добавьте `Vehicle Weapon System`. Конкретный танк или
`BP_Tank_Master` не являются зависимостью плагина.

Компоненту нужны профиль, источники цели, регулярное обновление и обработчик
запроса выстрела. Система боеприпасов решает, разрешён ли выстрел, списывает
патрон и завершает перезарядку. Пример `BPC_AmmoSystem` находится в VehicleCore;
в своём проекте можно реализовать этот контракт иначе.

Скриншоты настроек ниже используют Т‑80 как пример. Если вы берёте готовую
интеграцию, её графы можно переиспользовать; создание второго пути обновления
или списания боеприпасов не требуется.

<div class="guide-callout" markdown="1">
**Граница текущей версии:** серверный мост к боеприпасам использует служебный
`Report Configured Weapon Trigger Result`, скрытый из Blueprint Palette.
В готовой интеграции примера этот вызов уже есть. Свою ammo-систему можно
подключить через C++-адаптер; собрать тот же мост с нуля только из доступных
Palette-нод пока нельзя. Ниже описаны настройка профилей и контракт такого
моста, а не обещание полностью Blueprint-only сборки с пустого графа.
[Подробности]({{ '/docs/vehicle-weapon-reference.ru.html#shot-approval' | relative_url }}).
</div>

<a id="quick-start"></a>

## Быстрый старт

<a id="1-добавьте-компонент"></a>

### 1. Подготовьте свою машину {#prepare-vehicle}

Добавьте `Vehicle Weapon System` на свою машину. Выберите компоненты поворота
по горизонтали и вертикали (например, `TurretPivot` и `GunPivot`), создайте
дульный сокет и запишите его имя. Компонент и сокет задаются разными полями.

Если углы применяет AnimBP, используйте соответствующий animation output
группы осей; если движутся компоненты — укажите pivots.
[Варианты установки]({{ '/docs/weapon-installations.ru.html' | relative_url }}).

<a id="2-выберите-один-источник-конфигурации"></a>

### 2. Создайте и свяжите профили {#profiles}

В Content Browser создайте Data Assets следующих классов или дублируйте
подходящий **пример Т‑80**, затем замените его привязки своими.
`Tank Variant Profile` — настоящее имя класса/поля в API, не требование использовать танк.

| Ваша копия | Что настроить |
| --- | --- |
| `DA_VWS_MyVehicle` — Vehicle Weapon System Profile | Оси башни, установки и дульные точки. |
| `DA_WeaponLoadout_MyVehicle` — Vehicle Weapon Loadout Setup | Оружие, перезарядка, отдача, эффекты и звук. |
| `DA_ArmamentProfile_MyVehicle` — Vehicle Armament Profile | `Aiming / Turret Setup` → ваша копия VWS; `Weapon Loadouts` → ваша копия Loadout. |
| `DA_TankVariant_MyVehicle` — Tank Variant Profile | Назначьте вашу копию Armament Profile. |

Выберите добавленный компонент `Vehicle Weapon System` и назначьте
`Tank Variant Profile = DA_TankVariant_MyVehicle`. Оставьте
`Use Aiming / Turret Setup From Tank Profile` включённым, а оба поля
`Direct Weapon System Profile (Advanced)` и `Direct Armament Profile (Fallback)` —
пустыми. Локальная конфигурация нужна для другого
сценария и описана в [справочнике]({{ '/docs/vehicle-weapon-reference.ru.html#authoring-path' | relative_url }}).

{% include unreal-shot.html id='t80-weapon-profile' %}

{% include unreal-shot.html id='t80-armament-links' %}

<a id="3-не-дублируйте-владельцев-данных-и-id"></a>

### 3. Настройте одно оружие и его боеприпас {#first-weapon}

Начните с `Weapon ID = MainGun`. Это общий идентификатор: он должен совпадать
в установке, дульной точке, Loadout и Ammo Type. Не заменяйте его именем меша.

1. В `DA_VWS_MyVehicle` назначьте свои yaw/pitch pivots, компонент
   оружия и точное имя дульного сокета. Установка ссылается на свою Axis Group.
2. В `DA_WeaponLoadout_MyVehicle` найдите запись `MainGun`. Для обычного орудия:
   `Ammo Feed Mode = Chamber / Ready Round`. Задайте `Reload Duration` и
   `Initial Ammo Type ID`. Выбранный тип должен существовать на следующем шаге.
3. В системе боеприпасов добавьте тип (в примере это `AmmoSystem → Ammo Type Definitions`). Для той же пары
   `Weapon ID + Ammo Type ID` назначьте `Projectile Class` и положительный
   начальный запас. Например: `MainGun + APFSDS`.
4. Скорость снаряда задаётся в его Blueprint:
   `Class Defaults → Projectile → Tuning → Initial Speed` в поставляемых
   projectile-классах. Не дублируйте её в профиле машины.

Не добавляйте пока новые MG и залпы. При этом **все включённые записи**
скопированного профиля должны иметь корректные связи и assets: не оставляйте
половину примера настроенной. Дополнительные механические схемы разобраны
[отдельно]({{ '/docs/weapon-installations.ru.html' | relative_url }}).

{% include unreal-shot.html id='t80-ammo-type' %}

{% include unreal-shot.html id='t80-projectile-speed' %}

<a id="4-инициализируйте-и-подключите-runtime"></a>

### 4. Проверьте готовность и ввод {#initialize-input}

При старте вызовите `Initialize Vehicle Armament Profile`.
Организуйте один runtime-путь: `Update Weapon Traces And Ballistics` →
`Update Vehicle Aim Sources` → `Update Vehicle Weapon System`.
Передавайте текущие источники и `Delta Time`; список механических настроек
не пересоздавайте каждый кадр.

На сервере готовый мост обрабатывает `On Configured Weapon Trigger Pulse`:
ammo-система разрешает/отклоняет выстрел, служебный
`Report Configured Weapon Trigger Result` передаёт результат планировщику,
а после успеха вызываются `Execute Configured Standard Weapon Shot`
и запуск перезарядки в ammo-системе.
`Schedule Configured Weapon Reload Completion` принимает только `Weapon ID`:
длительность берётся из `Reload Duration` активного Loadout. Ammo-система
должна использовать ту же длительность, а не отдельное несогласованное время.
`On Configured Weapon Reload Due` должен завершать reload в ammo-системе.
Без этих обработчиков одного trigger input недостаточно.
[Контракт и реальный пример графа]({{ '/docs/vehicle-weapon-reference.ru.html#shot-approval' | relative_url }}).

Используйте `Validate Vehicle Weapon System Configuration` и исправьте
первую blocking error. Ошибочный назначенный профиль отключает настроенное
вооружение целиком — старый профиль не остаётся скрытым запасным вариантом.
После исправления настроек во время игры повторите
`Initialize Vehicle Armament Profile` с `Force Reinitialize`.

При собственном событии ввода передавайте **и нажатие, и отпускание** в
`Request Configured Weapon Trigger State(Weapon ID, Trigger Held)`.
Режим `Single Shot On Press` требует нового нажатия;
`Repeat After Reload While Held` повторяет выстрел после перезарядки,
если кнопка удерживается.

<a id="5-проверьте-в-pie"></a>

### 5. Получите первый результат в PIE {#verify-first-result}

1. Проверка конфигурации не содержит blocking errors.
2. Снаряд появляется из вашего сокета и запас уменьшается.
3. По окончании перезарядки следующий выстрел снова работает.
4. Отпускание кнопки останавливает повторные выстрелы.

Сначала проверьте single-player. Прицел, дополнительные установки и сетевой
прогон — следующие задачи, а не обязательные дополнительные системы для
первого выстрела. Выключите debug drawing после настройки.

## Если не получилось {#first-troubleshooting}

| Симптом | Где начать |
| --- | --- |
| Нет выстрела | Результат инициализации, совпадение Weapon ID и тип боеприпаса. |
| Снаряд появляется не там | Компонент и дульный сокет в VWS. |
| Не работает повтор от удержания | Trigger Behavior и передача press/release. |
| Валидация сообщает о другом оружии | Проверьте все включённые записи скопированного профиля. |

[Диагностика по симптомам]({{ '/docs/weapon-troubleshooting.ru.html' | relative_url }})
поможет продолжить без перебора всех настроек сразу.

## Выберите следующую задачу

<div class="task-grid">
  <a class="task-card" href="{{ '/docs/weapon-installations.ru.html' | relative_url }}"><strong>1. Схемы установки</strong><span>Основное, спаренное, независимое, parent-mounted или неподвижное оружие.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-aiming.ru.html' | relative_url }}"><strong>2. Наведение и стабилизация</strong><span>Источники цели, режимы осей и механический привод.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-ui.ru.html' | relative_url }}"><strong>3. Прицел и UI</strong><span>Кэшированные traces, баллистика и любое число Weapon ID.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-replication.ru.html' | relative_url }}"><strong>4. Репликация</strong><span>Owning client, authority, simulated proxy и стрельба.</span></a>
  <a class="task-card" href="{{ '/docs/weapon-troubleshooting.ru.html' | relative_url }}"><strong>Исправить проблему</strong><span>Короткие проверки по видимому симптому.</span></a>
</div>

## Как устроен раздел

- **Руководство** — первая профильная башня и одно оружие.
- **Сборка системы** — установки, наведение и UI на отдельных страницах.
- **Запуск и поставка** — отдельная проверка репликации.
- **Справочник** — подробная интеграция и curated Blueprint API.

<div class="guide-next" markdown="1">
**Продолжить по порядку:** [выберите схему установки]({{ '/docs/weapon-installations.ru.html' | relative_url }}).
</div>
