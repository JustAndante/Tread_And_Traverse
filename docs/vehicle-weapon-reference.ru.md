---
layout: default
lang: ru
page_kind: reference
title: "Vehicle Weapon System — Подробный справочник"
description: "Профили, loadout, ammo, стрельба, HUD и репликация"
product: weapon
doc_section: reference
---

# Vehicle Weapon System: подробный справочник

`TurretSystemRuntime` не зависит от Track Spline Builder. Машина использует
один компонент `Vehicle Weapon System` для наведения, проверки направления
ствола, баллистики, стрельбы, эффектов и сетевой синхронизации осей.

Для первого результата используйте
[короткое руководство]({{ '/docs/vehicle-weapon-system.ru.html' | relative_url }}).
Здесь описано, где хранятся настройки и как связать систему со своим Pawn. Точные поисковые
имена Core и Advanced API находятся в
[справочнике Blueprint-нод]({{ '/docs/vehicle-weapon-blueprint-nodes.ru.html' | relative_url }}).

## Runtime-контракт

<a id="runtime-contract"></a>

В собственном Pawn
необходимо связать Weapon System с системой боеприпасов, настроенными
профилями, источниками прицеливания и вводом; добавление одного компонента
не заменяет эту работу. Раздел ниже описывает порядок вызовов для такого пути.

Обычный Blueprint-кадр состоит из трёх вызовов в фиксированном порядке:

1. `Update Weapon Traces And Ballistics`;
2. `Update Vehicle Aim Sources`;
3. `Update Vehicle Weapon System`.

Компонент хранит результаты для повторного чтения. Не пересоздавайте список
осей, установок и дульных точек каждый кадр; не копируйте большие массивы
настроек вместо использования готовых update-нод.

`Set Weapon System Active` включает или отключает вооружение целиком —
например, при уничтожении или восстановлении машины. В неактивном состоянии компонент
пропускает наведение, трассировки, баллистику, UI, стабилизацию и репликацию, даже
если владелец продолжает вызывать компактные update-ноды.

## Один владелец каждой настройки

Рекомендуемая полная цепочка машины:

```text
Tank Variant Profile
└─ Armament Profile
   ├─ Aiming / Turret Setup (Vehicle Weapon System Profile)
   └─ Weapon Loadouts (Vehicle Weapon Loadout Setup)

Vehicle Ammo System
└─ Ammo Type Definitions
```

| Место | Чем владеет |
| --- | --- |
| Aiming / Turret Setup | оси, установки, компоненты и сокеты стволов, трассировки |
| Weapon Loadout | режим огня, подача боеприпасов, темп, перезарядка, нагрев, отдача, дымовые залпы, гильзы, эффекты и звук |
| Ammo Type Definition | класс снаряда, запас, настройки прогноза кроме скорости, иконка и действие выбора |
| Projectile Blueprint | `Initial Speed`, урон, эффект попадания и след; при необходимости — отделяемый поддон |

Скорость снаряда задаётся в одном месте:
`Initial Speed` загруженного Projectile Class. В поставляемых снарядах поле
находится в `Class Defaults → Projectile → Tuning`.
Баллистика читает это значение. Запасная скорость в профиле машины не используется.

Smoke — обычный `Weapon ID`. Сокеты залпов и их интервалы задаются в Loadout,
снаряд и запас — в Ammo Type. Отдельный Smoke-профиль не нужен.

{% include unreal-shot.html id='t80-tank-profile' %}

<a id="authoring-path"></a>

<a id="выберите-один-authoring-path"></a>

## Выберите источник настроек

Если назначен `Tank Variant Profile`, оставьте
`Use Aiming / Turret Setup From Tank Profile` включённым. Компонент импортирует
оси, установки и дульные точки из вложенного профиля и скрывает локальные массивы.

Выключите тумблер, если хотите настраивать эти три массива прямо на компоненте
машины. Tank Variant при этом может по-прежнему задавать Loadout и остальные
настройки. Выберите один источник осей: профиль или локальные массивы.

`Direct Weapon System Profile (Advanced)` предназначен для прямого назначения профиля и
совместимости. `Direct Armament Profile (Fallback)` используется только без
Tank Variant. При обычной настройке через Tank Variant оставляйте оба поля пустыми.

Выполните `Initialize Vehicle Armament Profile`, затем
`Validate Vehicle Weapon System Configuration`. Ссылки на assets, компоненты
и сокеты проверяются и запоминаются при инициализации. Во время выстрела
профильные assets не загружаются заново, а компоненты Actor не перебираются.

{% include unreal-shot.html id='t80-weapon-profile' %}

## Стабильные ID

| Термин | Простыми словами |
| --- | --- |
| `Axis Group ID` | Одна механическая пара yaw/pitch; её может делить несколько оружий. |
| `Weapon ID` | Одно логическое оружие со своими боеприпасами, темпом и состоянием. |
| `Ammo Type ID` | Тип боеприпаса внутри оружия; вместе с Weapon ID задаёт пару выбора. |
| `Weapon Channel` | Группа выбора/огня, объединяющая один или несколько Weapon ID. Это не группа осей. |
| `Loadout` | Набор настроек стрельбы. Не физический компонент и не текущий боезапас. |

Используйте ролевые ID, не зависящие от конкретного Skeletal Mesh:

- Axis Group ID: `MainTurretAxes`, `AuxTurretAxes`, `InTowerMGAxes`;
- Weapon ID: `MainGun`, `CoaxMG`, `InTowerMG`, `Smoke`;
- Ammo Type ID: `APFSDS`, `HE`, `HEAT`, `Default`.

Один Weapon ID связывает установку, дульную точку, Loadout, типы боеприпасов,
HUD и канал выбора оружия. Имена компонентов, костей и сокетов относятся к
конкретной модели и могут отличаться между машинами.

Имена Weapon ID не задают механику. Например, сохранённый `CoaxMG` в
примере Т‑80 связан с отдельной командирской установкой. Для спаренного оружия
назначьте общую Axis Group; [пример привязок]({{ '/docs/weapon-installations.ru.html#supplied-tanks' | relative_url }}).

<a id="installations"></a>

## Схемы установки

### Основное орудие и спаренный MG

- одна общая группа осей, обычно `MainTurretAxes`;
- отдельные записи установки `MainGun` и `CoaxMG`;
- отдельная дульная точка для каждого оружия, даже если компонент общий.

Они движутся вместе, но сохраняют отдельные трассировки, боезапас, темп,
нагрев, эффекты и данные HUD.

{% include unreal-shot.html id='t80-main-muzzle' %}

### Независимая командирская башня

Создайте отдельную Axis Group со своими компонентами поворота и источником
наведения командира. Привяжите оружие и его дульную точку к этой группе.

{% include unreal-shot.html id='t80-commander-axes' %}

### Parent-mounted или pitch-only MG

Используйте `Parent Mounted (Limited Cone)`, когда обе плоскости механически
ограничены относительно родителя. Для pitch-only или yaw-only установки
выключите неиспользуемую плоскость. Параллакс между отдельным muzzle и основным
орудием является нормальным.

### Неподвижное оружие

Выключите `Weapon Is Aimed By An Axis Group`, но оставьте правильную дульную
точку. Неподвижное оружие использует те же настройки стрельбы, боеприпасов,
эффектов и HUD.

Фиксированного количества оружия нет. Для нового Weapon ID добавьте установку,
дульную точку и Loadout; расширять C++ или API мастера для этого не требуется.

## Loadout, ammo и стрельба

### Режим огня и перезарядка {#fire-reload}

Типичные сочетания подачи боеприпасов и режима огня:

| Оружие | Ammo Feed Mode | Trigger Behavior |
| --- | --- | --- |
| Main gun | `Chamber / Ready Round` | `Single Shot On Press` или `Repeat After Reload While Held` |
| MG/autocannon | `Magazine / Belt` | `Automatic While Held` |
| Smoke launcher | `Round Bank / Launcher Bank` | одиночный или автоматический while held |

В Loadout задаются `Initial Ammo Type ID`, вместимость готовых боеприпасов,
`Time Between Shots` и `Reload Duration`.

{% include unreal-shot.html id='t80-main-trigger' %}

### Подтверждённый выстрел и боезапас {#shot-approval}

**Служебный мост, а не Palette-рецепт.** В текущем API функция
`ReportConfiguredWeaponTriggerResult` помечена `BlueprintInternalUseOnly`.
Поэтому на снимке готового мастера её видно, но добавить её поиском в новом
графе нельзя. Сохраняйте готовый мост примера; для своей реализации ammo
потребуется C++-адаптер, вызывающий эту функцию после авторитетной проверки.
Сам компонент не зависит от `BP_Tank_Master`; ограничение относится к
сборке нового ammo-моста только средствами публичной Blueprint Palette.

Передавайте нажатие и отпускание через
`Request Configured Weapon Trigger State(Weapon ID, Trigger Held)`. В примере интеграции `BP_Tank_Master` событие `On Configured Weapon Trigger Pulse` сначала вызывает
`AmmoSystem → Try Fire Weapon`. Результат передаётся в
`Report Configured Weapon Trigger Result`; после успеха
`Execute Configured Standard Weapon Shot` создаёт снаряд либо дымовой залп
и воспроизводит эффекты; сама эта нода боезапас не списывает. Отдельные
вызовы `Start Weapon Reload` и `Schedule Configured Weapon Reload Completion`
запускают перезарядку; `On Configured Weapon Reload Due` завершает её через
`Complete Weapon Reload`. В своём Pawn нужен такой же мост к вашей системе
боеприпасов. Одного trigger-вызова недостаточно.

У `Schedule Configured Weapon Reload Completion` нет пина длительности:
он получает только Weapon ID и читает `Reload Duration` из Loadout.
Не задавайте для связанной ammo-перезарядки другое время.

{% include unreal-shot.html id='master-trigger-approval' %}

{% include unreal-shot.html id='master-reload-completion' %}

`Blueprint Custom` нужен только для собственной реализации выстрела. Такой
Blueprint выполняет выстрел на сервере, затем запускает эффекты только при успехе.

### Нагрев пулемёта {#heat}

Включайте `Use Heat / Overheat` только у оружия, которому нужен перегрев.
Нагрев, охлаждение и блокировка не заменяют обычную перезарядку магазина.

{% include unreal-shot.html id='t80-mg-heat' %}

### Дымовые залпы {#smoke-banks}

В `Smoke → Launcher Banks` каждый элемент — один залп со своим списком
сокетов. Для последовательных залпов от удержания выберите
`Automatic While Held` и задайте `Time Between Shots`. Одного нажатия
достаточно, пока остаются готовые залпы; отпускание прекращает повтор.

{% include unreal-shot.html id='t80-smoke-banks' %}

### Каналы выбора оружия {#weapon-channels}

Переключаемые группы используют `Set Active Weapon Channel`,
`Set Weapon Channel Active`, `Set Active Weapon Channels` или
`Cycle Weapon Channel`. `Request Weapon Channel Trigger State` передаёт один
сигнал нажатия/отпускания всем оружиям выбранного канала.

{% include unreal-shot.html id='t80-weapon-channels' %}

### Отдача и эффекты {#shot-effects}

`Vehicle Body Recoil Strength` задаёт физический толчок корпусу от конкретного
оружия; ноль отключает его. Звук, вспышка и тряска камеры находятся в
`Effects & Audio`. Это отдельные эффекты, а не настройки механики перезарядки.

{% include unreal-shot.html id='t80-shot-presentation' %}

Задержки гильзы и её анимации разобраны на
[реальном примере Т‑90]({{ '/docs/weapon-troubleshooting.ru.html#t90-ejection-timing' | relative_url }}).

<a id="aiming-stabilization"></a>

## Наведение и стабилизация

`Update Vehicle Aim Sources` подготавливает настроенные External, Gunner,
Commander и auxiliary aim sources. Вызывайте
`Configure Weapon Axis Aim And Stabilization` при смене камеры, режима оружия
или стабилизации в своём Pawn. В готовом мастере эта нода уже вызывается из
`EventTick` для основной и дополнительной групп. Не дублируйте его вызовы
и не пересоздавайте настройки осей каждый кадр.

Для ручного управления вызывайте `Submit Manual Weapon Axis Input` из input-
события. Yaw-only и pitch-only input должны идти отдельными линиями. Значения
активируют соответствующую плоскость механического привода, но не прибавляются
как угол или вторая компенсация стабилизации.

AnimBP или Control Rig может читать `Get Configured Axis Group Rotations`, но
писать один физический pivot должна только одна система. Не накладывайте поверх
world stabilization компонента вторую компенсацию вращения корпуса.

{% include unreal-shot.html id='t80-anim-axis-consumer' %}

<a id="ui-frame"></a>

## HUD и прицелы

Виджеты читают согласованный кэш и не запускают собственную muzzle trace или
баллистическую симуляцию.

- `Get Weapon HUD Screen Data` — полный экранный набор одного Weapon ID;
- `Get Weapon Muzzle Trace HUD Data` — физический muzzle trace этого оружия;
- `Get Weapon Ballistic Aim HUD Data` — его баллистическое решение;
- `Get Aim Source HUD State` — любой настроенный camera, sight или AI source;
- `Get Active View Aim HUD Screen Data` — текущий выбранный view source;
- `Get Vehicle Weapon HUD Snapshot` — масштабируемый снимок любого числа оружия.

`Refresh Vehicle Weapon HUD Cache (Advanced)` нужен только для явного custom
Player Controller, projection mode или независимого UI schedule.

{% include unreal-shot.html id='master-hud-screen-data' %}

## Правила производительности

- включайте continuous traces только для оружия или HUD, которым они нужны;
- выключайте debug drawing после настройки;
- не сканируйте компоненты и не загружайте assets на fire path;
- не проверяйте reload/replenishment или неактивный heat вторым Blueprint Tick,
  когда этим уже владеет настроенный runtime;
- на proxies защищайте специфичную для машины camera/UI подготовку через
  `Should Evaluate Local Weapon Runtime`.

<a id="replication"></a>

## Репликация

Для синхронизации осей включите `Enable Optimized Axis Replication` на
компоненте `Vehicle Weapon System`. Нода `Set Optimized Turret Replication Enabled` нужна для
переключения во время игры. Не синхронизируйте те же оси вторым набором RPC.

Сначала проверьте [репликацию Actor и сетевого владельца]({{ '/docs/weapon-replication.ru.html#network-prerequisites' | relative_url }}).

Порядок проверки:

1. single-player;
2. owning client и authority-копия на listen server;
3. simulated proxy второго игрока;
4. dedicated server, если проект его поддерживает.

Stable Axis Group и Weapon ID должны совпадать на всех копиях. Authority заново
применяет механические пределы; proxies получают физическую позу без расчёта
локального camera runtime. Authoritative firing использует текущий физический
muzzle socket сервера, а не переданный клиентом projectile transform.

## Финальная проверка

- все связанные профили валидны, каждый configured binding разрешается;
- MainGun, каждый MG, Smoke, выбор ammo, reload, heat, replenish, recoil,
  ejection, эффекты и звук работают независимо по Weapon ID;
- полёт projectile и баллистический маркер используют одну class speed;
- held-fire переживает reload и последовательно обслуживает launcher banks;
- отсутствуют duplicate FX, RPC spam, Blueprint runtime errors и debug draw;
- listen server с одним клиентом проходит те же проверки стрельбы и осей.

<div class="page-nav" markdown="1">
[← Руководство]({{ '/docs/vehicle-weapon-system.ru.html' | relative_url }})
[Blueprint-ноды →]({{ '/docs/vehicle-weapon-blueprint-nodes.ru.html' | relative_url }})
</div>
