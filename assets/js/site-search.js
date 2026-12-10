(function () {
  "use strict";

  var form = document.querySelector("[data-site-search-form]");
  if (!form) return;

  var input = form.querySelector("[data-site-search-input]");
  var results = form.querySelector("[data-site-search-results]");
  var more = document.querySelector(".site-nav__end .site-more");
  var openButton = document.querySelector("[data-site-search-open]");
  var russian = document.documentElement.lang.indexOf("ru") === 0;
  var language = russian ? "ru" : "en";
  var indexPromise;
  var revision = 0;

  function normalize(value) {
    return String(value || "").toLocaleLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
  }

  function close() {
    results.hidden = true;
    input.setAttribute("aria-expanded", "false");
  }

  function closeOverlay() {
    form.classList.remove("is-open");
    if (openButton) openButton.setAttribute("aria-expanded", "false");
  }

  function open() {
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function message(value) {
    var line = document.createElement("p");
    line.className = "site-search__message";
    line.setAttribute("role", "status");
    line.textContent = value;
    results.replaceChildren(line);
    open();
  }

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(form.dataset.searchIndex, {credentials: "same-origin"}).then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      }).then(function (entries) {
        return entries.filter(function (entry) { return entry.lang === language && entry.title && entry.url; }).map(function (entry) {
          entry.searchTitle = normalize(entry.title);
          entry.searchDescription = normalize(entry.description);
          entry.searchContent = normalize(entry.content);
          return entry;
        });
      }).catch(function (error) {
        indexPromise = null;
        throw error;
      });
    }
    return indexPromise;
  }

  function render(entries, query) {
    var terms = query.split(" ").filter(Boolean);
    var matches = entries.map(function (entry) {
      var title = entry.searchTitle;
      var description = entry.searchDescription;
      var content = entry.searchContent;
      if (!terms.every(function (term) { return title.includes(term) || description.includes(term) || content.includes(term); })) return null;
      var score = title === query ? 100 : title.includes(query) ? 60 : 0;
      terms.forEach(function (term) {
        if (title.includes(term)) score += 15;
        else if (description.includes(term)) score += 5;
        else score += 1;
      });
      return {entry: entry, score: score};
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score || a.entry.title.localeCompare(b.entry.title); }).slice(0, 8);

    results.replaceChildren();
    if (!matches.length) {
      message(russian ? "Ничего не найдено" : "No results");
      return;
    }

    matches.forEach(function (match) {
      var link = document.createElement("a");
      link.href = match.entry.url;
      var title = document.createElement("strong");
      title.textContent = match.entry.title;
      var description = document.createElement("small");
      description.textContent = match.entry.description || (russian ? "Страница документации" : "Documentation page");
      link.append(title, description);
      results.appendChild(link);
    });
    open();
  }

  function search() {
    var query = normalize(input.value);
    var request = ++revision;
    if (query.length < 2) { close(); return; }
    message(russian ? "Поиск…" : "Searching…");
    loadIndex().then(function (entries) {
      if (request === revision) render(entries, query);
    }).catch(function () {
      if (request === revision) message(russian ? "Поиск временно недоступен" : "Search is temporarily unavailable");
    });
  }

  var timer;
  if (openButton) {
    openButton.setAttribute("aria-expanded", "false");
    openButton.addEventListener("click", function () {
      if (more) more.open = false;
      form.classList.add("is-open");
      openButton.setAttribute("aria-expanded", "true");
      input.focus();
    });
  }
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(search, 120);
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var first = results.querySelector("a");
    if (first && !results.hidden) location.assign(first.href);
    else search();
  });
  form.addEventListener("keydown", function (event) {
    var links = Array.from(results.querySelectorAll("a"));
    if (event.key === "Escape") {
      input.value = "";
      ++revision;
      close();
      if (form.classList.contains("is-open")) {
        closeOverlay();
        if (openButton) openButton.focus();
      } else input.focus();
    } else if (event.key === "ArrowDown" && links.length && !results.hidden) {
      event.preventDefault();
      var current = links.indexOf(document.activeElement);
      links[(current + 1) % links.length].focus();
    } else if (event.key === "ArrowUp" && links.length && !results.hidden) {
      event.preventDefault();
      var selected = links.indexOf(document.activeElement);
      if (selected < 0) input.focus();
      else if (selected === 0) input.focus();
      else links[selected - 1].focus();
    }
  });
  document.addEventListener("pointerdown", function (event) {
    if (!form.contains(event.target)) { close(); closeOverlay(); }
    if (more && !more.contains(event.target)) more.open = false;
  });
  document.addEventListener("focusin", function (event) {
    if (!form.contains(event.target) && event.target !== openButton) { close(); closeOverlay(); }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && more && more.open) {
      more.open = false;
      more.querySelector("summary").focus();
    }
  });
}());
