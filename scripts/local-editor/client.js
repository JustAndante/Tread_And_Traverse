(function () {
  'use strict';
  const script = document.currentScript;
  const article = document.querySelector('[data-doc-article]');
  if (!article || !script) return;
  const endpoint = script.dataset.prefix + '/__editor/';
  const token = script.dataset.token;
  const storageKey = 'documentation-draft:' + location.pathname;
  const ru = document.documentElement.lang.startsWith('ru');
  const words = ru ? {
    edit: 'Редактировать', save: 'Сохранить черновик', cancel: 'Отменить', bold: 'Жирный', italic: 'Курсив',
    link: 'Ссылка', undo: 'Отменить действие', redo: 'Вернуть действие', loading: 'Подключение редактора…',
    ready: 'Локальное редактирование', hint: 'Кликни текст или ячейку таблицы. Ctrl+S — сохранить.',
    saved: 'Черновик сохранён. Напиши в чате «дофинализируй мои правки».', saving: 'Сохранение…',
    recovered: 'Несохранённые правки восстановлены.', restored: 'Сохранённый черновик открыт.',
    stale: 'Есть черновик предыдущей версии. Попроси меня объединить правки в чате.',
    changed: 'Изменено блоков: ', url: 'Адрес ссылки', apply: 'Применить', close: 'Закрыть',
    select: 'Сначала выдели текст ссылки.', invalid: 'Укажи https://, http://, mailto: или адрес страницы.'
  } : {
    edit: 'Edit page', save: 'Save draft', cancel: 'Cancel', bold: 'Bold', italic: 'Italic', link: 'Link',
    undo: 'Undo', redo: 'Redo', loading: 'Connecting editor…', ready: 'Local page editor',
    hint: 'Click text or a table cell. Ctrl+S to save.', saved: 'Draft saved. Ask in chat to finalize your edits.',
    saving: 'Saving…', recovered: 'Unsaved edits restored.', restored: 'Saved draft opened.',
    stale: 'A draft of an earlier version exists. Ask in chat to merge it.', changed: 'Changed blocks: ',
    url: 'Link address', apply: 'Apply', close: 'Close', select: 'Select the link text first.',
    invalid: 'Use https://, http://, mailto: or a page address.'
  };
  const state = {document: null, blocks: [], active: false, saving: false, session: [], range: null, review:null};

  function safeHref(href) {
    try {
      const url = new URL(href, location.href);
      return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? href : null;
    } catch (_) { return null; }
  }

  function sanitize(html) {
    const input = document.createElement('template'); input.innerHTML = html;
    const output = document.createElement('div');
    function append(node, parent) {
      if (node.nodeType === Node.TEXT_NODE) { parent.append(document.createTextNode(node.textContent)); return; }
      if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,iframe,svg,img,object,video,audio,[data-search-ignore],.doc-permalink')) return;
      const tags = {B: 'strong', STRONG: 'strong', I: 'em', EM: 'em', CODE: 'code', A: 'a', BR: 'br', S: 's', STRIKE: 's'};
      const tag = tags[node.tagName];
      if (tag) {
        const element = document.createElement(tag);
        if (tag === 'a') {
          const href = safeHref(node.getAttribute('href') || '');
          if (href) element.setAttribute('href', href);
        }
        node.childNodes.forEach(child => append(child, element)); parent.append(element);
      } else {
        if (['DIV', 'P'].includes(node.tagName) && parent.childNodes.length && parent.lastChild.nodeName !== 'BR') parent.append(document.createElement('br'));
        node.childNodes.forEach(child => append(child, parent));
      }
    }
    input.content.childNodes.forEach(node => append(node, output));
    return output.innerHTML;
  }

  function plain(html) {
    const div = document.createElement('div'); div.innerHTML = html;
    div.querySelectorAll('br').forEach(br => br.replaceWith(document.createTextNode('\n')));
    return div.textContent;
  }

  function markdown(html, tag) {
    const div = document.createElement('div'); div.innerHTML = html;
    const escape = value => value.replace(/([\\*_\[\]`])/g, '\\$1');
    function visit(node) {
      if (node.nodeType === Node.TEXT_NODE) return escape(node.textContent);
      const content = Array.from(node.childNodes).map(visit).join('');
      if (node.nodeName === 'STRONG') return '**' + content + '**';
      if (node.nodeName === 'EM') return '*' + content + '*';
      if (node.nodeName === 'CODE') return '`' + node.textContent.replace(/`/g, '\\`') + '`';
      if (node.nodeName === 'A' && node.getAttribute('href')) return '[' + content + '](' + node.getAttribute('href') + ')';
      if (node.nodeName === 'BR') return '\n';
      return content;
    }
    const result = Array.from(div.childNodes).map(visit).join('');
    return ['TD', 'TH'].includes(tag) ? result.replace(/\|/g, '\\|') : result;
  }

  function domPath(element) {
    const parts = [];
    while (element && element !== article) {
      const siblings = Array.from(element.parentElement.children).filter(sibling => sibling.tagName === element.tagName);
      parts.unshift(element.tagName.toLowerCase() + ':' + siblings.indexOf(element));
      element = element.parentElement;
    }
    return parts.join('/');
  }

  function prepareBlocks() {
    const candidates = Array.from(article.querySelectorAll('h1,h2,h3,p,li,th,td,figcaption')).filter(element => {
      if (element.matches('.doc-breadcrumb') || element.closest('pre,.bp-mini-node,.bp-node-preview,[data-search-ignore]')) return false;
      if (element.matches('p') && element.closest('li,th,td,figcaption')) return false;
      if (element.matches('th,td') && element.querySelector('img,.bp-native-shot')) return false;
      if (!element.matches('li,figcaption') && element.querySelector('img,svg,figure')) return false;
      return element.textContent.trim().length > 0;
    }).map(element => ({element, location: domPath(element)}));
    candidates.forEach(({element, location: blockLocation}, index) => {
      const target = element.querySelector(':scope > .mobile-table-value') || element;
      const nodes = Array.from(target.childNodes).filter(node => node.nodeType !== Node.ELEMENT_NODE ||
        !node.matches('ul,ol,.doc-permalink,.mobile-table-label,[data-search-ignore],a[id]:not([href])'));
      if (!nodes.some(node => node.textContent.trim())) return;
      const wrapper = document.createElement('span');
      wrapper.className = 'local-editor-block'; wrapper.dataset.editBlock = 'block-' + index;
      target.insertBefore(wrapper, nodes[0]); nodes.forEach(node => wrapper.append(node));
      const originalHtml = wrapper.innerHTML;
      const canonical = sanitize(originalHtml);
      state.blocks.push({id: wrapper.dataset.editBlock, element: wrapper, tag: element.tagName,
        location: blockLocation, originalHtml, canonical, originalText: plain(canonical)});
    });
  }

  const panel = document.createElement('aside');
  panel.className = 'local-editor'; panel.dataset.searchIgnore = ''; panel.setAttribute('aria-label', words.ready);
  const status = document.createElement('span'); status.className = 'local-editor__status'; status.setAttribute('role', 'status');
  const tools = document.createElement('div'); tools.className = 'local-editor__tools'; tools.hidden = true;
  function button(label, action, className) {
    const element = document.createElement('button'); element.type = 'button'; element.textContent = label;
    element.title = label; element.className = className || ''; element.addEventListener('click', action); return element;
  }
  const edit = button(words.edit, start, 'local-editor__primary'); edit.disabled = true;
  const save = button(words.save, saveDraft, 'local-editor__primary');
  const cancel = button(words.cancel, cancelEditing);
  const actions = document.createElement('div'); actions.className = 'local-editor__actions'; actions.hidden = true;
  for (const [label, command, symbol] of [[words.bold, 'bold', 'B'], [words.italic, 'italic', 'I'], [words.undo, 'undo', '↶'], [words.redo, 'redo', '↷']]) {
    const control = button(symbol, () => format(command)); control.title = label; control.setAttribute('aria-label', label);
    control.addEventListener('mousedown', event => event.preventDefault()); tools.append(control);
  }
  const linkButton = button(words.link, openLink); linkButton.addEventListener('mousedown', event => event.preventDefault()); tools.append(linkButton);
  actions.append(save, cancel); panel.append(tools, status, edit, actions); document.body.append(panel);
  const dialog = document.createElement('dialog'); dialog.className = 'local-editor__dialog';
  const linkForm = document.createElement('form'); linkForm.method = 'dialog';
  const label = document.createElement('label'); label.textContent = words.url;
  const urlInput = document.createElement('input'); urlInput.type = 'text'; urlInput.placeholder = 'https://…'; urlInput.required = true;
  const linkApply = button(words.apply, applyLink, 'local-editor__primary');
  const linkClose = button(words.close, () => dialog.close()); label.append(urlInput);
  linkForm.append(label, linkApply, linkClose); dialog.append(linkForm); document.body.append(dialog);

  function message(text, error) { status.textContent = text; panel.classList.toggle('local-editor--error', !!error); }
  function collect() {
    return state.blocks.flatMap(block => {
      const editedHtml = sanitize(block.element.innerHTML);
      if (editedHtml === block.canonical) return [];
      return [{id: block.id, tag: block.tag, location: block.location, originalHtml: block.originalHtml,
        editedHtml, originalText: block.originalText, editedText: plain(editedHtml), suggestedMarkdown: markdown(editedHtml, block.tag)}];
    });
  }
  function dirty() { return state.blocks.some((block, i) => block.element.innerHTML !== state.session[i]); }
  function remember() {
    if (!state.active) return;
    const edits = collect();
    try { localStorage.setItem(storageKey, JSON.stringify({sourceHash: state.document.sourceHash, renderedHash: state.document.renderedHash, revision: state.document.draft?.revision || null, edits})); } catch (_) {}
    state.blocks.forEach(block => block.element.classList.toggle('local-editor-block--changed', sanitize(block.element.innerHTML) !== block.canonical));
    message(words.changed + edits.length + '. ' + words.hint);
  }
  function apply(edits) {
    for (const value of edits) {
      const block = state.blocks.find(block => block.id === value.id && block.originalText === value.originalText);
      if (!block) continue;
      block.element.innerHTML = sanitize(value.editedHtml);
      block.element.classList.add('local-editor-block--changed');
    }
  }
  function setEditing(active) {
    state.active = active; document.body.classList.toggle('is-local-editing', active);
    tools.hidden = actions.hidden = !active; edit.hidden = active;
    for (const block of state.blocks) {
      block.element.contentEditable = active ? 'true' : 'false';
      block.element.spellcheck = active;
      if (active) { block.element.setAttribute('role', 'textbox'); block.element.setAttribute('aria-multiline', 'true'); }
      else { block.element.removeAttribute('role'); block.element.removeAttribute('aria-multiline'); }
    }
  }
  function start() {
    if (!state.document || state.active) return;
    state.review?.beforeEdit();
    state.session = state.blocks.map(block => block.element.innerHTML);
    setEditing(true); message(words.hint);
  }
  function cancelEditing() {
    if (state.saving) return;
    state.blocks.forEach((block, i) => { block.element.innerHTML = state.session[i]; });
    setEditing(false); localStorage.removeItem(storageKey);
    message(state.document.draft?.edits.length ? words.restored : words.ready);
    state.review?.afterEdit();
  }
  function selectionBlock() {
    const selection = getSelection();
    const node = selection.anchorNode;
    const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
    return element?.closest('.local-editor-block[contenteditable="true"]');
  }
  function format(command, value) {
    if (!state.active || !selectionBlock()) return;
    document.execCommand(command, false, value || null); remember();
  }
  function openLink() {
    if (!state.active || !selectionBlock() || getSelection().isCollapsed) { message(words.select); return; }
    state.range = getSelection().getRangeAt(0).cloneRange();
    urlInput.value = ''; dialog.showModal(); urlInput.focus();
  }
  function applyLink(event) {
    event.preventDefault(); const href = safeHref(urlInput.value.trim());
    if (!href || !urlInput.value.trim()) { urlInput.setCustomValidity(words.invalid); urlInput.reportValidity(); return; }
    urlInput.setCustomValidity(''); dialog.close();
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(state.range);
    format('createLink', href);
  }
  urlInput.addEventListener('input', () => urlInput.setCustomValidity(''));
  linkForm.addEventListener('submit', applyLink);
  async function saveDraft() {
    if (!state.active || state.saving) return;
    state.saving = true; save.disabled = cancel.disabled = true; message(words.saving);
    try {
      const edits = collect();
      const response = await fetch(endpoint + 'draft', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Local-Editor-Token': token},
        body: JSON.stringify({page: location.pathname, sourceHash: state.document.sourceHash, renderedHash: state.document.renderedHash,
          revision: state.document.draft?.revision || null, title: article.querySelector('h1')?.textContent || document.title, edits})});
      const result = await response.json(); if (!response.ok) throw new Error(result.error);
      state.document.draft = {revision: result.revision, savedAt: result.savedAt, edits};
      state.session = state.blocks.map(block => block.element.innerHTML);
      setEditing(false); localStorage.removeItem(storageKey); message(words.saved);
      state.review?.afterEdit();
    } catch (error) { message(error.message, true); }
    finally { state.saving = false; save.disabled = cancel.disabled = false; }
  }

  article.addEventListener('input', event => { if (event.target.closest('.local-editor-block')) remember(); });
  article.addEventListener('click', event => { if (state.active && event.target.closest('.local-editor-block a')) event.preventDefault(); });
  article.addEventListener('paste', event => {
    if (!state.active || !event.target.closest('.local-editor-block')) return;
    event.preventDefault(); document.execCommand('insertText', false, event.clipboardData.getData('text/plain')); remember();
  });
  article.addEventListener('keydown', event => {
    if (state.active && event.key === 'Enter' && event.target.closest('.local-editor-block')) {
      event.preventDefault(); document.execCommand('insertLineBreak'); remember();
    }
  });
  document.addEventListener('keydown', event => {
    if (state.active && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); saveDraft(); }
  });
  window.addEventListener('beforeunload', event => { if (state.active && dirty()) { event.preventDefault(); event.returnValue = ''; } });

  async function initialize() {
    message(words.loading);
    try {
      const response = await fetch(endpoint + 'document?page=' + encodeURIComponent(location.pathname));
      const result = await response.json(); if (!response.ok) throw new Error(result.error);
      state.document = result; prepareBlocks(); edit.disabled = false;
      const draft = result.draft;
      if (draft && draft.sourceHash === result.sourceHash && draft.renderedHash === result.renderedHash) { apply(draft.edits); message(words.restored); }
      else message(draft ? words.stale : words.ready);
      try {
        const recovery = JSON.parse(localStorage.getItem(storageKey));
        if (recovery && recovery.sourceHash === result.sourceHash && recovery.renderedHash === result.renderedHash && recovery.revision === (draft?.revision || null)) {
          state.session = state.blocks.map(block => block.element.innerHTML); apply(recovery.edits); setEditing(true); message(words.recovered);
        }
      } catch (_) {}
      state.review=window.createDocumentationReview?.({article,panel,review:result.review,ru,initialEditing:state.active,
        protectedRoots:()=>state.blocks.filter(block=>sanitize(block.element.innerHTML)!==block.canonical).map(block=>block.element)});
    } catch (error) { message(error.message, true); }
  }
  initialize();
}());
