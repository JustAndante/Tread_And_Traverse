(() => {
  'use strict';
  const mount = document.querySelector('[data-track-parameter-hints]');
  if (!mount) return;

  const english = document.documentElement.lang === 'en';
  const en = {
    'Окружности катков из Draw Wheel Guide Circles': 'Wheel circles from Draw Wheel Guide Circles',
    'Фиолетовые окружности — расчётные радиусы нижних опорных катков.': 'Purple circles show the road wheel radii used by Solver.',
    'Малые фиолетовые окружности вверху — радиусы поддерживающих роликов.': 'Small purple circles at the top show the return roller radii.',
    'Фиолетовая окружность слева — расчётный радиус переднего концевого катка.': 'The purple circle on the left shows the front end wheel radius used by Solver.',
    'Фиолетовая окружность справа — расчётный радиус заднего концевого катка.': 'The purple circle on the right shows the rear end wheel radius used by Solver.',
    'Вид катка в Unreal Engine с разметкой исходной дуги': 'Wheel in Unreal Engine with the reference arc marked',
    'Передний каток. 170° между концами исходной дуги.': 'Front wheel: 170° between the ends of the reference arc.',
    'Передний каток. Поворот исходной дуги на +10° от горизонтального радиуса.': 'Front wheel: the reference arc is rotated +10° from the horizontal radius.',
    'Задний каток. 170° между концами исходной дуги.': 'Rear wheel: 170° between the ends of the reference arc.',
    'Задний каток. Поворот исходной дуги на +10° от горизонтального радиуса.': 'Rear wheel: the reference arc is rotated +10° from the horizontal radius.',
    'Кадр Unreal Engine со схемой вертикальной трассировки': 'Vertical trace dimensions over an Unreal Engine capture',
    'Поперечные сечения из Draw Solved Track Loop': 'Contact cross-sections from Draw Solved Track Loop',
    'Голубая поперечина — расстояние между центрами крайних проб.': 'The cyan crossbar spans the centers of the outermost probes.',
    'Оранжевые окружности — сечения сферических проб. Их радиус задаёт Ground Trace Radius.': 'The orange circles are cross-sections of the sphere sweeps. Ground Trace Radius sets their radius.',
    '1 — внутренний край, 2 — центр, 3 — внешний край. Это три пробы одного сечения.': 'One cross-section has three probes: 1 at the inner edge, 2 in the center, 3 at the outer edge.',
    'Два прогона на стенде Unreal. Точки отмечают границы сегмента; справа — добавка к его базовой длине.': 'Two runs on an Unreal test stand. The dots mark one segment’s endpoints; the number on the right is the extra length added to its base length.',
    'Вывешенная гусеница целиком, вид сбоку в Unreal Engine': 'Side view of a suspended track in Unreal Engine',
    'Расчётные расстояния вокруг катка': 'Solver distances around a wheel',
    'Голубой пунктир — граница с зазором.': 'The dashed cyan line marks the clearance boundary.',
    'Голубой пунктир — край допуска.': 'The dashed cyan line marks the tolerance boundary.',
    'Положение касательной на нижней ветви Panzer IV': 'Tangent position on the Panzer IV lower run',
    'Касательная под внутренним опорным катком. В Cheap Remote значение задаёт её длину.': 'Tangent under an inner road wheel. In Cheap Remote, the setting scales its length.',
    'Касательная на переходе от крайнего опорного катка к концевой дуге. В Cheap Remote значение задаёт её длину.': 'Tangent in the transition from the outermost road wheel to the end arc. In Cheap Remote, the setting scales its length.',
    'Размещение звеньев и соединителей в Unreal Engine': 'Link and connector placement in Unreal Engine',
    'Spline Rotation и Planar Track: те же звенья на одном сплайне в Unreal Engine': 'Spline Rotation and Planar Track: the same links and spline in Unreal Engine',
    'Превью Static Mesh в Unreal Engine': 'Static Mesh preview in Unreal Engine',
    'Прокрутка звеньев и соединителей в Play': 'Link and connector motion in Play',
    '4,6 см': '4.6 cm',
    'Поворот дуги': 'Arc rotation',
    'Угол обхвата': 'Wrap angle',
    'Старт': 'Start',
    'Исходная точка': 'Original point',
    'Конец': 'End',
    'Высота старта': 'Start height',
    'Глубина поиска': 'Search depth',
    'лимит': 'cap',
    'Схема на стенде Unreal: предел дополнительного провиса измеряется по вертикали вниз от расчётного контура.': 'Unreal test stand diagram: the extra sag limit is measured vertically down from the calculated loop.',
    'Расчётный контур': 'Solved loop',
    'Предел провиса': 'Sag limit',
    'Провис свободного пролёта: вертикальная отметка от прямой между опорами до середины пролёта.': 'Unsupported span sag: vertical distance from the line between the supports to the midpoint of the span.',
    'Зазор': 'Clearance',
    'Допуск': 'Tolerance',
    'От окружности катка': 'From the wheel circle',
    'К переходу': 'Toward the transition',
    'Под опорным катком': 'Below a road wheel',
    'Две точки на равном расстоянии вдоль сплайна от центра звена. Стрелка на звене параллельна прямой между этими точками.': 'Two points at equal distances along the spline from the link center. The arrow on the link is parallel to the line between those points.',
  };
  const local = text => english ? (en[text] ?? text) : text;

  const groups = [
    ['wheel-radii', 'Окружности катков из Draw Wheel Guide Circles', {
      'road-wheel-contact-radius': 'Фиолетовые окружности — расчётные радиусы нижних опорных катков.',
      'top-roller-contact-radius': 'Малые фиолетовые окружности вверху — радиусы поддерживающих роликов.',
      'front-end-wheel-wrap-radius': 'Фиолетовая окружность слева — расчётный радиус переднего концевого катка.',
      'rear-drive-wheel-wrap-radius': 'Фиолетовая окружность справа — расчётный радиус заднего концевого катка.',
    }],
    ['end-wrap', 'Вид катка в Unreal Engine с разметкой исходной дуги', {
      'end-wheel-wrap-arc': 'Передний каток. 170° между концами исходной дуги.',
      'end-wheel-wrap-angle-offset': 'Передний каток. Поворот исходной дуги на +10° от горизонтального радиуса.',
      'rear-end-wheel-wrap-arc': 'Задний каток. 170° между концами исходной дуги.',
      'rear-end-wheel-wrap-angle-offset': 'Задний каток. Поворот исходной дуги на +10° от горизонтального радиуса.',
    }],
    ['trace-path', 'Кадр Unreal Engine со схемой вертикальной трассировки', {
      'ground-trace-length': '',
      'ground-trace-start-height': '',
    }],
    ['contact-overlay', 'Поперечные сечения из Draw Solved Track Loop', {
      'track-contact-width': 'Голубая поперечина — расстояние между центрами крайних проб.',
      'ground-contact-offset': '',
      'ground-trace-radius': 'Оранжевые окружности — сечения сферических проб. Их радиус задаёт Ground Trace Radius.',
      'auto-trace-fan-count': '1 — внутренний край, 2 — центр, 3 — внешний край. Это три пробы одного сечения.',
    }],
    ['segment', 'Два прогона на стенде Unreal. Точки отмечают границы сегмента; справа — добавка к его базовой длине.', {
      'per-segment-slack-ratio': '',
      'max-slack-per-segment': '',
    }],
    ['sag', 'Вывешенная гусеница целиком, вид сбоку в Unreal Engine', {
      'maximum-extra-sag': '',
      'unsupported-span-sag-ratio': '',
    }],
    ['wheel-guides', 'Расчётные расстояния вокруг катка', {
      'wheel-clearance': 'Голубой пунктир — граница с зазором.',
      'wheel-surface-following': '',
      'wheel-surface-guide-band': 'Голубой пунктир — край допуска.',
    }],
    ['tangent', 'Положение касательной на нижней ветви Panzer IV', {
      'lower-shoe-tangent-scale': 'Касательная под внутренним опорным катком. В Cheap Remote значение задаёт её длину.',
      'lower-transition-tangent-scale': 'Касательная на переходе от крайнего опорного катка к концевой дуге. В Cheap Remote значение задаёт её длину.',
    }],
    ['builder-spacing', 'Размещение звеньев и соединителей в Unreal Engine', {
      'target-link-spacing': '',
      'open-spline-start-padding': '',
      'open-spline-end-padding': '',
      'closed-loop-seam-padding': '',
      'connector-seam-padding': '',
      'planar-tangent-sample-distance': '',
      'connector-distance-offset': '',
    }],
    ['builder-orientation', 'Spline Rotation и Planar Track: те же звенья на одном сплайне в Unreal Engine', {
      'orientation-mode': '',
    }],
    ['builder-mesh', 'Превью Static Mesh в Unreal Engine', {
      'track-link-mesh': 'SM_Track',
      'connector-mesh': 'SM_Connector',
    }],
    ['builder-motion', 'Прокрутка звеньев и соединителей в Play', {
      'animate-from-track-speed': '',
      'track-speed': '',
    }],
  ];

  const panel = document.createElement('div');
  panel.id = 'track-parameter-hint-panel';
  panel.className = 'track-parameter-hint-panel';
  if (document.getElementById('quality-selection')) panel.classList.add('track-parameter-hint-panel--solver');
  panel.hidden = true;
  const native = typeof panel.showPopover === 'function';
  if (native) panel.popover = 'manual';
  const video = document.createElement('video');
  video.controls = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.hidden = true;
  const photo = document.createElement('div');
  photo.className = 'track-parameter-hint-photo';
  photo.hidden = true;
  const caption = document.createElement('p');
  caption.id = 'track-parameter-hint-caption';
  panel.append(photo, video, caption);
  document.body.append(panel);

  const assetBase = new URL(mount.dataset.trackParameterHints, document.baseURI);
  const baked = {"ru":{"road-wheel-contact-radius":"/assets/images/baked/225928a7b5662574bc4ba160.png","top-roller-contact-radius":"/assets/images/baked/981f21c3f717daf8bcb72de0.png","front-end-wheel-wrap-radius":"/assets/images/baked/bdc68e3d787f425b3e8fea80.png","rear-drive-wheel-wrap-radius":"/assets/images/baked/9ccb42b84afdab189dfb11f0.png","end-wheel-wrap-arc":"/assets/images/baked/c1121db7eea48640c34e24de.png","end-wheel-wrap-angle-offset":"/assets/images/baked/6c400c2d6f34b0babc82c317.png","rear-end-wheel-wrap-arc":"/assets/images/baked/9698740614daedafe085462f.png","rear-end-wheel-wrap-angle-offset":"/assets/images/baked/d80a53af9f25422e811963ba.png","ground-trace-length":"/assets/images/baked/6f2bdb682326e32ea5c606f6.png","ground-trace-start-height":"/assets/images/baked/1a58e8296738a116b52b39e0.png","track-contact-width":"/assets/images/baked/2ebbebaa3a71fcae5bd5daa7.png","ground-contact-offset":"/assets/images/baked/e8326c04e90be08e5a7a2a06.png","ground-trace-radius":"/assets/images/baked/2ebbebaa3a71fcae5bd5daa7.png","auto-trace-fan-count":"/assets/images/baked/d7ffd01d6f0dfdcc0a5fdd88.png","per-segment-slack-ratio":"/assets/images/baked/5f673079d83336f435d60d62.png","max-slack-per-segment":"/assets/images/baked/226c66386bd3267d9baa333b.png","maximum-extra-sag":"/assets/images/baked/7fae515de856439ebb3ac9e6.png","unsupported-span-sag-ratio":"/assets/images/baked/8791d64e19df5dca69c2adc8.png","wheel-clearance":"/assets/images/baked/93179573f563c5a7916a270f.png","wheel-surface-following":"/assets/images/baked/feacdf35133f1eeb7c33b9fb.png","wheel-surface-guide-band":"/assets/images/baked/8e3ab5ce6b6e038801bc5ad6.png","lower-shoe-tangent-scale":"/assets/images/baked/8dde78fbc69d98c7971eab91.png","lower-transition-tangent-scale":"/assets/images/baked/c402fecd6c79f6ed69865e48.png","target-link-spacing":"/assets/images/baked/d21425f4809d17edc45f0fb8.png","open-spline-start-padding":"/assets/images/baked/6b2589f3582d150a4c3d3088.png","open-spline-end-padding":"/assets/images/baked/91b90919dc2f7ffb432f72d1.png","closed-loop-seam-padding":"/assets/images/baked/72a31c44240bd078373503b3.png","connector-seam-padding":"/assets/images/baked/e46fa712577aaf0af954f2b4.png","planar-tangent-sample-distance":"/assets/images/baked/52228c998fca45c5139d51ce.png","connector-distance-offset":"/assets/images/baked/59b72edc510a4f1878a721ad.png","orientation-mode":"/assets/images/baked/b9290e816e7740ce9bcabf5e.png","track-link-mesh":"/assets/images/baked/b429ac0a3a9138c0ff70ac08.png","connector-mesh":"/assets/images/baked/dac05ac585c482eff0ef5823.png"},"en":{"road-wheel-contact-radius":"/assets/images/baked/225928a7b5662574bc4ba160.png","top-roller-contact-radius":"/assets/images/baked/981f21c3f717daf8bcb72de0.png","front-end-wheel-wrap-radius":"/assets/images/baked/bdc68e3d787f425b3e8fea80.png","rear-drive-wheel-wrap-radius":"/assets/images/baked/9ccb42b84afdab189dfb11f0.png","end-wheel-wrap-arc":"/assets/images/baked/c56bde9ff2b5e5a707c7d84c.png","end-wheel-wrap-angle-offset":"/assets/images/baked/b81b19d819b6d8ea0b6fa637.png","rear-end-wheel-wrap-arc":"/assets/images/baked/fe7228c1b7d952d9501a83ce.png","rear-end-wheel-wrap-angle-offset":"/assets/images/baked/3963ad47e50686c78f7e7b0d.png","ground-trace-length":"/assets/images/baked/84ed9b95d1970dd9479149ee.png","ground-trace-start-height":"/assets/images/baked/cdd0b38996eacf7203d546f2.png","track-contact-width":"/assets/images/baked/2ebbebaa3a71fcae5bd5daa7.png","ground-contact-offset":"/assets/images/baked/0c622f1e6791dfc76c223853.png","ground-trace-radius":"/assets/images/baked/2ebbebaa3a71fcae5bd5daa7.png","auto-trace-fan-count":"/assets/images/baked/d7ffd01d6f0dfdcc0a5fdd88.png","per-segment-slack-ratio":"/assets/images/baked/8f30852d283d358ea40709bb.png","max-slack-per-segment":"/assets/images/baked/0914c1de1c1daa84a4d5f81d.png","maximum-extra-sag":"/assets/images/baked/670c27b8e0105202fd629805.png","unsupported-span-sag-ratio":"/assets/images/baked/8791d64e19df5dca69c2adc8.png","wheel-clearance":"/assets/images/baked/e6b796bcc09942b72b8d2cd4.png","wheel-surface-following":"/assets/images/baked/feacdf35133f1eeb7c33b9fb.png","wheel-surface-guide-band":"/assets/images/baked/185456ac77f700e5864fb926.png","lower-shoe-tangent-scale":"/assets/images/baked/ff1fdf0bb7e20a6636dae142.png","lower-transition-tangent-scale":"/assets/images/baked/53687098e56ad12351759809.png","target-link-spacing":"/assets/images/baked/d21425f4809d17edc45f0fb8.png","open-spline-start-padding":"/assets/images/baked/6b2589f3582d150a4c3d3088.png","open-spline-end-padding":"/assets/images/baked/91b90919dc2f7ffb432f72d1.png","closed-loop-seam-padding":"/assets/images/baked/72a31c44240bd078373503b3.png","connector-seam-padding":"/assets/images/baked/e46fa712577aaf0af954f2b4.png","planar-tangent-sample-distance":"/assets/images/baked/52228c998fca45c5139d51ce.png","connector-distance-offset":"/assets/images/baked/59b72edc510a4f1878a721ad.png","orientation-mode":"/assets/images/baked/b9290e816e7740ce9bcabf5e.png","track-link-mesh":"/assets/images/baked/b429ac0a3a9138c0ff70ac08.png","connector-mesh":"/assets/images/baked/dac05ac585c482eff0ef5823.png"}};
  function hintArt(file, id, alt) {
    const img = document.createElement("img");
    img.src = "/Tread_And_Traverse" + baked[english ? "en" : "ru"][id];
    img.alt = local(alt); img.decoding = "async";
    return img;
  }

  let owner = null, pinned = false, timer, frame;
  function place() {
    if (!owner) return;
    const trigger = owner.getBoundingClientRect(), bounds = panel.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const gap = 7, margin = 8;
    const x = Math.max(margin, Math.min(trigger.left, vw - bounds.width - margin));
    const below = trigger.bottom + gap;
    const y = below + bounds.height <= vh - margin ? below :
      Math.max(margin, trigger.top - gap - bounds.height);
    panel.style.left = x + 'px';
    panel.style.top = y + 'px';
  }
  function schedulePlace() {
    if (!owner) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!owner) return;
      const rect = owner.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > document.documentElement.clientHeight || !owner.isConnected) close();
      else place();
    });
  }
  function close() {
    if (!owner) return;
    clearTimeout(timer);
    owner.setAttribute('aria-expanded', 'false');
    owner.removeAttribute('aria-describedby');
    if (native && panel.matches(':popover-open')) panel.hidePopover();
    if (!video.paused) video.pause();
    panel.hidden = true;
    owner = null;
    pinned = false;
  }
  function open(button, id, file, alt, text, pin = false) {
    clearTimeout(timer);
    if (owner === button) { pinned = pinned || pin; return; }
    close();
    owner = button;
    pinned = pin;
    const drawn = file !== 'builder-motion';
    video.hidden = drawn;
    photo.hidden = !drawn;
    photo.replaceChildren();
    if (drawn) {
      photo.append(hintArt(file, id, alt));
    } else {
      video.setAttribute('aria-label', local(alt));
      if (!video.src) {
        video.poster = new URL('../../unreal/standalone-builder-connected.png', assetBase).href;
        video.src = new URL('../../../videos/standalone-builder-connected.webm', assetBase).href;
      }
    }
    caption.textContent = local(text);
    caption.hidden = !text;
    panel.hidden = false;
    if (native) panel.showPopover();
    button.setAttribute('aria-expanded', 'true');
    if(text) button.setAttribute('aria-describedby', caption.id);
    place();
  }
  function leave() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (owner && !pinned && document.activeElement !== owner && !panel.matches(':hover') &&
          !owner.matches(':hover')) close();
    }, 180);
  }
  video.addEventListener('loadedmetadata', schedulePlace);
  panel.addEventListener('pointerenter', () => clearTimeout(timer));
  panel.addEventListener('pointerleave', leave);
  window.addEventListener('resize', schedulePlace);
  window.addEventListener('scroll', schedulePlace, {capture: true, passive: true});
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && owner) {
      event.preventDefault();
      close();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (owner && !owner.contains(event.target) && !panel.contains(event.target)) close();
  });

  for (const [file, alt, rows] of groups) for (const [id, note] of Object.entries(rows)) {
    const name = document.getElementById(id)?.closest('td')?.querySelector('code');
    if (!name) continue;
    const wrap = document.createElement('span');
    wrap.className = 'track-parameter-hint';
    wrap.dataset.hintParameter = id;
    wrap.setAttribute('data-search-ignore', '');
    wrap.contentEditable = 'false';
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', (english ? 'Illustration: ' : 'Подсказка: ') + name.textContent);
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', 'false');
    // A media element inside a table cell would make the local editor skip the
    // cell, shifting its persistent draft block IDs. Keep this icon CSS-only.
    const icon = document.createElement('span');
    icon.className = 'track-parameter-hint-icon';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !pinned) open(button, id, file, alt, note);
    });
    button.addEventListener('pointerleave', leave);
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) open(button, id, file, alt, note);
    });
    button.addEventListener('blur', leave);
    button.addEventListener('click', () => {
      if (owner === button && pinned) close();
      else open(button, id, file, alt, note, true);
    });
    wrap.append(button);
    (name.closest('.local-editor-block') || name).after(wrap);
  }
})();
