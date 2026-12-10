(() => {
  'use strict';
  const viewport = document.getElementById('viewport');
  const canvas = document.getElementById('canvas');
  const img = document.getElementById('shot');
  const svg = document.getElementById('annotations');
  const status = document.getElementById('status');
  const original = document.getElementById('original');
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
  function snapshotKey(params) {
    const id = params.get('id');
    return JSON.stringify([id, params.get('annotation') || id, params.get('lang') === 'en' ? 'en' : 'ru',
      ...['directed', 'numbered', 'highlighted', 'measured'].map(key => params.get(key) === '1')]);
  }
  async function load() {
    const params = new URLSearchParams(location.search);
    const response = await fetch(document.body.dataset.shotData);
    if (!response.ok) throw new Error('Не удалось загрузить описание снимка.');
    const registry = await response.json();
    const id = params.get('id');
    if (!Object.hasOwn(registry, id)) throw new Error('Снимок не найден. Вернитесь к странице документации.');
    shot = registry[id];
    const caption = shot[params.get('lang') === 'en' ? 'en' : 'ru'] || shot.ru || shot.en || {title: id, text: ''};
    const base = new URL(document.body.dataset.baseUrl, location.origin);
    const bakedIndex = document.body.dataset.bakedShotData;
    let imagePath = shot.image;
    if (bakedIndex) {
      const bakedResponse = await fetch(bakedIndex);
      if (!bakedResponse.ok) throw new Error('Не удалось загрузить индекс снимков.');
      const baked = await bakedResponse.json();
      imagePath = baked[snapshotKey(params)] || shot.image;
      original.textContent = 'PNG';
    }
    const source = new URL(imagePath.replace(/^\//, ''), base);
    if (source.origin !== location.origin) throw new Error('Недопустимый адрес снимка.');
    document.getElementById('shot-title').textContent = caption.title;
    document.title = `${caption.title} — Tread & Traverse`;
    document.getElementById('caption').textContent = caption.text;
    img.alt = caption.title;
    img.width = shot.width; img.height = shot.height; img.src = source.href;
  
    await img.decode();
    original.href = source.href; original.hidden = false;
    status.hidden = true; canvas.hidden = false; resize();
  }
  load().catch(error => { status.textContent = error.message; status.setAttribute('role', 'alert'); });
})();
