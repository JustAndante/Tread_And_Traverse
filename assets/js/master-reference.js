// Search the current master variable tables without recreating Blueprint nodes.
(function () {
  'use strict';
  var input = document.querySelector('[data-master-filter]');
  if (!input) return;
  var status = document.querySelector('[data-master-filter-status]');
  var ru = document.documentElement.lang === 'ru';
  var groups = Array.from(document.querySelectorAll('.master-reference-group'));
  var previousOpen = new Map();
  var filtering = false;
  function normalize(value) { return value.toLocaleLowerCase().replace(/ё/g, 'е').trim(); }
  function update() {
    var query = normalize(input.value), count = 0;
    if (query && !filtering) groups.forEach(function (group) { previousOpen.set(group, group.open); });
    groups.forEach(function (group) {
      var category = normalize(group.querySelector('summary').textContent), visible = 0;
      Array.from(group.querySelectorAll('tbody tr')).forEach(function (row) {
        var match = !query || normalize(category + ' ' + row.textContent).includes(query);
        row.hidden = !match;
        if (match) visible++;
      });
      count += visible;
      group.hidden = !visible;
      if (query) group.open = visible > 0;
      else if (filtering) group.open = previousOpen.get(group) || false;
    });
    filtering = Boolean(query);
    status.textContent = query ? (ru ? 'Найдено переменных: ' : 'Matching variables: ') + count : '';
  }
  input.addEventListener('input', update);
  input.addEventListener('keydown', function (event) { if (event.key === 'Escape') { input.value = ''; update(); } });
})();
