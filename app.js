/* Kiedy wywóz? – śmieci: Słupsk, Ustka i okolice. Cała logika strony. */
(function () {
  "use strict";
  var CFG = window.SMIECI_CONFIG || {};
  // Rodzaje odpadów (kolejność = kolejność na ekranie)
  var FR = [
    { k: "zmieszane", n: "Zmieszane", s: "to, czego nie da się posegregować", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 27a3 3 0 0 1-3 2.600H15a3 3 0 0 1-3-2.600z" fill="#5d6875"/><path d="M6 10h36v6H6z" fill="#38424d"/><path d="M18 5h12v5H18z" fill="#38424d"/><path d="M18 21l1 17M24 21v17M30 21l-1 17" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".85"/></svg>', c: "#374151" },
    { k: "plastik", n: "Metale i tworzywa", s: "kolor żółty", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 27a3 3 0 0 1-3 2.600H15a3 3 0 0 1-3-2.600z" fill="#f5b800"/><path d="M6 10h36v6H6z" fill="#c98f00"/><path d="M18 5h12v5H18z" fill="#c98f00"/><path d="M22 20h4v3l2 3v12h-8V26l2-3z" fill="#fff"/></svg>', c: "#a16207" },
    { k: "papier", n: "Papier", s: "kolor niebieski", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 27a3 3 0 0 1-3 2.600H15a3 3 0 0 1-3-2.600z" fill="#2f7fd6"/><path d="M6 10h36v6H6z" fill="#1d5aa0"/><path d="M18 5h12v5H18z" fill="#1d5aa0"/><path d="M17 21h10l4 4v13H17z" fill="#fff"/><path d="M20 28h8M20 32h8" stroke="#2f7fd6" stroke-width="2"/></svg>', c: "#2563eb" },
    { k: "szklo", n: "Szkło", s: "kolor zielony", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 27a3 3 0 0 1-3 2.600H15a3 3 0 0 1-3-2.600z" fill="#2e9e57"/><path d="M6 10h36v6H6z" fill="#1c6e3a"/><path d="M18 5h12v5H18z" fill="#1c6e3a"/><path d="M22 20h4v5c0 2 3 3 3 6v7H19v-7c0-3 3-4 3-6z" fill="#fff"/></svg>', c: "#15803d" },
    { k: "bio", n: "Bio", s: "kolor brązowy", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 27a3 3 0 0 1-3 2.600H15a3 3 0 0 1-3-2.600z" fill="#8a5a2b"/><path d="M6 10h36v6H6z" fill="#5f3b19"/><path d="M18 5h12v5H18z" fill="#5f3b19"/><path d="M16 37c-2-10 5-16 16-16 0 11-5 17-14 15 2-5 5-8 9-10-5 1-9 5-11 11z" fill="#a8e06c"/></svg>', c: "#92400e" },
    { k: "tekstylia", n: "Odzież i tekstylia", s: "w zawiązanym worku", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 6 4 13l4 11 6-2v20h20V22l6 2 4-11-13-7c-1 4-4 6-7 6s-6-2-7-6z" fill="#17899b"/><path d="M17 6c1 4 4 6 7 6s6-2 7-6l-3-1c-1 2-2 3-4 3s-3-1-4-3z" fill="#0b5a67"/></svg>', c: "#0e7490" },
    { k: "gabaryty", n: "Gabaryty i elektrośmieci", s: "", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v8H8z" fill="#c46bb0"/><path d="M3 25a4.500 4.500 0 0 1 9 0v5h24v-5a4.500 4.500 0 0 1 9 0v13H3z" fill="#9b4a8a"/><path d="M12 30h24v5H12z" fill="#e0a3d2"/><path d="M7 38h5v4H7zM36 38h5v4h-5z" fill="#5f3b19"/></svg>', c: "#b91c1c" },
    { k: "choinki", n: "Choinki", s: "naturalne drzewka, bez ozdób", ic: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M21 38h6v7h-6z" fill="#8a5a2b"/><path d="m24 3 10 13h-5l8 11h-5l8 12H8l8-12h-5l8-11h-5z" fill="#2e9e57"/></svg>', c: "#7e22ce" }
  ];
  var FRK = {}; FR.forEach(function (f) { FRK[f.k] = f; });
  var MIES = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  var MIES_M = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  var DNI = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
  var DNI_K = ["nd", "pn", "wt", "śr", "cz", "pt", "sb"];

  var $ = function (id) { return document.getElementById(id); };
  var DATA = null, GM = null, cur = null, showAll = false, KAWA = null, remOpen = false, lvl = null, VIEW = "start", depth = 0;
  // Przypomnienia w kalendarzu (TRIGGER względem północy dnia wywozu)
  var KIEDY = [
    { v: "-PT6H", t: "Dzień wcześniej o 18:00" },
    { v: "-PT5H", t: "Dzień wcześniej o 19:00" },
    { v: "-PT4H", t: "Dzień wcześniej o 20:00" },
    { v: "-PT3H", t: "Dzień wcześniej o 21:00" },
    { v: "PT5H", t: "Rano w dniu wywozu o 5:00" },
    { v: "PT5H30M", t: "Rano w dniu wywozu o 5:30" },
    { v: "PT6H", t: "Rano w dniu wywozu o 6:00", min: "6:30" },
    { v: "2x", t: "Dwa razy: dzień wcześniej 19:00 i rano 5:30" },
    { v: "", t: "Bez przypomnienia (tylko wpis w kalendarzu)" }
  ];
  function przyp() {
    var p = null; try { p = JSON.parse(ls("smieci_przyp") || "null"); } catch (e) {}
    p = p || {}; if (p.kiedy === undefined) p.kiedy = "-PT5H"; p.fr = p.fr || {};
    return p;
  }
  function savePrzyp(p) { ls("smieci_przyp", JSON.stringify(p)); }
  function kiedyOpts() {
    var g = GM && GM.godz ? GM.godz : "6:00";
    var gm = +g.split(":")[0] * 60 + +(g.split(":")[1] || 0);
    return KIEDY.filter(function (o) { if (!o.min) return true; var m = o.min.split(":"); return gm >= +m[0] * 60 + +m[1]; });
  }
  function kiedyText(v) { var o = KIEDY.filter(function (k) { return k.v === v; })[0]; return o ? o.t : KIEDY[1].t; }

  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l")
      .replace(/\bul\.?\s*/g, "").replace(/[.,\-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function telHref(t) { return "tel:+48" + String(t).replace(/wew.*/, "").replace(/\D/g, ""); }
  function today() {
    var q = new URLSearchParams(location.search).get("dzis");
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
    return iso(new Date());
  }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dt(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diff(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function addDays(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); }
  function longDate(s) { var d = dt(s); return DNI[d.getDay()] + ", " + d.getDate() + " " + MIES[d.getMonth()]; }
  function whenLabel(s, t) {
    var n = diff(t, s);
    if (n === 0) return "Dziś"; if (n === 1) return "Jutro"; if (n === 2) return "Pojutrze";
    return "Za " + n + " dni";
  }
  function inDays(s, t) {
    var n = diff(t, s);
    if (n === 0) return "dziś"; if (n === 1) return "jutro"; if (n === 2) return "pojutrze";
    return "za " + n + " dni";
  }
  function places() { return DATA.places.filter(function (p) { return p.gm === GM.id; }); }

  // ---- numery domów ----
  function numVal(s) { var m = String(s).match(/\d+/); return m ? +m[0] : NaN; }
  function numMatch(list, nr) {
    if (!nr) return false;
    var N = nr.toUpperCase().replace(/\s+/g, "");
    for (var i = 0; i < list.length; i++) {
      var x = String(list[i]).toUpperCase().replace(/\s+/g, "");
      if (x === "*" || x === N) return true;
      var r = x.match(/^(\d+)[A-Z]?[-–](\d+)[A-Z]?$/);
      if (r) { var v = numVal(N); if (v >= +r[1] && v <= +r[2]) return true; }
    }
    return false;
  }
  function needsNumber(e) {
    if (e.w && e.w.indexOf("*") < 0) return true;
    for (var f in e.f) if (e.f[f].some(function (v) { return v[1].length; })) return true;
    return false;
  }

  // ---- terminy dla adresu ----
  function scheduleFor(e, nr) {
    var out = {}, warn = null;
    Object.keys(e.f).forEach(function (f) {
      var vars = e.f[f], pick = vars.filter(function (v) { return v[1].length && numMatch(v[1], nr); });
      if (!pick.length) pick = vars.filter(function (v) { return !v[1].length; });
      if (!pick.length) return;
      var set = {};
      pick.forEach(function (v) { (DATA.groups[v[0]] || []).forEach(function (x) { set[x] = 1; }); });
      out[f] = Object.keys(set).sort();
    });
    if (e.w) {
      if (e.w.indexOf("*") >= 0) warn = "all";
      else if (numMatch(e.w, nr)) warn = "mine";
      else if (!nr) warn = "some";
    }
    return { fr: out, warn: warn };
  }

  // ---- UI: wybór miejsca ----
  function findPlace(name) {
    var k = norm(name), l = places();
    for (var i = 0; i < l.length; i++) if (norm(l[i].n) === k) return l[i];
    return null;
  }
  function suggest() {
    var q = norm($("ulica").value), ul = $("podp");
    if (!q) { ul.hidden = true; ul.innerHTML = ""; return; }
    var a = [], b = [];
    places().forEach(function (s) {
      var k = norm(s.n);
      if (k.indexOf(q) === 0 || k.split(" ").some(function (w) { return w.indexOf(q) === 0; })) a.push(s);
      else if (k.indexOf(q) >= 0) b.push(s);
    });
    var list = a.concat(b).slice(0, 10);
    if (!list.length) {
      ul.innerHTML = '<li class="none">Nie ma takiej ' + (GM.typ === "ulica" ? "ulicy" : "miejscowości ani ulicy") + " w harmonogramie " +
        esc(GM.n.replace("Gmina ", "gminy ").replace("Miasto ", "miasta ").replace("miasta Ustka", "miasta Ustki")) + ". Sprawdź, czy wybrana jest właściwa gmina.</li>";
    } else {
      ul.innerHTML = list.map(function (s, i) { return '<li role="option" tabindex="-1" data-i="' + DATA.places.indexOf(s) + '"' + (i === 0 ? ' class="hl"' : "") + ">" + esc(s.n) + "</li>"; }).join("");
    }
    ul.hidden = false;
  }
  function choose(s) {
    $("ulica").value = s.n;
    $("podp").hidden = true; $("szukaj").open = false;
    cur = s;
    showPick();
    ls("smieci_ulica", s.n);
    var needNr = needsNumber(s);
    $("nrBox").hidden = !needNr;
    if (!needNr) { $("numer").value = ""; ls("smieci_nr", null); }
    render();
  }

  // ---- wybór gminy / miejscowości / ulicy kafelkami ----
  function pcmp(a, b) { return a.localeCompare(b, "pl"); }
  function letterOf(n) { var c = n.charAt(0).toUpperCase(); return /\d/.test(c) ? "1–9" : c; }
  function groups() {
    // wieś -> { self: miejsce bez ulicy, st: [miejsca z ulicą] }
    var g = {};
    places().forEach(function (p) {
      var i = p.n.indexOf(", "), v = i > 0 ? p.n.slice(0, i) : p.n;
      g[v] = g[v] || { self: null, st: [] };
      if (i > 0) g[v].st.push(p); else g[v].self = p;
    });
    return g;
  }
  function tile(label, attr, more) {
    return '<li><button type="button" ' + attr + ">" + esc(label) + (more ? ' <span class="more" aria-hidden="true">›</span>' : "") + "</button></li>";
  }
  function buildTiles() {
    var h = "", lbl;
    if (GM.typ === "ulica") {
      var pl = places().slice().sort(function (a, b) { return pcmp(a.n, b.n); });
      if (!lvl) {
        var L = [];
        pl.forEach(function (p) { var c = letterOf(p.n); if (L.indexOf(c) < 0) L.push(c); });
        L.sort(pcmp);
        h = L.map(function (c) { return tile(c, 'data-lvl="' + esc(c) + '"'); }).join("");
        lbl = "Pierwsza litera ulicy";
      } else {
        h = pl.filter(function (p) { return letterOf(p.n) === lvl; }).map(function (p) { return tile(p.n, 'data-pl="' + DATA.places.indexOf(p) + '"'); }).join("");
        lbl = "Wybierz ulicę";
      }
    } else {
      var g = groups(), V = Object.keys(g).sort(pcmp);
      if (!lvl || !g[lvl]) {
        lvl = null;
        h = V.map(function (v) {
          var x = g[v];
          return x.st.length ? tile(v, 'data-lvl="' + esc(v) + '"', true) : tile(v, 'data-pl="' + DATA.places.indexOf(x.self) + '"');
        }).join("");
        lbl = "Wybierz miejscowość";
      } else {
        var x = g[lvl];
        if (x.self) h += tile(lvl + " – bez ulicy / pozostałe", 'data-pl="' + DATA.places.indexOf(x.self) + '"');
        h += x.st.sort(function (a, b) { return pcmp(a.n, b.n); }).map(function (p) { return tile(p.n.slice(lvl.length + 2), 'data-pl="' + DATA.places.indexOf(p) + '"'); }).join("");
        lbl = "Wybierz ulicę";
      }
    }
    $("ptiles").className = "gtiles" + (GM.typ === "ulica" && !lvl ? " letters" : "");
    $("ptiles").innerHTML = h;
    $("lblUl").textContent = lbl;
  }
  function showStage() {
    $("krokGm").hidden = !!GM; $("pick").hidden = !GM;
    if (!GM) { $("wynik").hidden = true; if (KAWA) KAWA.hidden = true; }
  }
  function showPick() {
    $("wybor").hidden = !!cur || !!(GM && GM.wkr);
    if (GM && GM.blokGab) $("blokInfo").hidden = !!cur;
    if (!cur) buildTiles();
    buildCrumbs();
  }
  // Ścieżka adresu: ‹  Gminy › Gmina › Miejscowość › Ulica – każdy element prowadzi z powrotem do swojego poziomu
  function crumbsList() {
    var L = [{ t: "Gminy", to: "gm" }];
    if (!GM) return L;
    L.push({ t: GM.n.replace("Miasto i Gmina ", "").replace("Gmina ", "gm. ").replace("Miasto ", ""), to: "pl" });
    var v = lvl;
    if (!v && cur && GM.typ !== "ulica" && cur.n.indexOf(", ") > 0) v = cur.n.slice(0, cur.n.indexOf(", "));
    if (!v && cur && GM.typ === "ulica") v = letterOf(cur.n);
    if (v) L.push({ t: GM.typ === "ulica" ? "Litera " + v : v, to: "lvl", v: v });
    if (cur) L.push({ t: cur.n.indexOf(", ") > 0 ? cur.n.slice(cur.n.indexOf(", ") + 2) : cur.n });
    return L;
  }
  function buildCrumbs() {
    var L = crumbsList();
    $("bc").innerHTML = '<button type="button" class="bk" data-back="1" aria-label="Wstecz">‹</button><ol>' +
      L.map(function (c, i) {
        var last = i === L.length - 1;
        return "<li>" + (last ? '<span aria-current="page">' + esc(c.t) + "</span>" : '<button type="button" data-to="' + c.to + '"' + (c.v ? ' data-v="' + esc(c.v) + '"' : "") + ">" + esc(c.t) + "</button>") + "</li>";
      }).join("") + "</ol>" + '<button type="button" class="toMap" data-to="gm">🗺️ Mapa</button>';
  }
  // ---- widoki (zakładki) i historia: przycisk „wstecz” telefonu cofa o jeden krok ----
  function snap() { return { v: VIEW, gm: GM ? GM.id : null, lvl: lvl, pl: cur ? cur.n : null }; }
  function push() { try { history.pushState(snap(), ""); depth++; } catch (e) { } }
  function setView(v) {
    VIEW = v;
    ["start", "t", "polec", "pomoc"].forEach(function (k) { $({ start: "vStart", t: "vTerminy", polec: "vPolec", pomoc: "vPomoc" }[k]).hidden = k !== v; });
    [].forEach.call(document.querySelectorAll(".tabbar button"), function (b) { var on = b.getAttribute("data-v") === v; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (v === "start") startSummary();
    window.scrollTo(0, 0);
  }
  function clearPlace() {
    cur = null; $("ulica").value = ""; $("numer").value = ""; $("nrBox").hidden = true;
  }
  function applyState(st) {
    setView(st.v || "start");
    if ((GM ? GM.id : null) !== (st.gm || null)) setGmina(st.gm || null);
    if (!GM) return;
    lvl = st.lvl || null;
    if (st.pl) { var p = findPlace(st.pl); if (p && (!cur || cur.n !== p.n)) choose(p); else showPick(); }
    else { if (cur) clearPlace(); showPick(); render(); }
  }
  function goBack() {
    if (depth > 0) { history.back(); return; }
    if (cur) { clearPlace(); showPick(); render(); }
    else if (lvl) { lvl = null; showPick(); }
    else if (GM) setGmina(null);
    try { history.replaceState(snap(), ""); } catch (e) { }
    window.scrollTo(0, 0);
  }
  function startSummary() {
    var box = $("startMoj"), go = $("startGo");
    if (!DATA || !GM || !cur) { box.hidden = true; go.hidden = true; $("startWyb").hidden = false; return; }
    var t = today(), fr = scheduleFor(cur, $("numer").value.trim()).fr, byDay = {};
    Object.keys(fr).forEach(function (f) { fr[f].forEach(function (d) { if (d >= t) (byDay[d] = byDay[d] || []).push(f); }); });
    var d0 = Object.keys(byDay).sort()[0];
    box.innerHTML = '<p class="muted small">📍 ' + esc(cur.n) + " · " + esc(GM.n) + "</p>" +
      (d0 ? '<p class="sm-k"><b>' + whenLabel(d0, t) + "</b>" + longDate(d0) + "</p>" + '<ul class="chips">' + byDay[d0].map(function (f) { return chip(f); }).join("") + "</ul>" : "<p>" + (cur.brak ? "Czekamy na harmonogram na " + DATA.rok + " rok." : "Brak kolejnych terminów w harmonogramie.") + "</p>");
    box.hidden = false; go.hidden = false; $("startWyb").hidden = true; document.querySelector("#vStart minutek-okno").setAttribute("tekst", "Pilnuję terminów! O co zapytasz?"); go.textContent = "Wszystkie terminy";
  }
  function goTop() { window.scrollTo(0, 0); }
  function firma() { return (cur && cur.fi) || GM.firma; }
  function pytaj(f) {
    return '<div class="card"><h2 class="h2">Gdzie zapytać o termin</h2><p>Odbiór: ' + esc(f) + '.</p><div class="acts wrap">' +
      '<a class="btn" href="' + telHref(GM.tel) + '">📞 ' + esc(GM.tel) + '</a><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(GM.zrodlo) + '">Strona ze źródłem ↗</a></div></div>';
  }

  // ---- UI: wynik ----
  /* gdy nie ma jeszcze nowych terminów: telefon do firmy i strona gminy */
  function zrGm() {
    var a = 'style="display:inline-flex;align-items:center;min-height:48px;padding:6px 16px;border-radius:12px;background:#fff;color:#14532d;font-weight:700;text-decoration:none"';
    return '<p style="display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0">' + (GM.tel ? '<a ' + a + ' href="tel:+48' + esc(String(GM.tel).split(/[,;\/]/)[0].replace(/\D/g, "")) + '">Zadzwoń: ' + esc(GM.firma) + "</a>" : "") + (GM.zrodlo ? "<a " + a + ' target="_blank" rel="noopener" href="' + esc(GM.zrodlo) + '">Strona gminy</a>' : "") + "</p>";
  }
  function render() {
    var box = $("wynik");
    if (!cur) {
      if (KAWA) KAWA.hidden = true; // kawa dopiero po sprawdzeniu wywozu
    if (GM && GM.wkr) {
        box.innerHTML = '<div class="card warn">🗓️ <b>' + esc(GM.wkr) + "</b> Dodamy terminy, gdy zostaną opublikowane.</div>" + pytaj(GM.firma) + oplCard(GM);
        box.hidden = false; return;
      }
      box.hidden = true; box.innerHTML = ""; return;
    }
    var t = today(), nr = $("numer").value.trim();
    var sc = scheduleFor(cur, nr), fr = sc.fr;
    var byDay = {};
    Object.keys(fr).forEach(function (f) { fr[f].forEach(function (d) { if (d >= t) (byDay[d] = byDay[d] || []).push(f); }); });
    var days = Object.keys(byDay).sort();
    var h = "";

    if (cur.brak) {
      box.innerHTML = '<div class="card warn">🗓️ <b>Harmonogramu na ' + DATA.rok + " rok dla tego adresu jeszcze nie ma.</b> Dodamy terminy, gdy zostaną ogłoszone. Aplikacja pobierze je sama.</div>" + pytaj(firma()) + oplCard(GM);
      box.hidden = false; return;
    }
    if (t < DATA.rok + "-01-01") h += '<div class="card warn">ℹ️ Do 31 grudnia ' + (DATA.rok - 1) + " obowiązuje jeszcze poprzedni harmonogram. Tutaj są terminy <b>od 1 stycznia " + DATA.rok + "</b>.</div>";

    if (sc.warn) {
      var msg = sc.warn === "all" ? "Ta ulica ma <b>osobny harmonogram (utrudniony dojazd)</b>, którego tu jeszcze nie pokazujemy."
        : sc.warn === "mine" ? "Twój numer jest na liście adresów z <b>utrudnionym dojazdem</b> – terminy poniżej mogą być inne."
          : "Część numerów na tej ulicy (" + esc(cur.w.slice(0, 12).join(", ")) + (cur.w.length > 12 ? "…" : "") + ") ma <b>osobny harmonogram (utrudniony dojazd)</b>. Wpisz numer domu.";
      h += '<div class="card warn">⚠️ ' + msg + " Terminy dla takich adresów poda firma odbierająca odpady lub urząd.</div>";
    }

    if (!Object.keys(fr).length) {
      h += '<div class="card warn">Dla tego numeru nie ma terminów w harmonogramie. Sprawdź numer domu albo zapytaj w urzędzie gminy.</div>';
      box.innerHTML = h; box.hidden = false; return;
    }

    if (!days.length) {
      h += '<div class="card hero"><p class="hero-k">Harmonogram ' + (GM.do ? "do " + longDate(GM.do).replace(/^\S+ /, "") : DATA.rok) + " się skończył</p><p>" + (GM.do ? "Terminy na dalszą część roku" : "Nowy harmonogram na " + (DATA.rok + 1)) + " dodamy, gdy tylko gmina je opublikuje.</p>" + zrGm() + "</div>";
    } else {
      var d0 = days[0], n0 = diff(t, d0);
      h += '<div class="card hero">';
      h += '<p class="hero-k">Najbliższy wywóz</p>';
      h += '<p class="hero-d">' + whenLabel(d0, t) + "<span>" + longDate(d0) + "</span></p>";
      h += '<ul class="chips">' + byDay[d0].map(function (f) { return chip(f); }).join("") + "</ul>";
      if (n0 <= 1) h += '<p class="tip">' + (n0 === 0 ? "Pojemniki i worki muszą stać przed posesją do " + esc(GM.godz) + "." : "Wystaw wieczorem albo jutro rano – do " + esc(GM.godz) + ".") + "</p>";
      var gNext = (fr.gabaryty || []).filter(function (d) { return d > t; })[0];
      if (gNext && diff(t, gNext) === 1) h += '<p class="tip gold">Jutro odbiór gabarytów.</p>';
      h += "</div>";
    }

    // koniec harmonogramu gminy – uprzedzamy
    var last = "";
    Object.keys(fr).forEach(function (f) { fr[f].forEach(function (d) { if (d > last) last = d; }); });
    if (days.length && last && diff(t, last) <= 45) h += '<p class="muted small center">Terminy mamy do dnia: ' + longDate(last) + ". Nowe terminy dodamy, gdy gmina je opublikuje – aplikacja pobierze je sama.</p>";

    // kafelki rodzajów (na ekranie pod przyciskami)
    var PRZED = h; h = '<div class="tiles">';
    var nxOf = function (f) { return (fr[f.k] || []).filter(function (d) { return d >= t; })[0] || "9999"; };
    FR.slice().sort(function (a, b) { var x = fr[a.k] ? nxOf(a) : "99999", y = fr[b.k] ? nxOf(b) : "99999"; return x < y ? -1 : x > y ? 1 : 0; }).forEach(function (f) {
      var list = fr[f.k];
      if (!list) {
        return;
      }
      var sub = f.k === "gabaryty" ? GM.gab : f.s;
      var nx = list.filter(function (d) { return d >= t; })[0];
      h += '<div class="tile" style="--c:' + f.c + '"><span class="ti" aria-hidden="true">' + f.ic + "</span><div><b>" + f.n + "</b><small>" + esc(sub) + "</small>" +
        (nx ? '<span class="nx">' + longDate(nx) + " · " + inDays(nx, t) + "</span>" : '<span class="nx muted">brak kolejnych terminów w harmonogramie</span>') + "</div></div>";
    });
    h += "</div>";
    h += oplCard(GM);
    var KAFLE = h; h = PRZED;

    if (days.length) {
      var P = przyp(), opts = kiedyOpts();
      if (!opts.some(function (o) { return o.v === P.kiedy; })) P.kiedy = "-PT5H";
      h += '<details class="rem" id="rem"' + (remOpen ? " open" : "") + '><summary><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/></svg>Kiedy przypomnieć?</summary>' +
        '<label class="lbl" for="remWhen">Kiedy przypomnieć</label><select id="remWhen">' +
        opts.map(function (o) { return '<option value="' + o.v + '"' + (o.v === P.kiedy ? " selected" : "") + ">" + o.t + "</option>"; }).join("") + "</select>" +
        '<span class="lbl">Co dodać do kalendarza</span>' +
        FR.filter(function (f) { return fr[f.k]; }).map(function (f) {
          return '<label><input type="checkbox" data-remfr="' + f.k + '"' + (P.fr[f.k] === false ? "" : " checked") + "> " + f.ic + f.n + "</label>";
        }).join("") +
        '<p class="muted small">Zmiana działa przy następnym „Przypomnij”. Wcześniej dodane wpisy usuń z kalendarza, żeby się nie dublowały.</p></details>';
    }
    h += '<div class="acts">' +
      (days.length ? '<button type="button" class="btn" id="icsBtn"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/></svg>Przypomnij</button>' : "") +
      '<button type="button" class="btn ghost" id="shareBtn"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500 12 3.500l4 4M5 13v5a2.500 2.500 0 0 0 2.500 2.500h9A2.500 2.500 0 0 0 19 18v-5"/></svg>Wyślij</button></div>';
    if (days.length) {
      var P2 = przyp(), nSel = FR.filter(function (f) { return fr[f.k] && P2.fr[f.k] !== false; }).length;
      h += '<p class="muted small center" id="remHint">' + (!nSel ? "Zaznacz w „Kiedy przypomnieć?” co najmniej jeden rodzaj odpadów." :
        P2.kiedy ? "Przypomnienie: " + kiedyText(P2.kiedy).replace("Dwa razy: ", "dwa razy – ").toLowerCase() + "." : "Terminy trafią do kalendarza bez przypomnienia.") + "</p>";
    }

    h += KAFLE + '<div class="card"><h2 class="h2">Najbliższe terminy</h2>';
    var shown = showAll ? days : days.slice(0, 6), lastM = -1;
    h += '<ul class="days">';
    shown.forEach(function (d) {
      var x = dt(d), m = x.getMonth();
      if (showAll && m !== lastM) { h += '<li class="mh">' + MIES_M[m] + (x.getFullYear() !== dt(t).getFullYear() ? " " + x.getFullYear() : "") + "</li>"; lastM = m; }
      h += '<li><span class="dd"><b>' + x.getDate() + "</b><small>" + DNI_K[x.getDay()] + '</small></span><ul class="chips sm">' + byDay[d].map(function (f) { return chip(f); }).join("") + "</ul></li>";
    });
    h += "</ul>";
    if (days.length > 6) h += '<button type="button" class="btn ghost wide" id="allBtn">' + (showAll ? "Pokaż mniej" : "Pokaż wszystkie terminy (" + days.length + ")") + "</button>";
    h += '<p class="muted small">Dane: harmonogram ' + esc(GM.n) + " (odbiór: " + esc(firma()) + ").</p>";
    if (CFG.zglosMail) h += '<details class="zgl"><summary>✉️ Coś się nie zgadza? Zgłoś błąd</summary>' +
      '<label class="lbl" for="zglTxt">Co jest nie tak?</label>' +
      '<textarea id="zglTxt" rows="3" placeholder="np. 14 grudnia nie przyjechali po segregowane"></textarea>' +
      '<button type="button" class="btn" id="zglBtn">Wyślij zgłoszenie</button>' +
      '<p class="muted small">Otworzy się e-mail z uzupełnioną gminą i adresem – wystarczy wysłać. Sprawdzimy i poprawimy terminy dla wszystkich.</p></details>';
    h += "</div>";

    box.innerHTML = h; box.hidden = false;
    if (KAWA) { var lastCard = box.lastElementChild; box.insertBefore(KAWA, lastCard); KAWA.hidden = false; }
    var ib = $("icsBtn"); if (ib) ib.onclick = function () { downloadIcs(fr, t); };
    var rem = $("rem");
    if (rem) {
      rem.addEventListener("toggle", function () { remOpen = rem.open; });
      $("remWhen").onchange = function () { var P = przyp(); P.kiedy = this.value; savePrzyp(P); render(); };
      [].forEach.call(rem.querySelectorAll("[data-remfr]"), function (cb) {
        cb.onchange = function () { var P = przyp(); P.fr[cb.getAttribute("data-remfr")] = cb.checked; savePrzyp(P); render(); };
      });
      var nSel2 = FR.filter(function (f) { return fr[f.k] && przyp().fr[f.k] !== false; }).length;
      if (ib && !nSel2) ib.disabled = true;
    }
    var sb = $("shareBtn"); if (sb) sb.onclick = share;
    var pb = $("polecBtn"); if (pb) pb.onclick = polec;
    var zb = $("zglBtn"); if (zb) zb.onclick = function () { zglos($("zglTxt").value); };
    var ab = $("allBtn"); if (ab) ab.onclick = function () { showAll = !showAll; render(); };
  }
  // ---- opłata za odpady ----
  function zl(v) { return (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0).replace(".", ",") + " zł"; }
  function sprData() { var p = (DATA.oplSpr || "").split("-"); return p.length === 3 ? (+p[2]) + "." + p[1] + "." + p[0] : ""; }
  // stawka obowiązująca dziś (pole „po” = zmiana od podanej daty)
  function oplNow(g) {
    var o = g && g.opl; if (!o || !o.po || today() < o.po.d) return o;
    var x = {}; Object.keys(o).forEach(function (k) { x[k] = o[k]; }); Object.keys(o.po).forEach(function (k) { x[k] = o.po[k]; }); return x;
  }
  function oplCard(g) {
    var o = oplNow(g); if (!o) return "";
    var h = '<div class="card opl"><h2 class="h2">💰 Ile płacisz za śmieci</h2>';
    if (o.brak) {
      h += "<p>Stawki na " + DATA.rok + " rok dla " + esc(g.n.replace("Gmina ", "gminy ").replace("Miasto ", "miasta ").replace("miasta Ustka", "miasta Ustki")) + " jeszcze nie mamy. Kwotę znajdziesz w zawiadomieniu o opłacie albo zapytasz w urzędzie gminy.</p>";
      if (o.uw) h += '<p class="muted small">' + esc(o.uw) + "</p>";
    } else {
      h += '<p class="opl-big"><b>' + zl(o.st) + "</b> miesięcznie od osoby</p>";
      h += '<ul class="opl-l">' +
        (o.kp ? "<li>🌱 z kompostownikiem (dom jednorodzinny): <b>" + zl(o.st - o.kp) + "</b> <span class=\"muted\">(ulga " + zl(o.kp) + ")</span></li>" : "") +
        "<li>👨‍👩‍👧‍👦 rodzina 4-osobowa: <b>" + zl(o.st * 4) + "</b> miesięcznie</li>" +
        (o.pw ? "<li>⚠️ bez segregacji: <b>" + zl(o.pw) + "</b> od osoby</li>" : "") + "</ul>";
      if (o.uw) h += '<p class="small">' + esc(o.uw) + "</p>";
      h += '<p class="muted small">' + esc(o.od.charAt(0).toUpperCase() + o.od.slice(1)) + ". Źródło: " + (o.zr ? '<a target="_blank" rel="noopener" href="' + esc(o.zr) + '">' + esc(o.zn) + "</a>" : "gmina") + ", sprawdzone " + sprData() + ". Wiążąca jest kwota z zawiadomienia z urzędu.</p>";
    }
    h += '<button type="button" class="btn ghost wide" data-goopl="1">Porównaj opłaty w innych gminach</button></div>';
    return h;
  }
  function oplTable() {
    var box = $("oplTab"); if (!box || !DATA) return;
    var rows = DATA.gminy.map(function (g) {
      var o = oplNow(g) || {}, n = g.id === "gustka" ? "Ustka – gmina" : g.id === "ustka" ? "Ustka – miasto" : g.id === "slupsk" ? "Słupsk – miasto" : g.n.replace("Gmina ", "");
      return "<tr><th scope=\"row\">" + esc(n) + "</th>" + (o.brak || !o.st ? '<td colspan="2" class="muted">brak stawki na ' + DATA.rok + ' rok</td>' :
        "<td><b>" + zl(o.st) + "</b></td><td>" + (o.kp ? zl(o.st - o.kp) : "–") + "</td>") + "</tr>";
    }).join("");
    box.innerHTML = '<table class="opl-t"><thead><tr><th scope="col">Gmina</th><th scope="col">od osoby / mies.</th><th scope="col">z kompostownikiem</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="muted small">Stawki przy segregacji odpadów, sprawdzone ' + sprData() + ". Ulga za kompostownik dotyczy domów jednorodzinnych. W razie różnic wiążące jest zawiadomienie z urzędu gminy.</p>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-goopl]"); if (!b) return;
    setView("pomoc"); push(); var a = $("oplaty"); if (a) a.scrollIntoView();
  });
  function gabZgl() { return /zgłosz/.test(GM && GM.gab || ""); }
  function chip(f) {
    var x = FRK[f];
    return '<li style="--c:' + x.c + '"><span aria-hidden="true">' + x.ic + "</span>" + x.n + "</li>";
  }

  // ---- kalendarz .ics ----
  function icsDate(s) { return s.replace(/-/g, ""); }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function fold(line) {
    var out = [], b = line;
    while (b.length > 70) { out.push(b.slice(0, 70)); b = " " + b.slice(70); }
    out.push(b); return out.join("\r\n");
  }
  function downloadIcs(fr, t) {
    var P = przyp(), byDay = {};
    Object.keys(fr).forEach(function (f) { if (P.fr[f] === false) return; fr[f].forEach(function (d) { if (d >= t) (byDay[d] = byDay[d] || []).push(f); }); });
    var trig = P.kiedy === "2x" ? ["-PT5H", "PT5H30M"] : P.kiedy ? [P.kiedy] : [];
    var adr = cur.n + ($("numer").value.trim() ? " " + $("numer").value.trim() : "");
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//naszlastminute.pl//Kiedy wywoz//PL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsEsc("Wywóz śmieci – " + adr)];
    Object.keys(byDay).sort().forEach(function (d) {
      var fs = byDay[d], names = fs.map(function (f) { return FRK[f].n; }).join(", ");
      var desc = "Wystaw do " + GM.godz + " przed posesję.\n" + fs.map(function (f) { return "• " + FRK[f].n + (f === "gabaryty" ? " – " + GM.gab : " – " + FRK[f].s); }).join("\n");
      L.push("BEGIN:VEVENT", "UID:" + icsDate(d) + "-" + GM.id + "-" + norm(adr).replace(/\s/g, "-") + "@smieci.naszlastminute.pl",
        "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + icsDate(d), "DTEND;VALUE=DATE:" + icsDate(addDays(d, 1)),
        "SUMMARY:" + icsEsc("Wywóz: " + names), "DESCRIPTION:" + icsEsc(desc), "TRANSP:TRANSPARENT");
      trig.forEach(function (tr) {
        L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc((tr.charAt(0) === "-" ? "Jutro wywóz: " : "Dziś wywóz (do " + GM.godz + "): ") + names), "TRIGGER:" + tr, "END:VALARM");
      });
      L.push("END:VEVENT");
    });
    L.push("END:VCALENDAR");
    var blob = new Blob([L.map(fold).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wywoz-smieci-" + norm(adr).replace(/\s/g, "-") + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function shareUrl() {
    var u = new URL(location.href.split("#")[0]);
    u.search = "";
    if (GM.id !== "slupsk") u.searchParams.set("gmina", GM.id);
    u.searchParams.set("ulica", cur.n);
    if ($("numer").value.trim()) u.searchParams.set("nr", $("numer").value.trim());
    return u.toString();
  }
  function share() {
    var url = shareUrl(), title = "Wywóz śmieci – " + cur.n;
    if (navigator.share) { shareNice(title, "Terminy wywozu śmieci – " + cur.n + ":", url); return; }
    try { navigator.clipboard.writeText(url).then(function () { toast("Link skopiowany"); }, function () { prompt("Skopiuj link:", url); }); } catch (e) { prompt("Skopiuj link:", url); }
  }
  function homeUrl() { return location.origin + location.pathname.replace(/[^/]*$/, ""); }
  function polecTxt() { return "Sprawdź, kiedy wywóz śmieci pod Twoim domem – Słupsk, Ustka i okolice, z przypomnieniem w telefonie: " + homeUrl(); }
  // Udostępnianie z grafiką (jak na naklejce): telefon dołącza obrazek, jeśli to potrafi; jeśli nie – sam link
  // (link i tak pokazuje tę grafikę jako podgląd na Facebooku i WhatsAppie).
  var OG_FILE = null;
  function ogFile() {
    if (OG_FILE) return Promise.resolve(OG_FILE);
    return fetch("og-grafika-2.png").then(function (r) { return r.blob(); }).then(function (b) {
      OG_FILE = new File([b], "kiedy-wywoz.png", { type: "image/png" }); return OG_FILE;
    });
  }
  function shareNice(title, text, url) {
    var plain = function () { return navigator.share({ title: title, text: text, url: url }); };
    return ogFile().then(function (f) {
      if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ title: title, text: text + " " + url, files: [f] });
      return plain();
    }, plain).catch(function (e) { if (e && e.name !== "AbortError") return plain().catch(function () {}); });
  }
  function polec() {
    if (navigator.share) { shareNice("Kiedy wywóz? Słupsk, Ustka i okolice", polecTxt().replace(": " + homeUrl(), ":"), homeUrl()); return; }
    try { navigator.clipboard.writeText(polecTxt()).then(function () { toast("Skopiowano – wklej znajomym"); }, function () { prompt("Skopiuj i wyślij:", polecTxt()); }); } catch (e) { prompt("Skopiuj i wyślij:", polecTxt()); }
  }
  function zglos(opis) {
    var lines = [
      "Opis: " + (opis || "").trim(),
      "",
      "Gmina: " + (GM ? GM.n : "-"),
      "Ulica / miejscowość: " + (cur ? cur.n : "-"),
      "Numer domu: " + ($("numer").value.trim() || "-"),
      "Sprawdzono: " + new Date().toLocaleString("pl-PL"),
      "Dane z dnia: " + (DATA.akt || "-"),
      "Link: " + (cur ? shareUrl() : homeUrl())
    ];
    location.href = "mailto:" + CFG.zglosMail + "?subject=" + encodeURIComponent("Kiedy wywóz – zgłoszenie: " + (cur ? cur.n : (GM ? GM.n : ""))) + "&body=" + encodeURIComponent(lines.join("\n"));
  }
  function toast(t) {
    var d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2200);
  }

  // ---- gmina i rodzaj zabudowy ----
  function setGmina(id, keep) {
    GM = DATA.gminy.filter(function (g) { return g.id === id; })[0] || null;
    if (!GM) { cur = null; lvl = null; showStage(); return; }
    ls("smieci_gm", GM.id);
    if (!keep) lvl = null;
    $("ulica").placeholder = GM.typ === "ulica" ? "Zacznij pisać, np. Kościuszki" : "Zacznij pisać, np. " + (places()[0] ? places()[Math.min(3, places().length - 1)].n.split(",")[0] : "");
    $("gmUwaga").hidden = !GM.uwaga; $("gmUwaga").textContent = GM.uwaga || "";
    if (!keep) {
      cur = null; $("ulica").value = ""; $("numer").value = ""; $("nrBox").hidden = true; $("podp").hidden = true;
      ls("smieci_ulica", null); ls("smieci_nr", null);
    }
    showStage(); showPick();
    blokInfo();
    render();
  }
  // Gminy z osobnym odbiorem gabarytów sprzed bloków (pole blokGab w dane.json)
  function blokInfo() {
    var box = $("blokInfo"), L = GM && GM.blokGab;
    if (!L) { box.hidden = true; return; }
    var t = today(), nx = L.filter(function (d) { return d >= t; });
    box.innerHTML = '<summary>🏢 Mieszkasz w bloku?</summary>' +
      "<p>Śmieci z altanki odbiera zarządca – nie musisz pilnować terminów. Sam wystawiasz tylko <b>meble, gabaryty, zużyty sprzęt i opony</b> (obok pojemników przy bloku); w te same dni odbierane są tekstylia i odzież.</p>" +
      (nx.length ? '<p class="sm-k">Najbliższy odbiór gabarytów sprzed bloków: <b>' + whenLabel(nx[0], t) + "</b>, " + longDate(nx[0]) + "</p>" +
        (nx.length > 1 ? '<p class="muted small">Kolejne: ' + nx.slice(1).map(function (d) { return longDate(d); }).join(", ") + ".</p>" : '<p class="muted small">To ostatni termin w harmonogramie na ten rok.</p>')
        : "<p>W tym roku nie ma już terminów.</p>") +
      '<p class="muted small">Odbiór po zgłoszeniu do firmy odbierającej odpady najpóźniej dzień wcześniej do 14:00.</p>';
    box.hidden = !!cur;
  }

  function init() {
    if (CFG.kawaUrl) {
      KAWA = $("kawa"); KAWA.hidden = true; $("kawaBtn").href = CFG.kawaUrl;
      if (CFG.kawaQr) { $("kawaQr").src = CFG.kawaQr; $("kawaQr").hidden = false; }
      if (CFG.kawaNazwa) $("kawaNazwa").textContent = "buycoffee.to/" + CFG.kawaNazwa + " · BLIK lub karta. Nie musisz podawać prawdziwego imienia i nazwiska – wystarczy pseudonim.";
    }
    if (CFG.kontakt) $("kontakt").innerHTML = 'Kontakt z autorem: <a href="mailto:' + esc(CFG.kontakt) + '">' + esc(CFG.kontakt) + "</a>";
    $("rok").textContent = DATA.rokTxt || DATA.rok;
    showAkt();
    if (CFG.zglosMail) { var zf = $("zglFoot"); zf.hidden = false; zf.querySelector("a").onclick = function (e) { e.preventDefault(); zglos(""); }; }

    // wyszukiwarka we wszystkich gminach
    var ig = $("szukGm"), ug = $("podpGm"), kro = function (g) { return g.id === "gustka" ? "gmina Ustka" : g.id === "redzikowo" ? "gm. Redzikowo" : g.n.replace("Gmina ", "gm. ").replace("Miasto ", ""); };
    ig.addEventListener("input", function () {
      var q = norm(ig.value); if (q.length < 2) { ug.hidden = true; return; }
      var hit = [];
      DATA.places.forEach(function (p, i) {
        var n = norm(p.n), k = n.indexOf(q); if (k < 0) return;
        hit.push([k === 0 ? 0 : /[^a-z0-9]/.test(n.charAt(k - 1)) ? 1 : 2, p.n, i]);
      });
      hit.sort(function (a, b) { return a[0] - b[0] || a[1].localeCompare(b[1], "pl"); });
      ug.innerHTML = hit.slice(0, 12).map(function (x) {
        var p = DATA.places[x[2]], g = DATA.gminy.filter(function (y) { return y.id === p.gm; })[0];
        return '<li data-i="' + x[2] + '"><b>' + esc(p.n) + "</b> <span class=\"muted\">– " + esc(kro(g)) + "</span></li>";
      }).join("") || '<li class="muted">Nie mamy tej nazwy na liście. Miejscowości i ulice Ustki dodamy razem z harmonogramem.</li>';
      ug.hidden = false;
    });
    ug.addEventListener("click", function (ev) {
      var li = ev.target.closest("li[data-i]"); if (!li) return;
      var p = DATA.places[+li.getAttribute("data-i")];
      ug.hidden = true; ig.value = ""; ig.blur(); setGmina(p.gm); choose(p); push(); goTop();
    });
    // gmina: kafelki i mapa (linki prowadzą też do stron gmin – dla Google)
    $("krokGm").addEventListener("click", function (ev) {
      var a = ev.target.closest("[data-gm]"); if (!a) return;
      ev.preventDefault(); setGmina(a.getAttribute("data-gm")); push(); goTop();
    });
    $("bc").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-back")) { goBack(); return; }
      var to = b.getAttribute("data-to");
      if (to === "gm") setGmina(null);
      else if (to === "pl") { lvl = null; clearPlace(); showPick(); render(); }
      else if (to === "lvl") { lvl = b.getAttribute("data-v"); clearPlace(); showPick(); render(); }
      push(); goTop();
    });
    [].forEach.call(document.querySelectorAll(".tabbar button"), function (b) {
      b.onclick = function () { var v = b.getAttribute("data-v"); if (v === VIEW) { goTop(); return; } setView(v); push(); };
    });
    $("startWyb").addEventListener("click", function (ev) { var b = ev.target.closest("[data-start]"); if (!b) return; setGmina(b.getAttribute("data-start") || null); setView("t"); push(); });
    $("startGo").onclick = function () { setView("t"); push(); };
    $("polecBtn").onclick = polec;
    $("polecWa").href = "https://wa.me/?text=" + encodeURIComponent(polecTxt());
    $("polecFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(homeUrl());
    $("polecSms").href = "sms:?&body=" + encodeURIComponent(polecTxt());
    window.addEventListener("popstate", function (ev) { if (depth > 0) depth--; if (ev.state) applyState(ev.state); });
    $("ptiles").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-lvl")) { lvl = b.getAttribute("data-lvl"); showPick(); push(); goTop(); return; }
      choose(DATA.places[+b.getAttribute("data-pl")]); push(); goTop();
    });

    var inp = $("ulica"), ul = $("podp");
    inp.addEventListener("input", function () { if (cur) { cur = null; $("wybor").hidden = false; buildCrumbs(); } $("nrBox").hidden = true; render(); suggest(); });
    inp.addEventListener("focus", function () { if (inp.value && !cur) suggest(); });
    inp.addEventListener("keydown", function (ev) {
      var items = ul.querySelectorAll("li[data-i]"), hl = ul.querySelector("li.hl"), i = [].indexOf.call(items, hl);
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault(); if (!items.length) return;
        if (hl) hl.classList.remove("hl");
        i = ev.key === "ArrowDown" ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1);
        items[i].classList.add("hl");
      } else if (ev.key === "Enter") {
        ev.preventDefault(); if (hl) { choose(DATA.places[+hl.getAttribute("data-i")]); push(); }
      } else if (ev.key === "Escape") { ul.hidden = true; }
    });
    ul.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
    ul.addEventListener("click", function (ev) {
      var li = ev.target.closest("li[data-i]"); if (li) { choose(DATA.places[+li.getAttribute("data-i")]); inp.blur(); push(); }
    });
    document.addEventListener("click", function (ev) { if (!ev.target.closest(".ac")) ul.hidden = true; });
    var nrT;
    $("numer").addEventListener("input", function () {
      clearTimeout(nrT); nrT = setTimeout(function () { ls("smieci_nr", $("numer").value.trim() || null); render(); }, 250);
    });

    var q = new URLSearchParams(location.search);
    var gmId = q.get("gmina") || (q.get("ulica") ? "slupsk" : ls("smieci_gm"));
    var sName = q.get("ulica") || ls("smieci_ulica"), sNr = q.get("nr") || ls("smieci_nr") || "";
    setGmina(gmId, true);
    if (GM) {
      if (sName) { var s = findPlace(sName); if (s) { $("numer").value = sNr; choose(s); } else { ls("smieci_ulica", null); } }
    }
    oplTable();
    // pierwsza wizyta: ekran powitalny; z zapisanym adresem lub linkiem: od razu terminy
    setView(q.get("gmina") || q.get("ulica") || cur ? "t" : "start");
    try { history.replaceState(snap(), ""); } catch (e) { }
  }

  // ---- automatyczna aktualizacja terminów ----
  // Przy każdym powrocie do aplikacji (najczęściej co 3 godziny) pobieramy świeży plik z terminami.
  // Jeśli na serwerze są nowe dane, podmieniamy je bez przeładowania strony.
  function showAkt() {
    if (!DATA.akt) return;
    var p = DATA.akt.slice(0, 10).split("-");
    var txt = (+p[2]) + "." + p[1] + "." + p[0];
    document.querySelectorAll(".updDate").forEach(function (el) { el.textContent = txt; });
  }
  var lastCheck = Date.now();
  function checkNew(force) {
    if (!DATA || (!force && Date.now() - lastCheck < 3 * 3600 * 1000)) return;
    lastCheck = Date.now();
    fetch("dane.json?v=" + (window.SMIECI_DANE_V || 4), { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.akt || d.akt === DATA.akt) return;
      DATA = d; showAkt(); oplTable(); $("rok").textContent = DATA.rokTxt || DATA.rok;
      var nm = cur && cur.n, nr = $("numer").value;
      if (!GM) return toast("Pobrano nowe terminy wywozu");
      setGmina(GM.id, true);
      if (nm) { var s = findPlace(nm); if (s) { $("numer").value = nr; choose(s); } }
      toast("Pobrano nowe terminy wywozu");
    }).catch(function () {});
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") checkNew(false); });
  setInterval(function () { if (document.visibilityState === "visible") checkNew(false); }, 3600 * 1000);

  fetch("dane.json?v=" + (window.SMIECI_DANE_V || 4), { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) { DATA = d; init(); })
    .catch(function () { $("wynik").hidden = false; $("wynik").innerHTML = '<div class="card warn">Nie udało się wczytać harmonogramu. Sprawdź internet i odśwież stronę.</div>'; });
})();
