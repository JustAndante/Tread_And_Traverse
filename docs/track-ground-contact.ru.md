---
layout: default
lang: ru
page_kind: reference
title: "Track — Контакт с поверхностью"
description: "Настройка трассировки и фильтрации поверхности гусеницы"
product: track
doc_section: ground-contact
---

<p class="doc-breadcrumb">Сборка гусеницы · Шаг 2 из 3</p>

# Контакт с поверхностью

<div class="task-outcome" markdown="1">
**Результат:** Гусеница реагирует на землю, но не принимает корпус машины за поверхность.
</div>

## Что потребуется {#prerequisites}

Правильный контур по колёсам и ровная тестовая поверхность с настроенной collision.
[Форма по колёсам]({{ '/docs/track-wheel-shape.ru.html' | relative_url }}).

Это настройка автоматического Solver. Ручной сплайн без Solver не получает
контакт с землёй от этих полей; его формой управляет ваша логика.


<figure class="doc-figure">
  <img src="{{ '/assets/images/track/ground-contact.svg' | relative_url }}" alt="Центральные и боковые probes нижней ветви ищут World Static">
  <figcaption>Одна ширина контакта управляет областью поиска под башмаком; фильтр определяет допустимые поверхности.</figcaption>
</figure>

## Безопасная база

1. Оставьте `Surface Query Mode = World Static Only`.
2. Проверьте, что коллизия земли имеет тип `WorldStatic`. Список
   `Surface Object Types` используется только в другом режиме — `Object Types`.
3. Начните с ровной поверхности.
4. Затем проверьте мелкие неровности и только после этого острые переходы.

## Ширина и смещение

- `Track Contact Width` — полная ширина проверки под гусеницей, в сантиметрах.
  Ориентируйтесь на ширину башмака; 0 оставляет только центральную проверку.
- `Ground Contact Offset` поднимает контур над найденной поверхностью с учётом
  толщины башмака. Не исправляйте им неверные радиусы колёс.

{% include unreal-shot.html id='t80-track-ground' %}

## Результат

- гусеница реагирует на пол, но не на корпус и оружие машины;
- на ровной поверхности нет переключения между конкурирующими hits;
- на мелкой неровности контур меняется плавно;
- после отрыва колеса прежний hit не удерживает гусеницу.

Полный список полей: [Surface Tracing]({{ '/docs/track-settings-reference.ru.html#surface-tracing' | relative_url }}).

## Если не работает {#troubleshooting}

Сначала воспроизведите проблему на ровной площадке и проверьте фильтр поверхности.
[Диагностика по симптомам]({{ '/docs/track-troubleshooting.ru.html' | relative_url }}).

<div class="page-nav" markdown="1">
[← Форма по колёсам]({{ '/docs/track-wheel-shape.ru.html' | relative_url }})
[Далее: звенья и движение →]({{ '/docs/track-links-motion.ru.html' | relative_url }})
</div>

