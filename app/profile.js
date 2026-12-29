(function () {
  var MONTHS_NO = ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
  var MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  function isEn() { return document.documentElement.classList.contains("en"); }
  function t(no, en) { return isEn() ? en : no; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function $(id) { return document.getElementById(id); }

  var data = SKIFT.load() || { people: [], categories: [], items: [], sports: [] };
  var c = SKIFT.cfg(data);
  var seasons = c.seasons;
  var extra = c.extra.slice();
  var minimum = c.minimum, reminderWeeks = c.reminderWeeks;
  var openKey = null;
  var notify = SKIFT.prefs(data).notify;
  var pref = { text: SKIFT.prefs(data).text, theme: SKIFT.prefs(data).theme, addButtons: SKIFT.prefs(data).addButtons };
  function renderPrefs() {
    var on = $("notifyOn");
    on.classList.toggle("on", notify.on);
    on.setAttribute("aria-pressed", notify.on);
    on.querySelector(".no").textContent = notify.on ? "På" : "Av";
    on.querySelector(".en").textContent = notify.on ? "On" : "Off";
    $("notifyTime").value = notify.time;
    var ab = $("addBtnsOn"); ab.classList.toggle("on", pref.addButtons); ab.setAttribute("aria-pressed", pref.addButtons);
    ab.querySelector(".no").textContent = pref.addButtons ? "På" : "Av"; ab.querySelector(".en").textContent = pref.addButtons ? "On" : "Off";
    document.querySelectorAll("[data-text]").forEach(function (b) { var x = b.dataset.text === pref.text; b.classList.toggle("on", x); b.setAttribute("aria-pressed", x); });
    document.querySelectorAll("[data-theme]").forEach(function (b) { var x = b.dataset.theme === pref.theme; b.classList.toggle("on", x); b.setAttribute("aria-pressed", x); });
  }
  $("notifyOn").addEventListener("click", function () { notify.on = !notify.on; renderPrefs(); persist(); });
  $("notifyTime").addEventListener("change", function () { if (this.value) { notify.time = this.value; persist(); } });
  $("addBtnsOn").addEventListener("click", function () { pref.addButtons = !pref.addButtons; renderPrefs(); persist(); });
  document.querySelectorAll("[data-text]").forEach(function (b) { b.addEventListener("click", function () { pref.text = b.dataset.text; renderPrefs(); persist(); }); });
  document.querySelectorAll("[data-theme]").forEach(function (b) { b.addEventListener("click", function () { pref.theme = b.dataset.theme; renderPrefs(); persist(); }); });

  function flash(msg) {
    var s = $("saved"); s.textContent = msg;
    clearTimeout(flash.t); flash.t = setTimeout(function () { s.textContent = ""; }, 1600);
  }
  function persist() {
    data.settings = Object.assign({}, data.settings || {}, { minimum: minimum, reminderWeeks: reminderWeeks, seasons: seasons, extraClothes: extra, notify: notify, prefs: pref });
    SKIFT.applyPrefs(document);
    SKIFT.save(data);
    flash(t("Lagret", "Saved"));
  }
  function monthName(m) { return (isEn() ? MONTHS_EN : MONTHS_NO)[m - 1]; }

  function renderSteppers() {
    $("minimum").textContent = minimum;
    $("reminderWeeks").textContent = reminderWeeks;
  }

  function renderSeasons() {
    var box = $("seasons"); box.textContent = "";
    seasons.forEach(function (s) {
      var wrap = el("div", "season" + (openKey === s.key ? " open" : ""));
      var head = el("button", null); head.type = "button";
      var left = el("div");
      left.appendChild(el("div", "t", t(s.no, s.en)));
      left.appendChild(el("div", "s", t("Starter " + monthName(s.start), "Starts " + monthName(s.start)) + " · " + s.items.length + " " + t("klær", "items")));
      head.appendChild(left);
      head.appendChild(el("span", "chev", "›"));
      head.addEventListener("click", function () { openKey = openKey === s.key ? null : s.key; renderSeasons(); });
      wrap.appendChild(head);

      var panel = el("div", "panel");
      var label = el("div", "s", t("Første måned", "First month")); label.style.margin = "6px 0";
      panel.appendChild(label);
      var sel = el("select", "field");
      for (var m = 1; m <= 12; m++) { var o = el("option", null, monthName(m)); o.value = m; if (m === s.start) o.selected = true; sel.appendChild(o); }
      sel.addEventListener("change", function () { s.start = parseInt(sel.value, 10); persist(); renderSeasons(); });
      panel.appendChild(sel);

      var list = el("div", "items");
      s.items.forEach(function (name, idx) {
        var it = el("div", "item"); it.appendChild(el("span", null, name));
        var rm = el("button", null, t("Fjern", "Remove")); rm.type = "button";
        rm.addEventListener("click", function () { s.items.splice(idx, 1); persist(); renderSeasons(); renderClothes(); });
        it.appendChild(rm); list.appendChild(it);
      });
      panel.appendChild(list);

      var row = el("div", "inline");
      var inp = el("input", "field"); inp.maxLength = 40; inp.placeholder = t("Legg til klesplagg i " + s.no.toLowerCase(), "Add an item to " + s.en.toLowerCase());
      var btn = el("button", "btn", t("Legg til", "Add")); btn.type = "button";
      function addHere() {
        var v = inp.value.trim(); if (!v) return;
        if (s.items.indexOf(v) === -1) s.items.push(v);
        inp.value = ""; persist(); renderSeasons(); renderClothes();
      }
      btn.addEventListener("click", addHere);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addHere(); } });
      row.appendChild(inp); row.appendChild(btn); panel.appendChild(row);

      wrap.appendChild(panel);
      box.appendChild(wrap);
    });
  }

  function allClothes() {
    var names = [];
    seasons.forEach(function (s) { s.items.forEach(function (n) { if (names.indexOf(n) === -1) names.push(n); }); });
    extra.forEach(function (n) { if (names.indexOf(n) === -1) names.push(n); });
    return names;
  }

  function renderClothes() {
    var box = $("clothes"); box.textContent = "";
    var names = allClothes();
    if (!names.length) { box.appendChild(el("div", "cl", t("Ingen klesplagg ennå.", "No items yet."))); return; }
    names.forEach(function (name) {
      var row = el("div", "cl");
      row.appendChild(el("div", "name", name));
      var tg = el("div", "toggles");
      seasons.forEach(function (s) {
        var on = s.items.indexOf(name) !== -1;
        var b = el("button", "tg" + (on ? " on" : ""), t(s.no, s.en)); b.type = "button"; b.setAttribute("aria-pressed", on);
        b.addEventListener("click", function () {
          var i = s.items.indexOf(name);
          if (i === -1) s.items.push(name); else s.items.splice(i, 1);
          persist(); renderSeasons(); renderClothes();
        });
        tg.appendChild(b);
      });
      row.appendChild(tg);
      box.appendChild(row);
    });
  }

  document.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = parseInt(b.dataset.d, 10);
      if (b.dataset.step === "minimum") minimum = Math.min(5, Math.max(1, minimum + d));
      else reminderWeeks = Math.min(8, Math.max(1, reminderWeeks + d));
      renderSteppers(); persist();
    });
  });

  // Children: editable names. Renaming a child also updates their saved items.
  function childNameError(name, except) {
    if (!name) return t("Skriv et navn.", "Write a name.");
    var dup = (data.people || []).some(function (p, i) { return i !== except && p.toLowerCase() === name.toLowerCase(); });
    return dup ? t("Det finnes allerede et barn med dette navnet.", "A child with this name already exists.") : "";
  }
  function renderPeople() {
    var box = $("people"); box.textContent = "";
    var people = data.people || [];
    if (!people.length) { box.appendChild(el("div", "row", t("Ingen barn lagt til ennå.", "No children added yet."))); return; }
    people.forEach(function (name, idx) {
      var row = el("div", "row child-row");
      var inp = el("input", "field child-name"); inp.value = name; inp.maxLength = 30;
      inp.setAttribute("aria-label", t("Navn på barn", "Child's name"));
      var btn = el("button", "btn ghost", t("Lagre", "Save")); btn.type = "button";
      var err = el("div", "s"); err.style.color = "#B3261E";
      btn.addEventListener("click", function () {
        var v = inp.value.trim();
        var e = childNameError(v, idx);
        if (e) { err.textContent = e; return; }
        var old = data.people[idx];
        if (v === old) { flash(t("Lagret", "Saved")); return; }
        data.people[idx] = v;
        (data.items || []).forEach(function (it) { if (it.p === old) it.p = v; });
        persist(); renderPeople();
      });
      row.appendChild(inp); row.appendChild(btn);
      var wrap = el("div"); wrap.appendChild(row); wrap.appendChild(err);
      box.appendChild(wrap);
    });
  }
  $("addChild").addEventListener("click", function () {
    var inp = $("newChild"); var v = inp.value.trim();
    var e = childNameError(v, -1);
    if (e) { flash(e); return; }
    data.people = (data.people || []).concat([v]);
    inp.value = ""; persist(); renderPeople();
  });
  renderPeople();

  $("addCloth").addEventListener("click", function () {
    var inp = $("newCloth"); var v = inp.value.trim(); if (!v) return;
    if (allClothes().indexOf(v) === -1) extra.push(v);
    inp.value = ""; persist(); renderClothes();
  });

  document.querySelectorAll(".langsw button").forEach(function (b) {
    b.addEventListener("click", function () {
      var en = b.dataset.lang === "en";
      document.documentElement.classList.toggle("en", en);
      document.documentElement.lang = en ? "en" : "nb";
      document.querySelectorAll(".langsw button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      renderSeasons(); renderClothes();
    });
  });

  // Same navigation rule as the other screens
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-go]"); if (!a) return;
    e.preventDefault();
    var view = a.getAttribute("data-go");
    if (window.parent !== window) window.parent.postMessage({ skifteboksenView: view }, "*");
    else window.location.href = view === "home" ? "home.html" : (view + ".html");
  });


  // ---- Data: export and import ----
  $("exportBtn").addEventListener("click", function () {
    SKIFT.exportData().then(function (r) {
      if (r === "cancelled") return;
      flash(r === "shared" ? t("Delt", "Shared") : t("Lagret", "Saved"));
    }, function () { flash(t("Kunne ikke eksportere", "Could not export")); });
  });
  renderSteppers(); renderSeasons(); renderClothes(); renderPrefs();
})();
