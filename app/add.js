// Skifteboksen – legg til klær. All data stays on this device (localStorage). No server calls.
(function () {
  var KEY = "skifteboksen.v1";
  // Sports clothes differ by climate and season. Each entry lists the seasons it is usually needed.
  var SPORTS = [
    { n: "Ski og langrenn", s: "vinter", en: "winter", seasons: ["winter"] },
    { n: "Skøyter", s: "vinter", en: "winter", seasons: ["winter"] },
    { n: "Svømmeutstyr", s: "hele året", en: "all year", seasons: ["winter", "spring", "summer", "autumn"] },
    { n: "Løpesko", s: "hele året", en: "all year", seasons: ["winter", "spring", "summer", "autumn"] },
    { n: "Sykkelklær", s: "vår og sommer", en: "spring and summer", seasons: ["spring", "summer"] },
    { n: "Fotballdrakt", s: "vår og sommer", en: "spring and summer", seasons: ["spring", "summer"] },
    { n: "Regnklær til sport", s: "vår og høst", en: "spring and autumn", seasons: ["spring", "autumn"] }
  ];
  var DEFAULT = {
    people: ["Barn 1", "Barn 2", "Mamma"],
    categories: ["Vinterjakke", "Vanter", "Støvler"],
    items: []
  };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT));
      var data = JSON.parse(raw);
      data.people = data.people || DEFAULT.people.slice();
      data.categories = data.categories || DEFAULT.categories.slice();
      data.items = data.items || [];
      if (!data.sports) data.sports = SPORTS.map(function (x) { return x.n; });
      return data;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT));
    }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }

  var data = load();
  if (!data.sports) data.sports = SPORTS.map(function (x) { return x.n; });
  function sportInfo(name) {
    return SPORTS.filter(function (x) { return x.n === name; })[0] || null;
  }
  var sel = { person: data.people[0], cat: data.categories[0] };

  var $ = function (id) { return document.getElementById(id); };

  function chip(label, on, attr) {
    var b = document.createElement("button");
    b.className = "chip" + (on ? " on" : "");
    b.textContent = label;
    b.dataset[attr.key] = attr.value;
    return b;
  }

  function renderPeople() {
    var box = $("people");
    box.innerHTML = "";
    data.people.forEach(function (p) {
      box.appendChild(chip(p, sel.person === p, { key: "person", value: p }));
    });
  }

  function renderCats() {
    var box = $("cats");
    box.innerHTML = "";
    data.categories.forEach(function (c) {
      box.appendChild(chip(c, sel.cat === c, { key: "cat", value: c }));
    });
    var add = document.createElement("button");
    add.className = "chip dash";
    add.id = "openNew";
    add.textContent = document.documentElement.classList.contains("en") ? "+ New category" : "+ Ny kategori";
    box.appendChild(add);
  }

  function renderSports() {
    var box = $("sports");
    box.innerHTML = "";
    data.sports.forEach(function (name) {
      var info = sportInfo(name);
      var en = document.documentElement.classList.contains("en");
      var label = name + (info ? " · " + (en ? info.en : info.s) : "");
      box.appendChild(chip(label, sel.cat === name, { key: "cat", value: name }));
    });
  }

  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }

  // Custom categories are device-wide, not per child (as agreed).
  function addCategory() {
    var name = $("newcatName").value.trim();
    if (!name) { $("err").textContent = document.documentElement.classList.contains("en") ? "Write a name for the category." : "Skriv et navn på kategorien."; return; }
    var exists = data.categories.some(function (c) { return c.toLowerCase() === name.toLowerCase(); });
    if (exists) { $("err").textContent = document.documentElement.classList.contains("en") ? "That category already exists." : "Den kategorien finnes allerede."; return; }
    data.categories.push(name);
    sel.cat = name;
    if (!save(data)) { $("err").textContent = "Kunne ikke lagre på denne enheten."; return; }
    $("newcatName").value = "";
    $("newcat").classList.remove("open");
    $("err").textContent = "";
    renderCats();
    toast(document.documentElement.classList.contains("en") ? "Category saved" : "Kategori lagret");
  }

  var SPARE_NAME = "Skifteklær";
  var SPARE_DEFAULT = { no: "Undertøy, sokker, bukse, genser og et ekstra varmlag", en: "Underwear, socks, trousers, a top and an extra warm layer" };
  var noteTouched = false;
  function updateCounter() { $("counter").textContent = $("note").value.length + " / 140"; }
  function isEnNow() { return document.documentElement.classList.contains("en"); }
  function spareDefault() { return isEnNow() ? SPARE_DEFAULT.en : SPARE_DEFAULT.no; }
  function refreshNewcat() {
    $("newcatName").placeholder = isEnNow() ? "Name of the category" : "Navn på kategori";
  }
  function refreshNotePlaceholder() {
    $("note").placeholder = isEnNow() ? "Write a note, for example \"for the winter cabin\"" : "Skriv et notat, for eksempel \"til vinterhytta\"";
  }
  function renderSpare() {
    var box = $("spare");
    box.innerHTML = "";
    box.appendChild(chip(isEnNow() ? "Spare set" : "Skifteklær", sel.cat === SPARE_NAME, { key: "cat", value: SPARE_NAME }));
  }
  // Selecting a category: spare clothes gets an editable default note, unless the user already typed one.
  function selectCat(name) {
    var previous = sel.cat;
    sel.cat = name;
    if (name === SPARE_NAME && !noteTouched) $("note").value = spareDefault(); updateCounter();
    if (previous === SPARE_NAME && name !== SPARE_NAME && !noteTouched) $("note").value = ""; updateCounter();
    renderCats(); renderSports(); renderSpare();
  }
  function saveItem() {
    var info = sportInfo(sel.cat);
    var item = { n: sel.cat, cat: sel.cat, p: sel.person, d: false, sport: !!info, seasons: info ? info.seasons : null, at: new Date().toISOString() };
    var note = $("note").value.trim();
    if (note) item.note = note.slice(0, 140);
    if (photo) item.photo = photo;
    data.items.push(item);
    if (!save(data)) { data.items.pop(); $("err").textContent = isEnNow() ? "Could not save on this device (the photo may be too large)." : "Kunne ikke lagre på denne enheten (bildet kan være for stort)."; return; }
    resetPhoto();
    toast(document.documentElement.classList.contains("en") ? "Saved to " + sel.person : "Lagret for " + sel.person);
    noteTouched = false;
    $("note").value = sel.cat === SPARE_NAME ? spareDefault() : ""; updateCounter();
  }

  // Events
  $("people").addEventListener("click", function (e) {
    var b = e.target.closest("[data-person]"); if (!b) return;
    sel.person = b.dataset.person; renderPeople(); if (typeof renderTemplates === "function") renderTemplates();
  });
  $("cats").addEventListener("click", function (e) {
    if (e.target.id === "openNew") { $("newcat").classList.add("open"); $("newcatName").focus(); return; }
    var b = e.target.closest("[data-cat]"); if (!b) return;
    selectCat(b.dataset.cat);
  });
  $("sports").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    selectCat(b.dataset.cat);
  });
  $("spare").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    selectCat(b.dataset.cat);
  });
  $("note").addEventListener("input", function () { noteTouched = true; updateCounter(); });
  $("newcatSave").addEventListener("click", addCategory);
  $("newcatName").addEventListener("keydown", function (e) { if (e.key === "Enter") addCategory(); });
  $("save").addEventListener("click", saveItem);
  // Photo: the choice sheet (take a photo, choose a photo, or fill in the form)
  var photo = null;
  var snapHTML = $("snap").innerHTML;
  function openSheet() { $("sheet").hidden = false; $("optCamera").focus(); }
  function closeSheet() { $("sheet").hidden = true; $("snap").focus(); }
  $("snap").addEventListener("click", openSheet);
  $("optCancel").addEventListener("click", closeSheet);
  $("sheet").addEventListener("click", function (e) { if (e.target === this) closeSheet(); });
  $("optCamera").addEventListener("click", function () { $("camIn").click(); });
  $("optGallery").addEventListener("click", function () { $("galIn").click(); });
  $("optForm").addEventListener("click", function () {
    $("sheet").hidden = true;
    $("cats").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("camIn").addEventListener("change", function () { onPick(this); });
  $("galIn").addEventListener("change", function () { onPick(this); });
  // Shrinks the photo so it fits on the phone, as a JPEG data string
  function readPhoto(f) {
    return createImageBitmap(f).then(function (img) {
      var s = Math.min(1, 480 / Math.max(img.width, img.height));
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      if (img.close) img.close();
      return c.toDataURL("image/jpeg", 0.72);
    });
  }
  function onPick(input) {
    var f = input.files && input.files[0]; input.value = "";
    $("sheet").hidden = true;
    if (!f) return;
    readPhoto(f).then(function (data) { photo = data; showPhoto(); }, function () {
      toast(isEnNow() ? "Could not read the photo" : "Kunne ikke lese bildet");
    });
  }
  function showPhoto() {
    var b = $("snap"); b.textContent = "";
    var im = document.createElement("img"); im.src = photo; im.className = "photo-preview";
    im.alt = isEnNow() ? "Chosen photo" : "Valgt bilde";
    b.appendChild(im);
    var cap = document.createElement("span"); cap.className = "photo-title";
    cap.textContent = isEnNow() ? "Photo added. Tap to change" : "Bilde lagt til. Trykk for å endre";
    b.appendChild(cap);
  }
  function resetPhoto() { photo = null; $("snap").innerHTML = snapHTML; }

  // Language switch (same markup as the website)
  document.querySelectorAll(".langsw button").forEach(function (b) {
    b.addEventListener("click", function () {
      var en = b.dataset.lang === "en";
      document.documentElement.classList.toggle("en", en);
      document.documentElement.lang = en ? "en" : "nb";
      document.querySelectorAll(".langsw button").forEach(function (x) { x.classList.toggle("on", x === b); });
      renderCats(); renderSports(); renderSpare(); refreshNotePlaceholder(); refreshNewcat();
      if (sel.cat === SPARE_NAME && !noteTouched) $("note").value = spareDefault(); updateCounter();
    });
  });


  // Templates: one list for children and adults. Applying a template adds its items for the chosen nickname.
  var SPORT_TEMPLATE = { id: "sport", no: "Sport", en: "Sport", items: ["Ski og langrenn", "Skøyter", "Svømmeutstyr", "Løpesko", "Sykkelklær", "Fotballdrakt", "Regnklær til sport"] };
  var TEMPLATES = SKIFT.templates(SKIFT.load()).concat([SPORT_TEMPLATE]);
  var selTpl = TEMPLATES[0].id;

  function isEn() { return document.documentElement.classList.contains("en"); }

  function renderTemplates() {
    var box = $("tpls");
    box.innerHTML = "";
    TEMPLATES.forEach(function (t) {
      box.appendChild(chip(isEn() ? t.en : t.no, selTpl === t.id, { key: "tpl", value: t.id }));
    });
    var t = TEMPLATES.filter(function (x) { return x.id === selTpl; })[0];
    $("tplPreview").textContent = (isEn() ? "Adds: " : "Legger til: ") + t.items.join(", ") + (isEn() ? " — for " : " — for ") + sel.person + ".";
    $("applyTplNo").textContent = "Legg til malen for " + sel.person;
    $("applyTplEn").textContent = "Add template for " + sel.person;
  }

  function applyTemplate() {
    var t = TEMPLATES.filter(function (x) { return x.id === selTpl; })[0];
    var added = 0;
    t.items.forEach(function (name) {
      var exists = data.items.some(function (i) { return i.p === sel.person && i.n === name; });
      if (exists) return;
      var info = sportInfo(name);
      data.items.push({ n: name, cat: name, p: sel.person, d: false, sport: !!info, seasons: info ? info.seasons : [t.id], template: t.id, at: new Date().toISOString() });
      added++;
    });
    if (!save(data)) { $("err").textContent = "Kunne ikke lagre på denne enheten."; return; }
    toast(isEn() ? added + " items added for " + sel.person : added + " klær lagt til for " + sel.person);
  }

  $("tpls").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tpl]"); if (!b) return;
    selTpl = b.dataset.tpl; renderTemplates();
  });
  $("applyTpl").addEventListener("click", applyTemplate);

  window.addEventListener("message", function (e) {
    if (!(e.data && e.data.refresh)) return;
    TEMPLATES = SKIFT.templates(SKIFT.load()).concat([SPORT_TEMPLATE]);
    if (!TEMPLATES.some(function (x) { return x.id === selTpl; })) selTpl = TEMPLATES[0].id;
    renderTemplates();
  });
  renderPeople();
  renderCats();
  renderSports();
  renderSpare();
  refreshNotePlaceholder();
  refreshNewcat();
  renderTemplates();
})();
