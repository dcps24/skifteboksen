(function () {
  var KEY = "skifteboksen.v1", MIN = 2, SPARE = "Skifteklær";
  var NEXT = [];
  var CATS = [
    { no: "Jakker", en: "Jackets", icon: '<path d="M8.5 3.5 L4 6 L2.8 10.2 L5.5 11 V20.5 H18.5 V11 L21.2 10.2 L20 6 L15.5 3.5"/><path d="M8.5 3.5 Q12 7.8 15.5 3.5"/><path d="M12 8 V20.5"/>' },
    { no: "Bukser", en: "Trousers", icon: '<path d="M5.5 3.5 H18.5 L19.5 6 L17.5 20.5 H13.2 L12 10.5 L10.8 20.5 H6.5 L4.5 6 Z"/>' },
    { no: "Ullundertøy", en: "Base layers", icon: '<path d="M10 4.5 a2 2 0 0 1 4 0 V14 a4 4 0 1 1 -4 0 Z"/><path d="M12 9.5 V17"/><path d="M17 6.5 h2.5 M17 9.5 h2.5"/>' },
    { no: "Regntøy", en: "Rainwear", icon: '<path d="M3 12.5 a9 9 0 0 1 18 0 Z"/><path d="M12 12.5 V19 a2 2 0 0 1 -4 0"/>' },
    { no: "Sko", en: "Shoes", icon: '<path d="M5 3.5 H10.5 V12 L17 14.2 C18.4 14.7 19.5 15.7 19.5 17.1 V19 H5 Z"/>' },
    { no: "Lue og votter", en: "Hats & gloves", icon: '<path d="M4.5 14 V11.5 C4.5 7 7.8 4 12 4 S19.5 7 19.5 11.5 V14"/><rect x="4.5" y="14" width="15" height="3.5" rx="1.2"/>' }
  ];
  function isEn() { return document.documentElement.classList.contains("en"); }
  function t(no, en) { return isEn() ? en : no; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || "null"); return d && Array.isArray(d.items) ? d : null; } catch (e) { return null; } }
  function nextSwitch(now) {
    var starts = NEXT.map(function (x) { return x.start; }).sort(function (a, b) { return a - b; });
    for (var y = now.getFullYear(); y <= now.getFullYear() + 1; y++) for (var i = 0; i < starts.length; i++) { var d = new Date(y, starts[i] - 1, 1); if (d > now) return d; }
    return null;
  }
  function seasonFor(date) { for (var i = 0; i < NEXT.length; i++) if (NEXT[i].start === date.getMonth() + 1) return NEXT[i]; return null; }
  function have(data, p, n) { var c = 0; data.items.forEach(function (i) { if (i.p === p && i.n === n) c++; }); return c; }
  function dateText(d) { var m = isEn() ? ["January","February","March","April","May","June","July","August","September","October","November","December"] : ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"]; return isEn() ? m[d.getMonth()] + " " + d.getDate() : d.getDate() + ". " + m[d.getMonth()]; }

  function renderCats() {
    var box = document.getElementById("cats"); box.textContent = "";
    CATS.forEach(function (c) {
      var b = el("button", "cat"); b.type = "button"; b.setAttribute("data-go", "add");
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24"); svg.innerHTML = c.icon;
      b.appendChild(svg);
      b.appendChild(el("span", "", t(c.no, c.en)));
      box.appendChild(b);
    });
  }

  function renderSummary(data) {
    var now = new Date(), target = nextSwitch(now), season = target ? seasonFor(target) : null;
    var key = document.getElementById("sumKey"), val = document.getElementById("sumVal"), left = document.getElementById("sumLeft"), miss = document.getElementById("sumMissing"), bar = document.getElementById("sumBar");
    key.textContent = t("Neste sesong", "Next season");
    if (!data || !season) { val.textContent = t("Legg til klær for å starte", "Add clothes to get started"); left.textContent = ""; miss.textContent = ""; bar.style.width = "0"; return; }
    var days = Math.ceil((target - now) / 86400000);
    val.textContent = t(season.no + " starter " + dateText(target), season.en + " starts " + dateText(target));
    left.textContent = t("Om " + days + " dager", days + " days left");
    var people = data.people || [], required = season.items.concat([SPARE]), total = 0, ready = 0, missing = 0;
    people.forEach(function (p) { required.forEach(function (n) { total++; var h = have(data, p, n); if (h >= MIN) ready++; else missing += MIN - h; }); });
    miss.textContent = t(missing + " mangler", missing + " missing");
    bar.style.width = total ? Math.round((ready / total) * 100) + "%" : "0";
  }

  function renderMissing(data) {
    var box = document.getElementById("missing"); box.textContent = "";
    if (!data) { var e = el("div", "empty", t("Ingen klær er lagt til ennå.", "No clothes have been added yet.")); box.appendChild(e); return; }
    var now = new Date(), target = nextSwitch(now), season = target ? seasonFor(target) : null;
    if (!season) return;
    var rows = [];
    (data.people || []).forEach(function (p) {
      season.items.concat([SPARE]).forEach(function (n) { var h = have(data, p, n); if (h < MIN) rows.push({ p: p, n: n, m: MIN - h }); });
    });
    if (!rows.length) { box.appendChild(el("div", "empty", t("Alt er klart til neste sesong.", "Everything is ready for next season."))); return; }
    var list = el("div", "list");
    rows.slice(0, 4).forEach(function (r) {
      var row = el("div", "item");
      var left = el("div"); left.appendChild(el("div", "t", r.n)); left.appendChild(el("div", "s", r.p));
      row.appendChild(left);
      var side = el("div", "side");
      side.appendChild(el("span", "miss", t("Mangler " + r.m, "Missing " + r.m)));
      var plus = el("button", "plus1", "+1");
      plus.type = "button";
      plus.setAttribute("aria-label", t("Legg til ett " + r.n + " for " + r.p, "Add one " + r.n + " for " + r.p));
      plus.addEventListener("click", function () { addOne(r.p, r.n); });
      if (SKIFT.prefs(load()).addButtons) side.appendChild(plus);
      row.appendChild(side);
      list.appendChild(row);
    });
    box.appendChild(list);
  }

  // One tap adds a single item for that child, so a missing item can be filled without the full form.
  function addOne(person, name) {
    var data = load() || { people: [], categories: [], items: [], sports: [] };
    data.items = data.items || [];
    data.items.push({ n: name, cat: name, p: person, d: false, sport: false, seasons: null, at: new Date().toISOString() });
    SKIFT.save(data);
    refresh();
  }

  function refresh() {
    var d = load(), c = SKIFT.cfg(d);
    MIN = c.minimum; NEXT = c.seasons;
    renderCats(); renderSummary(d); renderMissing(d);
  }
  window.addEventListener("message", function (e) { if (e.data && e.data.refresh) refresh(); });

  // Navigation: tell the page that contains this screen which view to show (no-op when opened alone).
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]"); if (!b) return;
    e.preventDefault();
    var view = b.getAttribute("data-go");
    if (view === "home") return;
    if (window.parent !== window) window.parent.postMessage({ skifteboksenView: view }, "*");
    else window.location.href = { add: "add.html", next: "status.html", profile: "profile.html", tryon: "tryon.html" }[view];
  });

  document.querySelectorAll(".langsw button").forEach(function (b) {
    b.addEventListener("click", function () {
      var en = b.dataset.lang === "en";
      document.documentElement.classList.toggle("en", en);
      document.documentElement.lang = en ? "en" : "nb";
      document.querySelectorAll(".langsw button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      refresh();
    });
  });

  refresh();

  // ---- First launch: import old data or start new ----
  function showWelcome() {
    var wrap = document.createElement("div");
    wrap.className = "welcome";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "welcome-title");
    var box = document.createElement("div"); box.className = "box";
    var title = document.createElement("h2"); title.id = "welcome-title";
    title.innerHTML = '<span class="no">Velkommen</span><span class="en">Welcome</span>';
    var text = document.createElement("p");
    text.innerHTML = '<span class="no">Har du brukt Skifteboksen før? Importer en eksportert fil, eller start med en tom boks.</span><span class="en">Have you used Skifteboksen before? Import an exported file, or start with an empty box.</span>';
    var imp = document.createElement("button"); imp.className = "primary"; imp.type = "button";
    imp.innerHTML = '<span class="no">Importer gamle data</span><span class="en">Import old data</span>';
    var start = document.createElement("button"); start.className = "secondary"; start.type = "button";
    start.innerHTML = '<span class="no">Start på nytt</span><span class="en">Start new</span>';
    box.appendChild(title); box.appendChild(text); box.appendChild(imp); box.appendChild(start);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    var picker = document.createElement("input");
    picker.type = "file"; picker.accept = ".zip,.json,application/zip,application/json"; picker.hidden = true;
    wrap.appendChild(picker);
    imp.addEventListener("click", function () { picker.click(); });
    start.addEventListener("click", function () { SKIFT.markStarted(); wrap.remove(); });
    picker.addEventListener("change", function () {
      var f = this.files && this.files[0]; this.value = ""; if (!f) return;
      SKIFT.importData(f).then(function () { location.reload(); }, function () {
        var e = document.createElement("p"); e.style.color = "#8a2b3c";
        e.innerHTML = '<span class="no">Kunne ikke lese filen. Prøv igjen eller start på nytt.</span><span class="en">Could not read the file. Try again or start new.</span>';
        box.appendChild(e);
      });
    });
  }
  if (!SKIFT.started()) showWelcome();

})();
