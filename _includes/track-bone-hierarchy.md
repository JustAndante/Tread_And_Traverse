{% if page.lang == 'ru' %}
## Иерархия: что читает Solver {#bone-hierarchy}

`Source Mesh Component` задаёт компонент, из которого Solver читает положения
костей катков. Имена в настройках должны совпадать с именами в этом компоненте.
Кости располагаются в центрах колёс; при анимации подвески они наследуют
перемещение её рычагов. Конкретную цепочку родителей Solver не проверяет.
AnimBP обновляет позу подвески, но для построения контура по неподвижным костям
не требуется.
{% else %}
## Hierarchy: what Solver reads {#bone-hierarchy}

`Source Mesh Component` identifies the component whose wheel-bone positions
Solver reads. Names in the settings must match bones on that component.
Place bones at wheel centers and parent them so they follow suspension motion
when animated. Solver does not enforce a particular parent chain.
An AnimBP updates the suspension pose but is not required to generate a loop
from stationary bones.
{% endif %}

{% if page.lang == 'ru' %}
```text
Корень машины
└─ Корпус
   ├─ Центр переднего концевого колеса
   ├─ Рычаг подвески (необязательно)
   │  └─ Центр опорного катка
   ├─ Центры остальных катков
   ├─ Центр заднего концевого колеса
   └─ Центры верхних роликов (если есть)
```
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
Это схема ролей, **не обязательный скелет**. Префикс не создаёт физику:
выбранный центр должен действительно двигаться с нужной подвеской.
Wheel Setups Chaos может указывать на другой, вспомогательный набор костей.

### Пример имён Т‑80 {#t80-bone-example}

Сокращённый настоящий фрагмент `SK_T80U_Rollers`; промежуточные однотипные
ветви опущены. Свою модель перестраивать ради совпадения не требуется.
{% else %}
This is a role map, **not a required skeleton**. Prefixes do not create physics:
each center must actually follow its suspension. Chaos Wheel Setups may bind
a different helper-bone set.

### T‑80 naming example {#t80-bone-example}

A shortened real `SK_T80U_Rollers` hierarchy; repeated branches are omitted.
You do not need to restructure your model to match it.
{% endif %}

```text
SK_T80U_Rollers
└─ SK_T80U
   └─ TankBody
      └─ Body
         ├─ LF_Wheel_00
         ├─ Suspension01_L
         │  └─ LM_Wheel_01
         ├─ Suspension02_L
         │  └─ LM_Wheel_02
         ├─ …
         ├─ LB_Wheel_07
         ├─ TopWheel01_L … TopWheel05_L
         └─ LM_Wheel_01_Virtual … LM_Wheel_06_Virtual
```

{% if page.lang == 'ru' %}
| Роль | Поля генератора | Результат |
| --- | --- | --- |
| Катки слева | Prefix `LM_Wheel_`, First Index `1`, Index Digits `2`, Suffix пустой | `LM_Wheel_01`, `LM_Wheel_02`… |
| Катки справа | Prefix `RM_Wheel_`, остальные правила те же | `RM_Wheel_01`… |
| Крайние колёса | Два точных имени, не префикс катков | `LF_Wheel_00` / `LB_Wheel_07` слева; `RF_Wheel_00` / `RB_Wheel_07` справа |
| Верхние ролики | Prefix `TopWheel`, First Index `1`, Digits `2`, Suffix `_L` или `_R` | `TopWheel01_L` |
| Физическое колесо Chaos в примере | `Wheel Setups → Bone Name`, не road-wheel prefix Solver | `LM_Wheel_01_Virtual` |

Буквы `L/R` и `M/F/B` — соглашение **примера**, не команды плагина.
Можно использовать другие имена. В Auto Detect номера должны идти подряд:
пропуск может оборвать найденный ряд. `Index Digits = 2` превращает 1 в 01,
а не задаёт число колёс. Суффикс добавляется **после** цифр.
{% else %}
| Role | Generator fields | Result |
| --- | --- | --- |
| Left road wheels | Prefix `LM_Wheel_`, First Index `1`, Index Digits `2`, empty Suffix | `LM_Wheel_01`, `LM_Wheel_02`… |
| Right road wheels | Prefix `RM_Wheel_`, same remaining rules | `RM_Wheel_01`… |
| End wheels | Two explicit names, not the road-wheel prefix | `LF_Wheel_00` / `LB_Wheel_07` left; `RF_Wheel_00` / `RB_Wheel_07` right |
| Top rollers | Prefix `TopWheel`, First Index `1`, Digits `2`, Suffix `_L` or `_R` | `TopWheel01_L` |
| This example's Chaos wheel | `Wheel Setups → Bone Name`, not Solver's road-wheel prefix | `LM_Wheel_01_Virtual` |

`L/R` and `M/F/B` are **example conventions**, not plugin commands.
Other names are valid. Auto Detect expects consecutive numbers; a gap can truncate
the matched sequence. `Index Digits = 2` formats 1 as 01, not a wheel count.
The suffix comes **after** the digits.
{% endif %}
