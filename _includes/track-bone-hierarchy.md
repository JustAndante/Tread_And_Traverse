{% if page.lang == 'ru' %}
## Кости ходовой {#bone-hierarchy}

В [Source Mesh Component]({{ '/docs/track-settings-reference.ru.html#source-mesh-component' | relative_url }}) выбирается компонент Skeletal Mesh, содержащий кости
катков. У Panzer IV это `VehicleMesh` с моделью `SK_PanzerIV`.

**Ходовая** — весь этот узел: катки, верхние ролики и подвеска;
«кости ходовой» включают кости катков и элементов подвески.
Solver использует положения назначенных костей катков и верхних роликов
как центры окружностей обвода.

{% include unreal-shot.html id='reader-solver-bindings' %}

Имена берутся из **Skeleton Tree** выбранного Skeletal Mesh и задаются в Solver двумя способами:

- **Крайние катки:** полные имена костей в [Front End Wheel Bone]({{ '/docs/track-settings-reference.ru.html#front-end-wheel-bone' | relative_url }}) и [Rear Drive Wheel Bone]({{ '/docs/track-settings-reference.ru.html#rear-drive-wheel-bone' | relative_url }}).
- **Катки и верхние ролики:** последовательность имён из префикса, номера и суффикса.
  Для катков используются [Road Wheel Prefix]({{ '/docs/track-settings-reference.ru.html#road-wheel-prefix' | relative_url }}) и [Road Wheel Suffix]({{ '/docs/track-settings-reference.ru.html#road-wheel-suffix' | relative_url }}),
  для роликов — [Top Roller Bone Prefix]({{ '/docs/track-settings-reference.ru.html#top-roller-bone-prefix' | relative_url }}) и [Top Roller Bone Suffix]({{ '/docs/track-settings-reference.ru.html#top-roller-bone-suffix' | relative_url }}).

При работе подвески центры катков должны перемещаться вместе с её элементами.
Это движение обеспечивает анимация Skeletal Mesh, обычно через Animation Blueprint.
Solver читает текущую позу и не требует определённой иерархии родителей костей.
Для неподвижной ходовой достаточно исходной позы.
{% else %}
## Hierarchy: what Solver reads {#bone-hierarchy}

`Source Mesh Component` identifies the component whose wheel-bone positions
Solver reads. Names in the settings must match bones on that component.
Place bones at wheel centers and parent them so they follow suspension motion
when animated. Solver does not enforce a particular parent chain.
An AnimBP updates the suspension pose but is not required to generate a loop
from stationary bones.

{% include unreal-shot.html id='reader-solver-bindings' %}
{% endif %}

{% if page.lang == 'ru' %}
{% else %}
```text
Vehicle root
└─ Chassis
   ├─ Front end-wheel center
   ├─ Suspension arm (optional)
   │  └─ Road-wheel center
   ├─ Other road-wheel centers
   ├─ Rear end-wheel center
   └─ Top-roller centers (optional)
```
{% endif %}

{% if page.lang == 'ru' %}
### Кости Panzer IV {#panzer-bone-example}

В `SK_PanzerIV` используются следующие группы костей:

| Катки | Левый борт | Правый борт |
| --- | --- | --- |
| Передний крайний | `LF_Wheel_00` | `RF_Wheel_00` |
| Опорные катки, 8 на борт | `LM_Wheel_01` … `LM_Wheel_08` | `RM_Wheel_01` … `RM_Wheel_08` |
| Задний крайний | `LB_Wheel_99` | `RB_Wheel_99` |
| Верхние ролики, 4 на борт | `TopWheel01_L` … `TopWheel04_L` | `TopWheel01_R` … `TopWheel04_R` |
{% else %}
This is a role map, **not a required skeleton**. Prefixes do not create physics:
each center must actually follow its suspension. Chaos Wheel Setups may bind
a different helper-bone set.

### Panzer IV demo names {#panzer-bone-example}

These are actual running-gear bone names from `SK_PanzerIV`, grouped
by role. This is **not** its parent-chain layout: parent the arm and wheel
center so the latter follows suspension travel.
{% endif %}

{% unless page.lang == 'ru' %}
```text
SK_PanzerIV
├─ слева / left: LF_Wheel_00, LM_Wheel_01 … LM_Wheel_08, LB_Wheel_99
├─ справа / right: RF_Wheel_00, RM_Wheel_01 … RM_Wheel_08, RB_Wheel_99
└─ верхние / upper: TopWheel01_L … TopWheel04_L,
                     TopWheel01_R … TopWheel04_R
```
{% endunless %}

{% if page.lang == 'ru' %}
Например, для левых катков [Road Wheel Prefix]({{ '/docs/track-settings-reference.ru.html#road-wheel-prefix' | relative_url }}) = `LM_Wheel_`,
[First Road Wheel Index]({{ '/docs/track-settings-reference.ru.html#first-road-wheel-index' | relative_url }}) = `1` и [Road Wheel Index Digits]({{ '/docs/track-settings-reference.ru.html#road-wheel-index-digits' | relative_url }}) = `2` дают имена
с двухзначными номерами: `LM_Wheel_01`, `LM_Wheel_02` и далее.
[Road Wheel Suffix]({{ '/docs/track-settings-reference.ru.html#road-wheel-suffix' | relative_url }}) в этом примере пустой.
У верхних роликов суффикс `_L` или `_R` добавляется после номера.

Названия костей определяются Skeletal Mesh; в собственных моделях допускается
другая система именования. При включённом [Auto Detect Wheel Counts]({{ '/docs/track-settings-reference.ru.html#auto-detect-wheel-counts' | relative_url }})
нумерация должна быть непрерывной: отсутствие очередной кости завершает поиск ряда.

Привязки физических катков в Chaos задаются отдельно через
[Wheel Setups → Bone Name]({{ '/docs/track-chaos-vehicle.ru.html#wheel-setups' | relative_url }}).
Они могут указывать на вспомогательные кости, движение которых Animation Blueprint
передаёт видимым каткам.
{% else %}
| Role | Generator fields | Result |
| --- | --- | --- |
| Left road wheels | Prefix `LM_Wheel_`, First Index `1`, Index Digits `2`, empty Suffix | `LM_Wheel_01`, `LM_Wheel_02`… |
| Right road wheels | Prefix `RM_Wheel_`, same remaining rules | `RM_Wheel_01`… |
| End wheels | Two explicit names, not the road-wheel prefix | `LF_Wheel_00` / `LB_Wheel_99` left; `RF_Wheel_00` / `RB_Wheel_99` right |
| Top rollers | Prefix `TopWheel`, First Index `1`, Digits `2`, Suffix `_L` or `_R` | `TopWheel01_L` |
| Physical Chaos wheel | `Wheel Setups → Bone Name`, separate from the Solver prefix | May use helper bones; check your AnimBP |

`L/R` and `M/F/B` are **example conventions**, not plugin commands.
Other names are valid. Auto Detect expects consecutive numbers; a gap can truncate
the matched sequence. `Index Digits = 2` formats 1 as 01, not a wheel count.
The suffix comes **after** the digits.
{% endif %}
