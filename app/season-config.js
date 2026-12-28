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
      theme: p.theme || "system",
      addButtons: p.addButtons !== false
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

  // ---- Export and import ----
  // The file is a zip with one JSON file inside. Sharing uses the phone's own share sheet when it exists
  // (iCloud Drive or Files on iPhone, Files, Google Drive or Downloads on Android); otherwise it downloads.
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function exportName() { var d = new Date(); return "skifteboksen-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".zip"; }
  function buildZip(d) {
    var payload = { app: "skifteboksen", format: 1, exportedAt: new Date().toISOString(), data: d };
    var json = new TextEncoder().encode(JSON.stringify(payload, null, 2));
    return fflate.zipSync({ "skifteboksen-data.json": json }, { level: 6 });
  }
  function saveFile(file) {
    var url = URL.createObjectURL(file);
    var a = document.createElement("a");
    a.href = url; a.download = file.name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return "downloaded";
  }
  function exportData() {
    var file = new File([buildZip(load() || { people: [], items: [] })], exportName(), { type: "application/zip" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: "Skifteboksen" }).then(function () { return "shared"; }, function (e) {
        if (e && e.name === "AbortError") return "cancelled";
        return saveFile(file);
      });
    }
    return Promise.resolve(saveFile(file));
  }
  // Reads a zip or a plain JSON file and returns the Skifteboksen data in it, or throws.
  function readImport(file) {
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf), text;
      if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
        var files = fflate.unzipSync(bytes);
        var key = Object.keys(files).filter(function (k) { return /\.json$/i.test(k); })[0];
        if (!key) throw new Error("no-json");
        text = new TextDecoder().decode(files[key]);
      } else {
        text = new TextDecoder().decode(bytes);
      }
      var obj = JSON.parse(text);
      var d = obj && obj.app === "skifteboksen" ? obj.data : obj;
      if (!d || !Array.isArray(d.people) || !Array.isArray(d.items)) throw new Error("bad-file");
      return d;
    });
  }
  function importData(file) {
    return readImport(file).then(function (d) {
      save(d);
      return "imported";
    });
  }
  function markStarted() { try { localStorage.setItem("skifteboksen.started", "1"); } catch (e) {} }
  function started() {
    try { return !!localStorage.getItem("skifteboksen.started") || !!load(); } catch (e) { return true; }
  }

  window.SKIFT = { KEY: KEY, defaults: defaults, load: load, cfg: cfg, save: save, templates: templates, prefs: prefs, applyPrefs: applyPrefs, exportData: exportData, importData: importData, markStarted: markStarted, started: started };
})();
