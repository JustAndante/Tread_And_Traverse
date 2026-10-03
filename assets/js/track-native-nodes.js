(function () {
  "use strict";
  var script = document.currentScript;
  var data = document.getElementById("track-node-shot-data");
  if (!data) return;
  var shots = JSON.parse(data.textContent);
  var base = script.dataset.baseurl || "";
  var ru = document.documentElement.lang.indexOf("ru") === 0;

  function image(name, shot) {
    var link = document.createElement("a");
    link.className = "bp-native-shot";
    link.href = base + shot.image;
    link.target = "_blank";
    link.rel = "noopener";
    link.dataset.nativeNode = name;
    link.dataset.nativeFunction = shot.function;
    link.setAttribute("data-search-ignore", "");
    link.style.maxWidth = (shot.width / shot.scale) + "px";
    link.setAttribute("aria-label", name + (ru ? " — открыть снимок из Unreal Editor" : " — open Unreal Editor screenshot"));
    var img = document.createElement("img");
    img.src = link.href;
    img.alt = name + (ru ? ": нода Unreal Editor 5.4, Advanced-входы раскрыты" : ": Unreal Editor 5.4 node, advanced pins expanded");
    img.width = shot.width;
    img.height = shot.height;
    img.loading = "lazy";
    img.decoding = "async";
    link.appendChild(img);
    return link;
  }

  document.querySelectorAll(".doc-article table").forEach(function (table) {
    var header = table.tHead && table.tHead.rows[0].cells[0].textContent.trim();
    if (header !== "Нода" && header !== "Node") return;
    table.querySelectorAll("tbody tr").forEach(function (row) {
      var cell = row.cells[0];
      var code = cell.querySelector("code");
      var name = code && code.textContent.trim();
      var shot = shots[name];
      if (!shot) return;
      cell.classList.add("bp-node-cell");
      cell.appendChild(image(name, shot));
    });
    table.classList.add("bp-node-table", "bp-native-node-table");
  });

}());
