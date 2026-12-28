// Try on: a figure with no face, with the child's or adult's clothes switched on and off.
// Clothes are matched to a body part by their name. Everything stays on this device.
(function () {
  var TONES = ["#F6D5BC", "#E8B894", "#D39A6E", "#B57B52", "#8A5A3B", "#5C3A25"];
  var COLOURS = ["#7A4FA3", "#E9A6C4", "#6FA8DC", "#F2C14E", "#7FC8A9", "#9D8BB8"];
  var state = { kind: "girl", tone: 1, person: null, off: {} };

  function $(id) { return document.getElementById(id); }
  function isEn() { return document.documentElement.classList.contains("en"); }
  function t(no, en) { return isEn() ? en : no; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }

  var data = SKIFT.load() || { people: [], items: [] };
  if (!data.people || !data.people.length) data.people = ["Barn 1"];
  state.person = data.people[0];

  // Which part of the body a clothing name belongs to. Returns null when it has no drawn part.
  function part(name) {
    var n = (name || "").toLowerCase();
    if (/lue|hatt|hue|cap/.test(n)) return "hat";
    if (/votter|vott/.test(n)) return "hands";
    if (/sokk/.test(n)) return "feet";
    if (/støvl|støvel|sko|sandal|skøyte|løpesko|joggesko|tøfler/.test(n)) return "shoes";
    if (/bukse|shorts|skjørt|tights|leggings/.test(n)) return "bottom";
    if (/jakke|genser|t-skj|skjorte|regn|ull|kjole|drakt|singlet|gensere|topp/.test(n)) return "top";
    return null;
  }

  var child = { headR: 27, headY: 54, shoulder: 92, torsoW: 60, hip: 182, leg: 300, foot: 318, armW: 14 };
  var adult = { headR: 31, headY: 56, shoulder: 104, torsoW: 80, hip: 218, leg: 352, foot: 368, armW: 18 };

  function figure(kind, tone, worn) {
    var grown = kind === "woman" || kind === "man";
    var g = grown ? adult : child;
    var skin = TONES[tone];
    var hairCol = ["#4A2E1B", "#8A5A2B", "#2B1B10", "#C9A46B", "#1F1A17", "#6B4A2E"][tone];
    var cx = 100, L = cx - g.torsoW / 2, R = cx + g.torsoW / 2;
    var parts = [];
    function colourFor(p) {
      var i = (worn[p] || 0);
      return COLOURS[i % COLOURS.length];
    }
    // hair behind the head (long hair)
    if (kind === "girl" || kind === "woman") {
      var hw = g.headR + 6;
      parts.push('<path d="M' + (cx - hw) + ' ' + g.headY + ' Q' + (cx - hw - 4) + ' ' + (g.headY + hw + 40) + ' ' + (cx - hw + 4) + ' ' + (g.headY + hw + (grown ? 70 : 52)) + ' L' + (cx + hw - 4) + ' ' + (g.headY + hw + (grown ? 70 : 52)) + ' Q' + (cx + hw + 4) + ' ' + (g.headY + hw + 40) + ' ' + (cx + hw) + ' ' + g.headY + ' Z" fill="' + hairCol + '"/>');
    }
    // arms (skin)
    parts.push('<rect x="' + (L - g.armW) + '" y="' + (g.shoulder + 2) + '" width="' + g.armW + '" height="' + (g.hip - g.shoulder + 10) + '" rx="' + (g.armW / 2) + '" fill="' + skin + '"/>');
    parts.push('<rect x="' + R + '" y="' + (g.shoulder + 2) + '" width="' + g.armW + '" height="' + (g.hip - g.shoulder + 10) + '" rx="' + (g.armW / 2) + '" fill="' + skin + '"/>');
    // legs (skin)
    parts.push('<rect x="' + (cx - g.torsoW / 2 + 4) + '" y="' + (g.hip - 10) + '" width="' + (g.torsoW / 2 - 4) + '" height="' + (g.leg - g.hip + 10) + '" rx="10" fill="' + skin + '"/>');
    parts.push('<rect x="' + cx + '" y="' + (g.hip - 10) + '" width="' + (g.torsoW / 2 - 4) + '" height="' + (g.leg - g.hip + 10) + '" rx="10" fill="' + skin + '"/>');
    // torso (skin, base layer)
    parts.push('<rect x="' + L + '" y="' + g.shoulder + '" width="' + g.torsoW + '" height="' + (g.hip - g.shoulder + 10) + '" rx="' + (grown ? 22 : 16) + '" fill="' + skin + '"/>');
    // feet (skin)
    parts.push('<ellipse cx="' + (cx - g.torsoW / 4) + '" cy="' + g.foot + '" rx="13" ry="6" fill="' + skin + '"/>');
    parts.push('<ellipse cx="' + (cx + g.torsoW / 4) + '" cy="' + g.foot + '" rx="13" ry="6" fill="' + skin + '"/>');
    // head (no face)
    parts.push('<circle cx="' + cx + '" cy="' + g.headY + '" r="' + g.headR + '" fill="' + skin + '"/>');
    // short hair on top of the head
    if (kind === "boy" || kind === "man") {
      parts.push('<path d="M' + (cx - g.headR) + ' ' + g.headY + ' Q' + (cx - g.headR) + ' ' + (g.headY - g.headR - 10) + ' ' + cx + ' ' + (g.headY - g.headR - 6) + ' Q' + (cx + g.headR) + ' ' + (g.headY - g.headR - 10) + ' ' + (cx + g.headR) + ' ' + g.headY + ' Q' + (cx + g.headR - 6) + ' ' + (g.headY - g.headR * 0.45) + ' ' + cx + ' ' + (g.headY - g.headR * 0.45) + ' Q' + (cx - g.headR + 6) + ' ' + (g.headY - g.headR * 0.45) + ' ' + (cx - g.headR) + ' ' + g.headY + ' Z" fill="' + hairCol + '"/>');
    }
    if (kind === "girl" || kind === "woman") {
      parts.push('<path d="M' + (cx - g.headR - 1) + ' ' + g.headY + ' Q' + (cx - g.headR) + ' ' + (g.headY - g.headR - 12) + ' ' + cx + ' ' + (g.headY - g.headR - 8) + ' Q' + (cx + g.headR) + ' ' + (g.headY - g.headR - 12) + ' ' + (cx + g.headR + 1) + ' ' + g.headY + ' Q' + (cx + g.headR - 8) + ' ' + (g.headY - g.headR * 0.5) + ' ' + cx + ' ' + (g.headY - g.headR * 0.5) + ' Q' + (cx - g.headR + 8) + ' ' + (g.headY - g.headR * 0.5) + ' ' + (cx - g.headR - 1) + ' ' + g.headY + ' Z" fill="' + hairCol + '"/>');
    }
    // clothing layers, drawn over the body
    if (worn.bottom !== undefined) {
      parts.push('<rect x="' + (cx - g.torsoW / 2 + 2) + '" y="' + (g.hip - 12) + '" width="' + (g.torsoW / 2 - 2) + '" height="' + (g.leg - g.hip + 14) + '" rx="10" fill="' + colourFor("bottom") + '"/>');
      parts.push('<rect x="' + cx + '" y="' + (g.hip - 12) + '" width="' + (g.torsoW / 2 - 2) + '" height="' + (g.leg - g.hip + 14) + '" rx="10" fill="' + colourFor("bottom") + '"/>');
    }
    if (worn.top !== undefined) {
      parts.push('<rect x="' + (L - g.armW - 1) + '" y="' + (g.shoulder - 2) + '" width="' + (g.armW + 2) + '" height="' + (g.hip - g.shoulder - 30) + '" rx="' + (g.armW / 2 + 1) + '" fill="' + colourFor("top") + '"/>');
      parts.push('<rect x="' + (R - 1) + '" y="' + (g.shoulder - 2) + '" width="' + (g.armW + 2) + '" height="' + (g.hip - g.shoulder - 30) + '" rx="' + (g.armW / 2 + 1) + '" fill="' + colourFor("top") + '"/>');
      parts.push('<rect x="' + L + '" y="' + (g.shoulder - 2) + '" width="' + g.torsoW + '" height="' + (g.hip - g.shoulder + 6) + '" rx="' + (grown ? 22 : 16) + '" fill="' + colourFor("top") + '"/>');
    }
    if (worn.shoes !== undefined) {
      parts.push('<ellipse cx="' + (cx - g.torsoW / 4) + '" cy="' + (g.foot + 1) + '" rx="15" ry="8" fill="' + colourFor("shoes") + '"/>');
      parts.push('<ellipse cx="' + (cx + g.torsoW / 4) + '" cy="' + (g.foot + 1) + '" rx="15" ry="8" fill="' + colourFor("shoes") + '"/>');
    }
    if (worn.feet !== undefined) {
      parts.push('<rect x="' + (cx - g.torsoW / 2 + 4) + '" y="' + (g.leg - 14) + '" width="' + (g.torsoW / 2 - 4) + '" height="14" rx="6" fill="' + colourFor("feet") + '"/>');
      parts.push('<rect x="' + cx + '" y="' + (g.leg - 14) + '" width="' + (g.torsoW / 2 - 4) + '" height="14" rx="6" fill="' + colourFor("feet") + '"/>');
    }
    if (worn.hands !== undefined) {
      parts.push('<circle cx="' + (L - g.armW / 2) + '" cy="' + (g.hip + 6) + '" r="' + (g.armW / 2 + 2) + '" fill="' + colourFor("hands") + '"/>');
      parts.push('<circle cx="' + (R + g.armW / 2) + '" cy="' + (g.hip + 6) + '" r="' + (g.armW / 2 + 2) + '" fill="' + colourFor("hands") + '"/>');
    }
    if (worn.hat !== undefined) {
      parts.push('<path d="M' + (cx - g.headR - 3) + ' ' + (g.headY - 4) + ' Q' + (cx - g.headR - 3) + ' ' + (g.headY - g.headR - 16) + ' ' + cx + ' ' + (g.headY - g.headR - 16) + ' Q' + (cx + g.headR + 3) + ' ' + (g.headY - g.headR - 16) + ' ' + (cx + g.headR + 3) + ' ' + (g.headY - 4) + ' Z" fill="' + colourFor("hat") + '"/>');
      parts.push('<rect x="' + (cx - g.headR - 5) + '" y="' + (g.headY - 8) + '" width="' + (2 * g.headR + 10) + '" height="7" rx="3.5" fill="' + colourFor("hat") + '"/>');
    }
    return '<svg viewBox="0 0 200 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' + parts.join("") + '</svg>';
  }

  // What is worn: one entry per body part that has a switched-on item.
  function wornParts() {
    var worn = {};
    var items = (data.items || []).filter(function (i) { return i.p === state.person; });
    var seen = {};
    items.forEach(function (i) {
      var p = part(i.n);
      if (!p || state.off[i.n]) return;
      if (worn[p] === undefined) worn[p] = Object.keys(seen).length;
      seen[i.n] = true;
    });
    // a fixed colour index per part, so colours stay put when items are toggled
    Object.keys(worn).forEach(function (p, idx) { worn[p] = idx; });
    return worn;
  }

  function render() {
    $("figure").textContent = "";
    var holder = el("div"); holder.innerHTML = figure(state.kind, state.tone, wornParts());
    $("figure").appendChild(holder.firstChild);

    document.querySelectorAll("#kinds .chip").forEach(function (b) {
      var on = b.dataset.kind === state.kind; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
    var tones = $("tones"); tones.textContent = "";
    TONES.forEach(function (c, i) {
      var b = el("button", "sw" + (i === state.tone ? " on" : "")); b.type = "button";
      b.style.background = c;
      b.setAttribute("aria-label", t("Hudfarge " + (i + 1), "Skin tone " + (i + 1)));
      b.setAttribute("aria-pressed", i === state.tone);
      b.addEventListener("click", function () { state.tone = i; render(); });
      tones.appendChild(b);
    });
    var people = $("people"); people.textContent = "";
    data.people.forEach(function (p) {
      var b = el("button", "chip" + (p === state.person ? " on" : ""), p); b.type = "button";
      b.setAttribute("aria-pressed", p === state.person);
      b.addEventListener("click", function () { state.person = p; state.off = {}; render(); });
      people.appendChild(b);
    });
    var list = $("clothes"); list.textContent = "";
    var items = (data.items || []).filter(function (i) { return i.p === state.person; });
    if (!items.length) { list.appendChild(el("div", "empty", t("Ingen klær for denne personen ennå.", "No clothes for this person yet."))); return; }
    var seen = {};
    items.forEach(function (i) {
      if (seen[i.n]) return; seen[i.n] = true;
      var row = el("div", "cl");
      var left = el("div"); left.appendChild(el("div", "n", i.n));
      var p = part(i.n);
      left.appendChild(el("div", "s", p ? t("Vises på figuren", "Shown on the figure") : t("Vises ikke på figuren", "Not shown on the figure")));
      row.appendChild(left);
      var on = !state.off[i.n];
      var sw = el("button", "switch"); sw.type = "button"; sw.setAttribute("role", "switch");
      sw.setAttribute("aria-checked", on); sw.setAttribute("aria-label", i.n);
      sw.addEventListener("click", function () { state.off[i.n] = !state.off[i.n]; render(); });
      row.appendChild(sw);
      list.appendChild(row);
    });
  }

  document.querySelectorAll("#kinds .chip").forEach(function (b) {
    b.addEventListener("click", function () { state.kind = b.dataset.kind; render(); });
  });
  document.querySelectorAll(".langsw button").forEach(function (b) {
    b.addEventListener("click", function () {
      var en = b.dataset.lang === "en";
      document.documentElement.classList.toggle("en", en);
      document.documentElement.lang = en ? "en" : "nb";
      document.querySelectorAll(".langsw button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      render();
    });
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-go]"); if (!a) return;
    e.preventDefault();
    var view = a.getAttribute("data-go");
    if (window.parent !== window) window.parent.postMessage({ skifteboksenView: view }, "*");
    else window.location.href = { home: "./home.html", add: "add.html", next: "status.html", profile: "profile.html" }[view] || "./home.html";
  });
  window.addEventListener("message", function (e) { if (e.data && e.data.refresh) { data = SKIFT.load() || data; render(); } });

  render();
})();
