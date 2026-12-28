// Shared settings for every app screen: seasons, the clothes linked to each season, the minimum and the reminder.
// Stored on this device under the same key as the clothes data, in data.settings.
(function () {
  var KEY = "skifteboksen.v1";
  function defaults() {
    return [
      { key: "vinter", no: "Vinter", en: "Winter", start: 12, items: ["Vinterjakke", "Vinterbukse", "Lue", "Votter", "Ullundertøy", "Varme sokker", "Vinterstøvler"] },
      { key: "var", no: "Vår", en: "Spring", start: 3, items: ["Regnjakke", "Lette bukser", "Gensere", "Regnstøvler"] },
      { key: "sommer", no: "Sommer", en: "Summer", start: 6, items: ["Shorts", "T-skjorter", "Solhatt", "Solbriller", "Badetøy", "Sandaler"] },
      { key: "host", no: "Høst", en: "Autumn", start: 9, items: ["Høstjakke", "Regntøy", "Gensere", "Joggesko"] }
    ];
  }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY) || "null"); return d && Array.isArray(d.items) ? d : null; }
    catch (e) { return null; }
  }
  function cfg(d) {
    var s = (d && d.settings) || {};
    return {
      minimum: s.minimum || 2,
      reminderWeeks: s.reminderWeeks || 4,
      seasons: (s.seasons && s.seasons.length) ? s.seasons : defaults(),
      extra: s.extraClothes || []
    };
  }
  function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
  function templates(d) {
    return cfg(d).seasons.map(function (x) { return { id: x.key, no: x.no, en: x.en, items: x.items.slice() }; });
  }

  function prefs(d) {
    var s = (d && d.settings) || {};
    var n = s.notify || {};
    var p = s.prefs || {};
    return {
      notify: { on: !!n.on, time: n.time || "18:00" },
      text: p.text || "standard",
      theme: p.theme || "system"
    };
  }
  var DARK_CSS = "html.dark{--page:#1B1424;--card:#2A2034;--lilac:#3A2C4D;--ink:#F3EEF9;--muted:#BBAED0;--line:#43375A;--deep:#4A3A62}";
  function applyPrefs(doc) {
    var p = prefs(load());
    var root = doc.documentElement;
    var sys = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var dark = p.theme === "dark" || (p.theme === "system" && sys);
    root.classList.toggle("dark", dark);
    root.style.zoom = p.text === "large" ? "1.15" : p.text === "small" ? "0.9" : "";
    var st = doc.getElementById("skift-theme");
    if (!st) { st = doc.createElement("style"); st.id = "skift-theme"; doc.head.appendChild(st); }
    st.textContent = DARK_CSS;
  }
  applyPrefs(document);
  window.addEventListener("message", function (e) { if (e.data && e.data.refresh) applyPrefs(document); });
  window.SKIFT = { KEY: KEY, defaults: defaults, load: load, cfg: cfg, save: save, templates: templates, prefs: prefs, applyPrefs: applyPrefs };
})();
