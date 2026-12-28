// Skifteboksen – neste sesong. Reads the same device storage as the Add clothes page. No server calls.
(function () {
  var KEY = "skifteboksen.v1";
  var MIN = 2;                 // every item needs at least two, so there is a spare
  var SPARE = "Skifteklær";    // spare clothes for wet days, tracked per child
  var REMIND_DAYS = 28;        // reminder four weeks before the season switch

  // Seasons switch on the first day of a calendar month (as agreed).
  var SEASONS = {
    vinter: { no: "Vinter", en: "Winter", start: 12, items: ["Vinterjakke", "Vinterbukse", "Lue", "Votter", "Ullundertøy", "Varme sokker", "Vinterstøvler"] },
    var:    { no: "Vår", en: "Spring", start: 3, items: ["Regnjakke", "Lette bukser", "Gensere", "Regnstøvler"] },
    sommer: { no: "Sommer", en: "Summer", start: 6, items: ["Shorts", "T-skjorter", "Solhatt", "Solbriller", "Badetøy", "Sandaler"] },
    host:   { no: "Høst", en: "Autumn", start: 9, items: ["Høstjakke", "Regntøy", "Gensere", "Joggesko"] }
  };
  var MONTHS_NO = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
  var MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function isEn() { return document.documentElement.classList.contains("en"); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "null");
      return d && Array.isArray(d.items) ? d : null;
    } catch (e) { return null; }
  }

  // First day of the next season switch after `now`.
  function nextSwitch(now) {
    var starts = [3, 6, 9, 12];
    for (var y = now.getFullYear(); y <= now.getFullYear() + 1; y++) {
      for (var i = 0; i < starts.length; i++) {
        var d = new Date(y, starts[i] - 1, 1);
        if (d > now) return d;
      }
    }
    return null;
  }
  function seasonStartingIn(date) {
    var keys = Object.keys(SEASONS);
    for (var i = 0; i < keys.length; i++) if (SEASONS[keys[i]].start === date.getMonth() + 1) return keys[i];
    return null;
  }
  function daysBetween(a, b) { return Math.ceil((b - a) / 86400000); }
  function dateText(d) {
    var months = isEn() ? MONTHS_EN : MONTHS_NO;
    return isEn() ? months[d.getMonth()] + " " + d.getDate() : d.getDate() + ". " + months[d.getMonth()];
  }
  function seasonName(key) { return isEn() ? SEASONS[key].en : SEASONS[key].no; }

  // How many items with this name the child already has.
  function haveCount(data, person, name) {
    var n = 0;
    data.items.forEach(function (i) { if (i.p === person && i.n === name) n++; });
    return n;
  }

  // Notes the user wrote for items of this name (spare sets can each carry one).
  function notesFor(data, person, name) {
    var out = [];
    data.items.forEach(function (i) {
      if (i.p === person && i.n === name && i.note && out.indexOf(i.note) === -1) out.push(i.note);
    });
    return out;
  }

  function render() {
    var data = load();
    var now = new Date();
    var target = nextSwitch(now);
    var seasonKey = target ? seasonStartingIn(target) : null;
    var children = $("children");
    children.textContent = "";

    if (!data || !data.items.length || !seasonKey) {
      $("empty").hidden = false;
      $("season").hidden = true;
      $("banner").hidden = true;
      return;
    }
    $("empty").hidden = true;

    var reminderFrom = new Date(target.getTime() - REMIND_DAYS * 86400000);
    var daysLeft = daysBetween(now, target);
    var season = SEASONS[seasonKey];

    // Season card: countdown to the switch.
    var sc = $("season");
    sc.hidden = false;
    sc.textContent = "";
    sc.appendChild(el("div", "k", isEn() ? "Next season" : "Neste sesong"));
    sc.appendChild(el("div", "v", seasonName(seasonKey) + (isEn() ? " starts " : " starter ") + dateText(target)));
    sc.appendChild(el("div", "m", isEn() ? daysLeft + " days left" : "Om " + daysLeft + " dager"));

    // Reminder banner: appears four weeks before the switch.
    var banner = $("banner");
    if (now >= reminderFrom) {
      banner.hidden = false;
      banner.textContent = isEn()
        ? "Reminder: " + seasonName(seasonKey) + " starts in " + daysLeft + " days. Check what is missing for each child below."
        : "Påminnelse: " + seasonName(seasonKey) + " starter om " + daysLeft + " dager. Sjekk hva som mangler for hvert barn under.";
    } else {
      banner.hidden = false;
      banner.textContent = isEn()
        ? "The reminder for " + seasonName(seasonKey) + " shows from " + dateText(reminderFrom) + "."
        : "Påminnelsen for " + seasonName(seasonKey) + " vises fra " + dateText(reminderFrom) + ".";
    }

    var required = season.items.concat([SPARE]);

    (data.people || []).forEach(function (person) {
      var rows = required.map(function (name) {
        return { name: name, have: haveCount(data, person, name) };
      });
      var done = rows.filter(function (r) { return r.have >= MIN; }).length;
      var missingCount = rows.reduce(function (sum, r) { return sum + Math.max(0, MIN - r.have); }, 0);

      var card = el("div", "child");
      var head = el("div", "child-head");
      head.appendChild(el("span", "child-name", person));
      head.appendChild(el("span", "child-count", isEn()
        ? done + " of " + rows.length + " ready"
        : done + " av " + rows.length + " klare"));
      card.appendChild(head);

      var bar = el("div", "bar");
      var fill = el("span");
      fill.style.width = Math.round((done / rows.length) * 100) + "%";
      bar.appendChild(fill);
      card.appendChild(bar);

      rows.forEach(function (r) {
        var row = el("div", "row");
        var left = el("div");
        left.appendChild(el("div", "", r.name));
        left.appendChild(el("div", "have", isEn() ? r.have + " of " + MIN : r.have + " av " + MIN));
        notesFor(data, person, r.name).forEach(function (note) {
          left.appendChild(el("div", "have note", (isEn() ? "Note: " : "Notat: ") + note));
        });
        row.appendChild(left);
        if (r.have >= MIN) {
          row.appendChild(el("span", "done", isEn() ? "Ready" : "Klar"));
        } else {
          var m = MIN - r.have;
          row.appendChild(el("span", "miss", isEn()
            ? "Missing " + m
            : "Mangler " + m));
        }
        card.appendChild(row);
      });

      if (missingCount === 0) card.appendChild(el("div", "have", isEn() ? "Nothing missing." : "Ingenting mangler."));
      children.appendChild(card);
    });
  }

  document.querySelectorAll(".langsw button").forEach(function (b) {
    b.addEventListener("click", function () {
      var en = b.dataset.lang === "en";
      document.documentElement.classList.toggle("en", en);
      document.documentElement.lang = en ? "en" : "nb";
      document.querySelectorAll(".langsw button").forEach(function (x) { x.classList.toggle("on", x === b); });
      render();
    });
  });

  render();
})();
