(() => {
  'use strict';
  const viewport = document.getElementById('viewport');
  const canvas = document.getElementById('canvas');
  const img = document.getElementById('shot');
  const svg = document.getElementById('annotations');
  const status = document.getElementById('status');
  const fit = document.getElementById('fit');
  const actual = document.getElementById('actual');
  let shot, fitted = true;
  function resize() {
    if (!shot) return;
    const style = getComputedStyle(viewport);
    const w = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const h = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const scale = fitted ? Math.max(.01, Math.min(1, w / shot.width, h / shot.height)) : 1;
    canvas.style.width = `${shot.width * scale}px`;
    canvas.style.height = `${shot.height * scale}px`;
    fit.setAttribute('aria-pressed', String(fitted));
    actual.setAttribute('aria-pressed', String(!fitted));
  }
  function mode(value) { fitted = value; resize(); viewport.scrollTo(0, 0); }
  fit.addEventListener('click', () => mode(true));
  actual.addEventListener('click', () => mode(false));
  new ResizeObserver(resize).observe(viewport);
  function shape(tag, attrs, label) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (label != null) node.textContent = String(label);
    svg.append(node);
  }
  async function load() {
    const params = new URLSearchParams(location.search);
    const response = await fetch(document.body.dataset.shotData);
    if (!response.ok) throw new Error('Не удалось загрузить описание снимка.');
    const registry = await response.json();
    const id = params.get('id');
    if (!Object.hasOwn(registry, id)) throw new Error('Снимок не найден. Вернитесь к странице документации.');
    shot = registry[id];
    const caption = shot[params.get('lang') === 'en' ? 'en' : 'ru'];
    const base = new URL(document.body.dataset.baseUrl, location.origin);
    const source = new URL(shot.image.replace(/^\//, ''), base);
    if (source.origin !== location.origin) throw new Error('Недопустимый адрес снимка.');
    document.getElementById('shot-title').textContent = caption.title;
    document.title = `${caption.title} — Tread & Traverse`;
    document.getElementById('caption').textContent = caption.text;
    img.alt = caption.title;
    img.width = shot.width; img.height = shot.height; img.src = source.href;
    svg.setAttribute('viewBox', `0 0 ${shot.width} ${shot.height}`);
    if (params.get('directed') === '1') {
      const directionResponse = await fetch(document.body.dataset.shotDirections);
      if (!directionResponse.ok) throw new Error('Не удалось загрузить пометки снимка.');
      const directions = (await directionResponse.json())[id];
      svg.classList.add('shot-directions');
      for (const [x1,y1,x2,y2] of directions?.arrows || []) {
        shape('line', {class: 'shot-direction', x1,y1,x2,y2});
        const angle = Math.atan2(y2-y1,x2-x1), length = 18, spread = .5;
        shape('polyline', {class: 'shot-direction', points: `${x2-length*Math.cos(angle-spread)},${y2-length*Math.sin(angle-spread)} ${x2},${y2} ${x2-length*Math.cos(angle+spread)},${y2-length*Math.sin(angle+spread)}`});
      }
      for (const [x1,y1,x2,y2] of directions?.underlines || []) shape('line', {class: 'shot-direction', x1,y1,x2,y2});
    }
    if (params.get('highlighted') === '1') for (const mark of shot.highlights || []) {
      shape('rect', {x: mark.x * shot.width / 100, y: mark.y * shot.height / 100,
        width: mark.width * shot.width / 100, height: mark.height * shot.height / 100, rx: 5});
    }
    if (params.get('numbered') === '1') (shot.callouts || []).forEach((mark, index) => {
      const x = mark.x * shot.width / 100, y = mark.y * shot.height / 100;
      shape('circle', {cx: x, cy: y, r: 20});
      shape('text', {x, y}, mark.number ?? index + 1);
    });
    if (params.get('measured') === '1') for (const mark of shot.measurements || []) {
      const common = {class: 'shot-measurement', style: `--measure-color: ${mark.color}`};
      shape('line', {...common, x1: mark.x1, y1: mark.y1, x2: mark.x2, y2: mark.y2});
      shape('polygon', {...common, points: mark.head});
      shape('polyline', {...common, class: 'shot-measurement shot-measurement__leader', points: mark.leader});
      shape('text', {...common, x: mark.label.center, y: mark.label.y + 28}, mark.label.text);
    }
    await img.decode();
    const original = document.getElementById('original');
    original.href = source.href; original.hidden = false;
    status.hidden = true; canvas.hidden = false; resize();
  }
  load().catch(error => { status.textContent = error.message; status.setAttribute('role', 'alert'); });
})();
