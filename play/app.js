/* play/app.js - ES5 (PS4 compatible) */
(function () {
  "use strict";
  var DATA = window.GAMES || [];
  var PAGE = 25;
  var state = { q: "", genre: "", sort: "default", shown: PAGE, list: [] };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function firstGenre(g) {
    var s = String(g.genre || "").split(/[،,]/)[0];
    return s ? s.trim() : "";
  }
  function lower(s) { return String(s || "").toLowerCase(); }

  /* genres chips */
  var counts = {}, genres = [];
  var i, g, k;
  for (i = 0; i < DATA.length; i++) {
    g = DATA[i]; k = firstGenre(g);
    if (!k) continue;
    if (!counts[k]) { counts[k] = 0; genres.push(k); }
    counts[k]++;
  }
  genres.sort(function (a, b) { return counts[b] - counts[a]; });
  var chips = ['<button type="button" class="chip on" data-g="">الكل <i>' + DATA.length + '</i></button>'];
  for (i = 0; i < genres.length; i++) {
    if (counts[genres[i]] < 2) continue;
    chips.push('<button type="button" class="chip" data-g="' + esc(genres[i]) + '">' + esc(genres[i]) + ' <i>' + counts[genres[i]] + '</i></button>');
  }
  $("chips").innerHTML = chips.join("");

  $("chips").onclick = function (e) {
    var t = e.target;
    while (t && t !== this && !t.getAttribute("data-g") && t.getAttribute("data-g") !== "") t = t.parentNode;
    if (!t || t === this) return;
    var all = this.getElementsByTagName("button");
    for (var j = 0; j < all.length; j++) all[j].className = "chip";
    t.className = "chip on";
    state.genre = t.getAttribute("data-g");
    state.shown = PAGE;
    render();
  };

  /* search */
  var qEl = $("q");
  qEl.oninput = function () {
    state.q = lower(qEl.value).replace(/^\s+|\s+$/g, "");
    var sp = qEl.parentNode; sp.className = state.q ? "srch has" : "srch";
    state.shown = PAGE;
    render();
  };
  $("qclr").onclick = function () { qEl.value = ""; qEl.parentNode.className = "srch"; state.q = ""; state.shown = PAGE; render(); qEl.focus(); };
  $("sort").onchange = function () { state.sort = this.value; state.shown = PAGE; render(); };

  /* cards */
  var SVG_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>';
  var SVG_SZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/></svg>';
  var PS5LOGO = '<svg viewBox="0 0 260 60" class="pslogo" aria-hidden="true"><g fill="#0a0f1e" transform="translate(10,10) scale(.9)"><path d="M22 4 38 34H6z"/><circle cx="70" cy="19" r="15" fill="none" stroke="#0a0f1e" stroke-width="5"/><path d="M100 4l26 30M126 4l-26 30" stroke="#0a0f1e" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="150" y="4" width="28" height="28" rx="2"/></g><text x="185" y="50" font-family="Tajawal,Arial,sans-serif" font-weight="900" font-size="44" fill="#0a0f1e" letter-spacing="-1">PS5</text></svg>';

  function cardHTML(g) {
    var meta = [];
    if (g.size) meta.push("<span>" + SVG_SZ + esc(g.size) + "</span>");
    var gr = firstGenre(g);
    if (gr) meta.push('<span class="gn">' + esc(gr) + "</span>");
    meta.push("<span>" + SVG_DL + fmt(g.dl) + "</span>");
    return '<a class="gc" href="' + esc(g.href) + '" data-id="' + g.id + '">' +
      '<div class="bar">' + PS5LOGO + "</div>" +
      '<div class="cv"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + ' PS5" width="300" height="400" loading="lazy" onerror="this.onerror=null;this.src=window.FALLBACK_IMG">' +
      '<span class="ar">معربة</span>' + (g.legacy ? '<span class="lg">PS4 تعمل على PS5</span>' : '<span class="plat">PS5</span>') + "</div>" +
      '<div class="bd"><div class="tt">' + esc(g.title) + "</div><div class=\"mt\">" + meta.join("") + "</div></div></a>";
  }
  window.FALLBACK_IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#101a3a"/><text x="150" y="205" fill="#8fa0b5" font-family="Arial" font-size="22" text-anchor="middle">PS5</text></svg>');

  function apply() {
    var q = state.q, list = [];
    for (var j = 0; j < DATA.length; j++) {
      var g = DATA[j];
      if (state.genre && firstGenre(g) !== state.genre) continue;
      if (q && lower(g.title).indexOf(q) < 0) continue;
      list.push(g);
    }
    var s = state.sort;
    if (s === "dl") list.sort(function (a, b) { return b.dl - a.dl; });
    else if (s === "az") list.sort(function (a, b) { return lower(a.title) < lower(b.title) ? -1 : 1; });
    else if (s === "za") list.sort(function (a, b) { return lower(a.title) > lower(b.title) ? -1 : 1; });
    state.list = list;
  }

  function render() {
    apply();
    var list = state.list, out = [], end = Math.min(state.shown, list.length);
    for (var j = 0; j < end; j++) out.push(cardHTML(list[j]));
    $("grid").innerHTML = out.join("");
    $("n").innerHTML = list.length;
    $("empty").hidden = list.length !== 0;
    $("moreBox").style.display = end < list.length ? "block" : "none";
    $("viewed").innerHTML = list.length ? "معروض: " + end + " من " + list.length : "";
  }
  $("more").onclick = function () { state.shown += PAGE * 2; render(); };

  /* modal */
  var modal = $("modal");
  function byId(id) { for (var j = 0; j < DATA.length; j++) if (String(DATA[j].id) === String(id)) return DATA[j]; return null; }
  function row(label, val) { return val ? '<div class="ir"><span class="il">' + label + '</span><span class="iv">' + esc(val) + "</span></div>" : ""; }
  function openModal(id) {
    var g = byId(id); if (!g) return;
    $("mbody").innerHTML =
      '<div class="mcover"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + '" onerror="this.onerror=null;this.src=window.FALLBACK_IMG"><span class="ar">معربة</span><span class="' + (g.legacy ? "lg" : "plat") + '">' + (g.legacy ? "PS4 تعمل على PS5" : "PS5") + "</span></div>" +
      '<div class="minfo"><h3 dir="auto">' + esc(g.title) + "</h3>" +
      row("الحجم", g.size) + row("النوع", g.genre) + row("لغة الشاشة", g.lang) + row("نوع الترجمة", g.tr) +
      row("المطور", g.dev) + row("الناشر", g.pub) + row("سنة الإصدار", g.rel || g.year) + row("اللاعبون", g.players) +
      row("التحميلات", fmt(g.dl)) +
      '<div class="acts"><a class="abtn" href="' + esc(g.href) + '" target="_blank" rel="noopener">صفحة التحميل على pspkg</a>' +
      '<button class="abtn sec" type="button" id="cp">نسخ الرابط</button></div>' +
      '<p class="hint">التحميل يتم من موقع pspkg الرسمي.</p></div>';
    modal.className = "modal open";
    modal.setAttribute("aria-hidden", "false");
    document.body.className = "locked";
    var cp = $("cp");
    if (cp) cp.onclick = function () {
      var done = function () { cp.innerHTML = "تم نسخ الرابط ✓"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(g.href).then(done, fallback);
      else fallback();
      function fallback() { var t = document.createElement("textarea"); t.value = g.href; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); done(); }
    };
  }
  function closeModal() { modal.className = "modal"; modal.setAttribute("aria-hidden", "true"); document.body.className = ""; }
  $("grid").onclick = function (e) {
    var t = e.target; while (t && t !== this && !t.getAttribute("data-id")) t = t.parentNode;
    if (!t || t === this) return;
    if (e.preventDefault) e.preventDefault(); else e.returnValue = false;
    openModal(t.getAttribute("data-id"));
  };
  $("mclose").onclick = closeModal;
  $("mback").onclick = closeModal;
  document.onkeydown = function (e) { if ((e || window.event).keyCode === 27) closeModal(); };

  render();
})();
