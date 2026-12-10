/* Reader navigation and plugin-scoped search. No runtime/plugin API logic. */
(function () {
  "use strict";
  var article = document.querySelector("[data-doc-article]");
  if (!article) return;
  function followMovedPawnSection() {
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return false; }
    var moved = id && document.getElementById(id);
    if (!moved || !moved.hasAttribute("data-pawn-chapter-target"))
      moved = article.querySelector("[data-pawn-chapter-default][data-pawn-chapter-target]");
    if (!moved) return false;
    var destination = new URL(moved.href, location.href);
    if (destination.origin !== location.origin) return false;
    location.replace(destination.href);
    return true;
  }
  if (followMovedPawnSection()) return;
  window.addEventListener("hashchange", followMovedPawnSection);
  document.documentElement.classList.add("has-doc-navigation");
  var ru = document.documentElement.lang.indexOf("ru") === 0;
  var outline = document.querySelector("[data-doc-outline]");
  var outlinePanel = document.querySelector("[data-doc-sidebar]");
  var productPanel = document.querySelector("[data-product-sidebar]");
  var productSidebar = article.closest(".docs-reader") && document.querySelector(".docs-reader .product-sidebar");
  var footer = document.querySelector(".site-footer");
  function updateSidebarFooter() {
    if (!productSidebar || !footer) return;
    // Preserve the fixed menu's height. Its lower edge follows the footer upward
    // instead of shrinking the menu or letting it cover footer links.
    var overlap = getComputedStyle(productSidebar).position === "fixed"
      ? Math.max(0, window.innerHeight - footer.getBoundingClientRect().top) : 0;
    productSidebar.style.setProperty("--doc-footer-overlap", overlap + "px");
  }
  var rail = document.querySelector("[data-product-rail]");
  var railToggle = document.querySelector("[data-rail-toggle]");
  var compact = window.matchMedia("(min-width: 42.01rem) and (max-width: 80rem)");
  var narrow = window.matchMedia("(max-width: 58rem)");
  var stacked = window.matchMedia(article.closest(".docs-reader") ? "(max-width: 80rem)" : "(max-width: 82rem)");
  var productLinks = Array.from(document.querySelectorAll(".product-nav a,.docs-entry-nav a"));
  var currentUrl = new URL(location.href);
  currentUrl.hash = "";
  var pageCache = new Map();
  function clean(value) { return value.replace(/\s+/g, " ").trim(); }
  function normalized(value) { return clean(value).toLocaleLowerCase().replace(/ё/g, "е"); }
  function slug(value) { return normalized(value).replace(/[^a-z0-9\u0400-\u04ff]+/g, "-").replace(/^-|-$/g, ""); }
  function textOf(element) {
    var copy = element.cloneNode(true);
    copy.querySelectorAll(".bp-mini-node,.bp-node-preview,.doc-permalink,[data-search-ignore]").forEach(function (el) { el.remove(); });
    return clean(copy.textContent);
  }
  function prepare(root) {
    var used = new Set(Array.from(root.querySelectorAll("[id]")).map(function (e) { return e.id; }));
    root.querySelectorAll("h1,h2,h3,tbody tr").forEach(function (element, index) {
      if (element.id) return;
      var first = element.matches("tr") ? element.cells[0] : element;
      var label = textOf(first);
      var base = (element.matches("tr") ? "entry-" : "section-") + (slug(label) || index);
      var id = base, suffix = 2;
      while (used.has(id)) id = base + "-" + suffix++;
      element.id = id;
      used.add(id);
    });
    return root;
  }
  function fetchArticle(url) {
    if (!pageCache.has(url)) {
      pageCache.set(url, fetch(url, {credentials:"same-origin"}).then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      }).then(function (html) {
        var root = new DOMParser().parseFromString(html, "text/html").querySelector("[data-doc-article]");
        if (!root) throw new Error("Missing article");
        return prepare(root);
      }));
    }
    return pageCache.get(url);
  }
  prepare(article);
  if (article.closest(".docs-reader")) article.querySelectorAll("table:not(.bp-node-table)").forEach(function (table) {
    var headers = Array.from(table.querySelectorAll("thead th"));
    var rows = Array.from(table.querySelectorAll("tbody tr"));
    if ((headers.length < 2 || headers.length > 4) || rows.some(function (row) {
      return row.cells.length !== headers.length || Array.from(row.cells).some(function (cell) { return cell.colSpan !== 1; });
    })) return;
    table.classList.add("mobile-stacked-table");
    rows.forEach(function (row) {
      headers.slice(1).forEach(function (header, offset) {
        var index = offset + 1;
        var cell = row.cells[index];
        var label = document.createElement("span");
        label.className = "mobile-table-label";
        label.dataset.searchIgnore = "";
        label.setAttribute("aria-hidden", "true");
        label.textContent = clean(header.textContent);
        var value = document.createElement("span");
        value.className = "mobile-table-value";
        while (cell.firstChild) value.appendChild(cell.firstChild);
        cell.append(label, value);
      });
    });
  });
  article.querySelectorAll("h2,h3,tbody tr").forEach(function (element) {
    var anchor = document.createElement("a");
    anchor.className = "doc-permalink";
    anchor.href = "#" + element.id;
    anchor.textContent = "#";
    anchor.setAttribute("aria-label", (ru ? "Ссылка на: " : "Link to: ") + textOf(element.matches("tr") ? element.cells[0] : element));
    anchor.title = ru ? "Прямая ссылка — можно скопировать адрес ссылки" : "Permalink — copy link address to share";
    var container=element.matches("tr") ? element.cells[0] : element;
    container.insertBefore(anchor,container.querySelector(".bp-node-preview,.bp-native-shot"));
  });

  // Preserve authored IDs. Language switching copies only anchors that actually
  // exist in the counterpart, never a guessed heading index or translation.
  var languageRevision = 0;
  function updateLanguageLinks() {
    var revision = ++languageRevision;
    var hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (_) { hash = ""; }
    return Promise.all(Array.from(document.querySelectorAll("[data-language-link]")).map(function (link) {
      var url = link.dataset.languageBase || link.href.split("#")[0];
      link.dataset.languageBase = url;
      link.href = url;
      if (!hash) return;
      if (new URL(url).pathname === location.pathname) { link.hash = hash; return; }
      var candidates = [hash];
      var source = document.getElementById(hash);
      if (source && source.previousElementSibling && source.previousElementSibling.matches("a[id]")) {
        candidates.push(source.previousElementSibling.id);
      }
      return fetchArticle(url).then(function (root) {
        if (revision !== languageRevision) return;
        var ids = new Set(Array.from(root.querySelectorAll("[id]")).map(function (e) { return e.id; }));
        var match = candidates.find(function (id) { return ids.has(id); });
        if (match) link.hash = match;
      }).catch(function () { /* The server-rendered counterpart remains usable. */ });
    }));
  }
  document.querySelectorAll("[data-language-link]").forEach(function (link) {
    link.addEventListener("click",function (event) {
      if(!location.hash || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      event.preventDefault();
      updateLanguageLinks().then(function () { location.assign(link.href); });
    });
  });

  var headings = Array.from(article.querySelectorAll("h2,h3"));
  var topHeadings = headings.filter(function (h) { return h.tagName === "H2"; });
  var tocLinks = new Map();
  function tocLink(heading, label) {
    var link = document.createElement("a");
    link.className = "doc-nav-link";
    link.href = "#" + heading.id;
    link.textContent = label || textOf(heading);
    link.dataset.headingId = heading.id;
    tocLinks.set(heading.id, link);
    return link;
  }
  function group(parent, label) {
    var details = document.createElement("details");
    details.className = "doc-nav-group";
    var summary = document.createElement("summary");
    summary.textContent = label;
    var children = document.createElement("div");
    children.className = "doc-nav-group__children";
    details.append(summary, children);
    parent.appendChild(details);
    return children;
  }
  function splitLabel(value) {
    var match = /^(.*?) (?:—|:) (.+)$/.exec(value) || /^(.*?): (.+)$/.exec(value);
    return match && {prefix:match[1],suffix:match[2]};
  }
  if (outline && outlinePanel) {
    var counts = {}, families = {};
    topHeadings.forEach(function (heading) {
      var part = splitLabel(textOf(heading));
      if (part) counts[part.prefix] = (counts[part.prefix] || 0) + 1;
    });
    topHeadings.forEach(function (heading) {
      var start = headings.indexOf(heading) + 1, sub = [];
      while (start < headings.length && headings[start].tagName === "H3") sub.push(headings[start++]);
      var part = splitLabel(textOf(heading));
      var parent = outline;
      var label = textOf(heading);
      if (part && counts[part.prefix] > 1) {
        parent = families[part.prefix] || (families[part.prefix] = group(outline, part.prefix));
        label = part.suffix;
      }
      if (sub.length) {
        var children = group(parent, label);
        if (ru) {
          var summary = children.parentElement.querySelector('summary');
          if (summary) { summary.textContent = ''; summary.appendChild(tocLink(heading, label)); }
        } else children.appendChild(tocLink(heading, "Section overview"));
        sub.forEach(function (child) { children.appendChild(tocLink(child)); });
      } else parent.appendChild(tocLink(heading, label));
    });
    if (headings.length < 2) {
      outlinePanel.parentElement.hidden = true;
      var shell = article.closest(".reference-shell");
      if (shell) shell.classList.add("has-no-outline");
      document.querySelectorAll('[data-doc-toggle="outline"]').forEach(function (button) { button.hidden = true; });
    }
  }

  // The intermediate-width rail reuses the full navigation/search panel.
  // Group labels come from the original menu, so locale/order stay in sync.
  var railExpanded = false, railOpener = null;
  function renderRail() {
    document.body.classList.toggle("has-compact-rail", Boolean(rail && compact.matches));
    document.body.classList.toggle("is-rail-expanded", railExpanded);
    if (!railToggle) return;
    var label = railExpanded ? (ru ? "Свернуть панель" : "Collapse sidebar") : (ru ? "Развернуть панель" : "Expand sidebar");
    railToggle.setAttribute("aria-expanded", String(railExpanded));
    railToggle.setAttribute("aria-label", label);
    railToggle.title = label;
    railToggle.querySelector("[data-rail-toggle-label]").textContent = label;
    rail.querySelectorAll('[aria-controls="product-panel"]').forEach(function (button) {
      button.setAttribute("aria-expanded", String(railExpanded));
    });
  }
  function closeRail(restoreFocus) {
    if (!railExpanded) return;
    railExpanded = false;
    renderRail();
    updateSidebarFooter();
    if (restoreFocus && railOpener) railOpener.focus({preventScroll:true});
    railOpener = null;
  }
  function openRail(button, target) {
    if (!rail || !compact.matches) return;
    closePanels(false);
    railOpener = button;
    railExpanded = true;
    productPanel.open = true;
    renderRail();
    target = target || productLinks.find(function (link) { return new URL(link.href).pathname === location.pathname; }) || productPanel.querySelector("input");
    requestAnimationFrame(function () {
      if (!railExpanded) return;
      target.focus({preventScroll:true});
      revealInScroller(target, productPanel);
    });
  }
  if (rail && railToggle && productPanel) {
    var railPaths = [
      "m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9",
      "M8 4v16l12-8Z",
      "M14 5a5 5 0 0 0-6 6L3 16a3 3 0 0 0 5 5l5-5a5 5 0 0 0 6-6l-4 4-4-4 4-4",
      "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
      "M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15",
      "M9 8a3 3 0 0 1 6 0c0 2-3 2-3 5m0 4h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20"
    ];
    var sectionPaths = {entry:railPaths[0],start:railPaths[1],guides:railPaths[2],components:"M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",examples:railPaths[3],reference:railPaths[4],help:railPaths[5]};
    if (!ru) railPaths = [railPaths[0], railPaths[2], railPaths[1], railPaths[5], railPaths[4]];
    productPanel.querySelectorAll(".docs-entry-nav,.product-nav__group").forEach(function (group, index) {
      var heading = group.querySelector("summary, strong, a");
      if (!heading) return;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "product-rail__group";
      button.title = group.classList.contains("docs-entry-nav") ? (ru ? "Начало" : "Start") : heading.textContent.trim();
      button.setAttribute("aria-label", (ru ? "Открыть раздел: " : "Open section: ") + button.title);
      button.setAttribute("aria-controls", "product-panel");
      button.setAttribute("aria-expanded", "false");
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      var path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("d", (ru && sectionPaths[group.dataset.navSection]) || railPaths[index] || railPaths[4]);
      svg.appendChild(path);
      var label = document.createElement("span");
      label.textContent = button.title;
      button.append(svg, label);
      if (Array.from(group.querySelectorAll("a")).some(function (link) { return new URL(link.href).pathname === location.pathname; })) button.setAttribute("aria-current", "true");
      button.addEventListener("click", function () { group.open = true; openRail(button, heading); });
      rail.querySelector("[data-rail-groups]").appendChild(button);
    });
    rail.querySelector("[data-rail-search]").addEventListener("click", function (event) { openRail(event.currentTarget, productPanel.querySelector("input")); });
    railToggle.addEventListener("click", function () {
      if (railExpanded) closeRail(false); else openRail(railToggle);
    });
    productPanel.addEventListener("toggle", function () {
      if (compact.matches && railExpanded && !productPanel.open) closeRail(true);
    });
    document.addEventListener("pointerdown", function (event) {
      if (railExpanded && !event.target.closest(".product-sidebar")) closeRail(false);
    });
    document.addEventListener("focusin", function (event) {
      if (railExpanded && !event.target.closest(".product-sidebar")) closeRail(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && railExpanded) { event.preventDefault(); closeRail(true); }
    });
  }

  // Compact toolbar opens the original accessible details panels; no duplicate
  // menu/search DOM, modal focus trap or hidden second search index.
  var panels = {product:productPanel,outline:outlinePanel};
  var opener = null;
  function revealInScroller(item, scroller) {
    if (!item || !scroller) return;
    var itemBox = item.getBoundingClientRect();
    var box = scroller.getBoundingClientRect();
    if (itemBox.top < box.top + 12) scroller.scrollTop += itemBox.top - box.top - 12;
    else if (itemBox.bottom > box.bottom - 12) scroller.scrollTop += itemBox.bottom - box.bottom + 12;
  }
  function closePanels(restoreFocus) {
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key];
      if (!panel || !panel.classList.contains("doc-mobile-open")) return;
      panel.classList.remove("doc-mobile-open");
      panel.open = false;
    });
    document.querySelectorAll("[data-doc-toggle]").forEach(function (b) { b.setAttribute("aria-expanded","false"); });
    if (restoreFocus && opener) opener.focus();
    opener = null;
  }
  Object.values(panels).filter(Boolean).forEach(function (panel) {
    panel.addEventListener("toggle",function () {
      if(!panel.open && panel.classList.contains("doc-mobile-open"))closePanels(true);
    });
  });
  document.querySelectorAll("[data-doc-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = panels[button.dataset.docToggle];
      if (!panel) return;
      closeRail(false);
      var wasOpen = panel.classList.contains("doc-mobile-open");
      closePanels(false);
      if (wasOpen) return;
      opener = button;
      panel.open = true;
      panel.classList.add("doc-mobile-open");
      button.setAttribute("aria-expanded","true");
      (panel.querySelector("input") || panel.querySelector("summary")).focus();
      if (button.dataset.docToggle === "product") requestAnimationFrame(function () {
        revealInScroller(productLinks.find(function (link) { return link.classList.contains("is-active"); }), panel);
      });
    });
  });
  document.addEventListener("pointerdown", function (event) {
    if (opener && !event.target.closest(".doc-mobile-open,[data-doc-toggle]")) closePanels(false);
  });
  document.addEventListener("focusin", function (event) {
    if (opener && !event.target.closest(".doc-mobile-open,[data-doc-toggle]")) closePanels(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && opener) { event.preventDefault(); closePanels(true); }
  });
  function sidebarMode() {
    var focused = document.activeElement;
    var wasInNavigation = focused && focused.closest(".product-sidebar,.doc-mobile-open");
    closePanels(false);
    closeRail(false);
    renderRail();
    if (productPanel) productPanel.open = !narrow.matches || Boolean(rail && compact.matches);
    if (outlinePanel) outlinePanel.open = !stacked.matches;
    if (wasInNavigation && !focused.getClientRects().length) {
      var fallback = rail && compact.matches ? railToggle : narrow.matches ? document.querySelector('[data-doc-toggle="product"]') : productPanel && productPanel.querySelector("summary");
      if (fallback) fallback.focus({preventScroll:true});
    }
  }
  narrow.addEventListener("change",sidebarMode);
  stacked.addEventListener("change",sidebarMode);
  compact.addEventListener("change",sidebarMode);
  sidebarMode();
  var header = document.querySelector(".site-header");
  function headerSize() {
    document.documentElement.style.setProperty("--doc-header-height", Math.ceil(header.getBoundingClientRect().height) + "px");
    updateSidebarFooter();
  }
  new ResizeObserver(headerSize).observe(header);
  headerSize();
  if (productSidebar && footer) {
    var footerObserver = new ResizeObserver(updateSidebarFooter);
    footerObserver.observe(footer);
    footerObserver.observe(article);
    window.addEventListener("resize", updateSidebarFooter, {passive:true});
  }

  var previousActive = "";
  var productGroupInitialized = false;
  function updateActive() {
    productLinks.forEach(function (link) {
      var active = new URL(link.href).pathname === location.pathname;
      link.classList.toggle("is-active",active);
      if (active) link.setAttribute("aria-current","page"); else link.removeAttribute("aria-current");
    });
    if (!productGroupInitialized) {
      var currentProductLink = productLinks.find(function (link) { return link.classList.contains("is-active"); });
      for (var ancestor = currentProductLink && currentProductLink.parentElement; ancestor && ancestor !== productPanel; ancestor = ancestor.parentElement) {
        if (ancestor.tagName === "DETAILS") ancestor.open = true;
      }
      if (currentProductLink && !narrow.matches && !(rail && compact.matches)) requestAnimationFrame(function () {
        revealInScroller(currentProductLink, currentProductLink.closest(".product-sidebar"));
      });
      productGroupInitialized = true;
    }
    var active = headings[0], threshold = header.getBoundingClientRect().height + 36;
    headings.forEach(function (heading) { if (heading.getBoundingClientRect().top <= threshold) active = heading; });
    if (!active) return;
    tocLinks.forEach(function (link,id) {
      link.classList.toggle("is-active",id === active.id);
      if (id === active.id) link.setAttribute("aria-current","location"); else link.removeAttribute("aria-current");
    });
    if (previousActive !== active.id) {
      var link = tocLinks.get(active.id);
      for (var p = link && link.parentElement; p && p !== outline; p = p.parentElement) {
        if (p.tagName === "DETAILS") p.open = true;
      }
      previousActive = active.id;
    }
  }
  var queued = false;
  window.addEventListener("scroll",function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued=false; updateActive(); updateSidebarFooter(); });
  },{passive:true});
  function revealHash() {
    var target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) {}
    if (!target || !article.contains(target)) return;
    for (var parent = target.parentElement; parent && parent !== article; parent = parent.parentElement) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    requestAnimationFrame(function () {
      target.setAttribute("tabindex","-1");
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"start"});
    });
  }
  window.addEventListener("hashchange",function () { closePanels(false); closeRail(false); updateLanguageLinks(); revealHash(); updateActive(); });
  document.addEventListener("tt:content-visibility-changed", function () { updateActive(); updateSidebarFooter(); });
  updateLanguageLinks();
  updateActive();
  if (location.hash) document.fonts.ready.then(revealHash);

  var searchInput = document.querySelector("[data-doc-search]");
  var searchResults = document.querySelector("[data-doc-search-results]");
  var searchStatus = document.querySelector("[data-doc-search-status]");
  if (!searchInput || !searchResults) return;
  function indexArticle(root,url) {
    var title = textOf(root.querySelector("h1") || root);
    var entries=[], section=null;
    function flush() {
      if (section) { section.text=clean(section.parts.join(" ")); delete section.parts; entries.push(section); }
    }
    root.querySelectorAll("h1,h2,h3,p,li,pre,tbody tr,.api-member-card").forEach(function (element) {
      if (element.closest(".bp-mini-node,.bp-node-preview,[data-search-ignore]")) return;
      if (!element.matches(".api-member-card") && element.closest(".api-member-card")) return;
      if (element.matches("p,li,pre") && element.closest("tr")) return;
      if (element.matches("p") && element.closest("li")) return;
      if (element.matches("li") && element.querySelector("li")) return;
      if (element.matches("h1,h2,h3")) {
        flush();
        section={id:element.id,title:textOf(element),pageTitle:title,url:url,parts:[],kind:"section"};
      } else if (element.matches("tr,.api-member-card")) {
        var name = element.matches("tr") ? textOf(element.cells[0]) : textOf(element.querySelector("code") || element);
        entries.push({id:element.id,title:name,pageTitle:title,url:url,text:textOf(element),kind:"entry"});
      } else {
        if (!section) section={id:"",title:title,pageTitle:title,url:url,parts:[],kind:"section"};
        section.parts.push(textOf(element));
      }
    });
    flush();
    return entries.map(function (entry) {
      entry.normalTitle=normalized(entry.title);
      entry.normalText=normalized(entry.text);
      return entry;
    });
  }
  var searchIndex=indexArticle(article,currentUrl.href);
  var urls=Array.from(new Set(Array.from(document.querySelectorAll("[data-search-page]")).map(function (link) {
    var url=new URL(link.href); url.hash=""; return url.href;
  }))).filter(function (url) { return url!==currentUrl.href; });
  var requested=false, loading=false, failed=0;
  function loadSearch() {
    if (requested) return;
    requested=true; loading=true;
    var searchUrls=Promise.resolve(urls);
    if(searchInput.dataset.docSearchAll)searchUrls=fetch(searchInput.dataset.docSearchAll).then(function(response){
      if(!response.ok)throw new Error('HTTP '+response.status);
      return response.json();
    }).then(function(pages){return pages.filter(function(page){return page.lang==='ru' && page.kind==='reference';}).map(function(page){return new URL(page.url,location.href).href;}).filter(function(url){return url!==currentUrl.href;});});
    searchUrls.then(function(targets){return Promise.all(targets.map(function (url) {
      return fetchArticle(url).then(function (root) { return indexArticle(root,url); }).catch(function () { failed++; return []; });
    }));}).then(function (indexes) {
      indexes.forEach(function (entries) { searchIndex=searchIndex.concat(entries); });
      loading=false; renderSearch();
    }).catch(function(){failed++;loading=false;renderSearch();});
  }
  var aliases=[
    ["перезаряд","reload"],["пополн","replenish"],["перегрев","overheat"],["отдач","recoil"],
    ["гильз","ejection","ejected"],["дым","smoke"],["сокет","socket"],["прицел","aim","reticle"],
    ["скорост","speed"],["гусениц","track"],["каток","wheel"],["наведен","aiming"],["профил","profile"]
  ];
  function queryTerms(query) {
    return query.split(/\s+/).map(function (token) {
      var group=aliases.find(function (items) { return items.some(function (stem) { return token.indexOf(stem)===0; }); });
      return group ? [token].concat(group) : [token];
    });
  }
  function renderSearch() {
    var query=normalized(searchInput.value);
    searchResults.dataset.query=query;
    searchResults.replaceChildren();
    if (query.length<2) { searchResults.hidden=true; if(searchStatus)searchStatus.textContent=""; return; }
    loadSearch();
    var terms=queryTerms(query);
    var ranked=searchIndex.map(function (entry,index) {
      var text=entry.normalTitle+" "+entry.normalText;
      if (!terms.every(function (variants) { return variants.some(function (term) { return text.indexOf(term)!==-1; }); })) return null;
      var score=entry.normalTitle===query ? 1000 : entry.normalTitle.indexOf(query)!==-1 ? 300 : 30;
      if(entry.kind==="entry")score+=20;
      if(entry.url===currentUrl.href)score+=5;
      return {entry:entry,score:score,index:index};
    }).filter(Boolean).sort(function (a,b) { return b.score-a.score || a.index-b.index; });
    var matches=ranked.slice(0,10);
    if (searchStatus) {
      searchStatus.textContent=loading ? (ru?"Ищем по разделу…":"Searching this plugin…") :
        failed ? (ru?"Часть страниц недоступна; показаны доступные результаты.":"Some pages are unavailable; showing available results.") :
        (ru?"Найдено: ":"Results: ")+ranked.length+(ranked.length>10 ? (ru?" · показаны первые 10":" · showing first 10") : "");
    }
    if (!matches.length) {
      var empty=document.createElement("span");
      empty.className="doc-search-results__empty";
      empty.textContent=loading ? (ru?"Ищем…":"Searching…") :
        failed ? (ru?"Не удалось проверить весь раздел.":"Could not search the whole plugin.") : (ru?"Ничего не найдено":"No results");
      searchResults.appendChild(empty);
    }
    matches.forEach(function (match) {
      var item=match.entry;
      var link=document.createElement("a");
      link.href=item.url+(item.id?"#"+item.id:"");
      var strong=document.createElement("strong"); strong.textContent=item.title;
      var context=document.createElement("small"); context.textContent=item.pageTitle;
      var position=item.normalText.indexOf(query), start=Math.max(0,position-40);
      var snippet=document.createElement("span");
      snippet.textContent=(start?"…":"")+item.text.slice(start,start+155)+(item.text.length>start+155?"…":"");
      link.append(strong,context,snippet);
      link.addEventListener("click",function () {
        searchInput.value=""; searchResults.hidden=true;
        if(searchStatus)searchStatus.textContent="";
        closePanels(false);
        closeRail(false);
        if(narrow.matches && productPanel)productPanel.open=false;
      });
      searchResults.appendChild(link);
    });
    searchResults.hidden=false;
  }
  var debounce;
  searchInput.addEventListener("input",function () {
    clearTimeout(debounce);
    searchResults.replaceChildren(); searchResults.hidden=true;
    if(searchStatus)searchStatus.textContent="";
    debounce=setTimeout(renderSearch,120);
  });
  function searchKeys(event) {
    var links=Array.from(searchResults.querySelectorAll("a"));
    if(event.key==="Escape") {
      searchInput.value=""; searchResults.hidden=true; if(searchStatus)searchStatus.textContent="";
      searchInput.focus();
    } else if((event.key==="ArrowDown"||event.key==="ArrowUp") && links.length) {
      event.preventDefault();
      var index=links.indexOf(document.activeElement);
      index=event.key==="ArrowDown" ? (index+1)%links.length : index<=0 ? links.length-1 : index-1;
      links[index].focus();
    } else if(event.key==="Enter" && event.target===searchInput && links.length && !searchResults.hidden) {
      event.preventDefault(); links[0].click();
    }
  }
  searchInput.addEventListener("keydown",searchKeys);
  searchResults.addEventListener("keydown",searchKeys);
}());
