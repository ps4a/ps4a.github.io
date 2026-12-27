/* play/app.js - ES5 (PS4 compatible) */
(function () {
  "use strict";
  var PAGE = 25;
  var TABS = {
    ps5ar: { file: "data_ps5ar.js?v=10", varName: "DATA_PS5AR", title: "ألعاب PS5 المعربة", sub: "جميع الألعاب المعربة لجهاز PlayStation 5" },
    ps5:   { file: "data_ps5.js?v=10",   varName: "DATA_PS5",   title: "ألعاب PS5",         sub: "ألعاب PlayStation 5 (غير معربة)" },
    ps4:   { file: "data_ps4.js?v=10",   varName: "DATA_PS4",   title: "ألعاب PS4",         sub: "الألعاب المختارة ثم الأكثر تنزيلاً" }
  };
  var cur = "", DATA = [], loaded = {}, loading = {};
  var state = { q: "", genre: "", sort: "dl", shown: PAGE, list: [] };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function lower(s) { return String(s || "").toLowerCase(); }
  function normalizeSearch(s) {
    return lower(s)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/ء/g, "").replace(/[ىی]/g, "ي").replace(/ة/g, "ه")
      .replace(/ک/g, "ك").replace(/ـ/g, "")
      .replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function firstGenre(g) { var s = String(g.genre || "").split(/[،,]/)[0]; return s ? s.trim() : ""; }
  window.FALLBACK_IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#101a3a"/><text x="150" y="205" fill="#8fa0b5" font-family="Arial" font-size="22" text-anchor="middle">PS</text></svg>');
  window.fallbackFor = function (t) {
    t = String(t || "PS"); if (t.length > 22) t = t.substr(0, 21) + "...";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#101a3a"/><rect x="10" y="10" width="280" height="380" fill="none" stroke="#ffcc00" stroke-width="2"/><text x="150" y="190" fill="#ffcc00" font-family="Arial,Tahoma" font-size="20" text-anchor="middle">بلاي ستور المشتل</text><text x="150" y="225" fill="#c3cfdf" font-family="Arial,Tahoma" font-size="18" text-anchor="middle" direction="rtl">' + t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;") + '</text></svg>');
  };

  var SVG_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>';
  var SVG_ST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>';
  var SVG_SZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/></svg>';
  var PS5LOGO = '<svg viewBox="0 0 260 60" class="pslogo" aria-hidden="true"><g fill="#0a0f1e" transform="translate(10,10) scale(.9)"><path d="M22 4 38 34H6z"/><circle cx="70" cy="19" r="15" fill="none" stroke="#0a0f1e" stroke-width="5"/><path d="M100 4l26 30M126 4l-26 30" stroke="#0a0f1e" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="150" y="4" width="28" height="28" rx="2"/></g><text x="185" y="50" font-family="Tajawal,Arial,sans-serif" font-weight="900" font-size="44" fill="#0a0f1e" letter-spacing="-1">PS5</text></svg>';
  var PS4LOGO = '<svg viewBox="0 0 260 60" class="pslogo" aria-hidden="true"><g fill="#0a0f1e" transform="translate(10,10) scale(.9)"><path d="M22 4 38 34H6z"/><circle cx="70" cy="19" r="15" fill="none" stroke="#0a0f1e" stroke-width="5"/><path d="M100 4l26 30M126 4l-26 30" stroke="#0a0f1e" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="150" y="4" width="28" height="28" rx="2"/></g><text x="185" y="50" font-family="Tajawal,Arial,sans-serif" font-weight="900" font-size="44" fill="#0a0f1e" letter-spacing="-1">PS4</text></svg>';

  function cardHTML(g) {
    var meta = [], badge, logo = PS5LOGO, category = cur;
    if (g.size) meta.push("<span>" + SVG_SZ + esc(g.size) + "</span>");
    var gr = firstGenre(g);
    if (gr) meta.push('<span class="gn">' + esc(gr) + "</span>");
    if (g.dl) meta.push("<span>" + SVG_DL + fmt(g.dl) + "</span>");
    if (g.st && parseFloat(g.st) > 0) meta.push("<span>" + SVG_ST + esc(g.st) + "</span>");
    if (g.plat === "PS4") { badge = '<span class="plat">PS4</span>'; logo = PS4LOGO; }
    else if (g.legacy) badge = '<span class="lg">PS4 تعمل على PS5</span>';
    else if (g.ar) badge = '<span class="ar">معربة</span><span class="plat">PS5</span>';
    else badge = '<span class="plat">PS5</span>';
    return '<article class="gc">' +
      '<a class="gc-link" href="#" data-id="' + esc(g.id) + '" data-category="' + esc(category) + '">' +
      '<div class="bar">' + logo + "</div>" +
      '<div class="cv"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + '" width="300" height="400" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=window.fallbackFor(this.alt)">' + badge + "</div>" +
      '<div class="bd"><div class="tt">' + esc(g.title) + '</div><div class="mt">' + meta.join("") + "</div></div></a>" +
      '<button class="add' + (inCart(g.id, category) ? " on" : "") + '" type="button" data-add="' + esc(g.id) + '" data-category="' + esc(category) + '" aria-label="إضافة ' + esc(g.title) + ' إلى السلة">+</button></article>';
  }

  /* ===== cart ===== */
  var KEY = "bsm_cart_v1", cart = [];
  function loadCart() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(KEY) || "[]"), changed = false;
      if (Object.prototype.toString.call(saved) !== "[object Array]") { cart = []; return; }
      cart = [];
      for (var j = 0; j < saved.length; j++) {
        var item = saved[j];
        if (!item || typeof item !== "object" || item.id == null) { changed = true; continue; }
        if (!item.category) { item.category = "legacy"; changed = true; }
        cart.push(item);
      }
      if (changed) saveCart();
    } catch (e) { cart = []; }
  }
  function saveCart() { try { window.localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function cartKey(id, category) { return String(category || "legacy") + ":" + String(id); }
  function inCart(id, category) {
    var key = cartKey(id, category);
    for (var j = 0; j < cart.length; j++) if (cartKey(cart[j].id, cart[j].category) === key) return 1;
    return 0;
  }
  function cartCount() { return cart.length; }
  function syncAdds() {
    var els = document.getElementsByClassName("add");
    for (var j = 0; j < els.length; j++) els[j].className = inCart(els[j].getAttribute("data-add"), els[j].getAttribute("data-category")) ? "add on" : "add";
  }
  function itemText(it) { return it.title + (it.titleEn && it.titleEn !== it.title ? " (" + it.titleEn + ")" : "") + " - " + it.plat; }
  function cartMsg() {
    var s = "مرحباً، أريد طلب هذه الألعاب من بلاي ستور المشتل:\n";
    for (var j = 0; j < cart.length; j++) s += (j + 1) + ". " + itemText(cart[j]) + "\n";
    return s + "العدد: " + cart.length;
  }
  var cartReturnFocus = null;
  function openCart() {
    if ($("cdrawer").className.indexOf("open") < 0) cartReturnFocus = document.activeElement;
    $("cdrawer").className = "cdrawer open"; $("cdrawer").setAttribute("aria-hidden", "false"); document.body.className = "locked";
    $("cpanel").focus();
  }
  function closeCart() {
    $("cdrawer").className = "cdrawer"; $("cdrawer").setAttribute("aria-hidden", "true"); document.body.className = "";
    var returnTo = cartReturnFocus; cartReturnFocus = null;
    if (returnTo && returnTo.focus) returnTo.focus();
  }
  function renderCart() {
    var out = [], j;
    for (j = 0; j < cart.length; j++) {
      var it = cart[j];
      out.push('<div class="ci"><img src="' + esc(it.img || "") + '" alt="" onerror="this.onerror=null;this.src=window.fallbackFor(this.alt)">' +
        '<div class="ct"><div dir="auto">' + esc(it.title) + '</div><small>' + esc(it.plat) + (it.size ? " · " + esc(it.size) : "") + '</small></div>' +
        '<button type="button" class="rm" data-rm="' + esc(it.id) + '" data-category="' + esc(it.category || "legacy") + '" aria-label="إزالة">×</button></div>');
    }
    $("clist").innerHTML = out.join("");
    $("cempty").style.display = cart.length ? "none" : "block";
    $("cfoot").style.display = cart.length ? "block" : "none";
    $("cn2").innerHTML = cart.length; $("cn3").innerHTML = cart.length;
    var b = $("cbadge"); b.innerHTML = cart.length; b.style.display = cart.length ? "block" : "none";
    if (cart.length) $("csend").href = "https://wa.me/9647749932347?text=" + encodeURIComponent(cartMsg());
    syncAdds();
  }
  function addToCart(id, category) {
    if (inCart(id, category)) return 0;
    var g = byId(id, category); if (!g) return 0;
    cart.push({ id: g.id, category: category || cur, title: g.title, titleEn: g.titleEn || "", plat: g.plat === "PS4" ? "PS4" : "PS5", size: g.size || "", img: /^(?:https?:\/\/|covers\/)/i.test(String(g.img)) ? g.img : "" });
    saveCart(); renderCart(); return 1;
  }
  function removeCart(id, category) {
    var key = cartKey(id, category);
    for (var j = 0; j < cart.length; j++) if (cartKey(cart[j].id, cart[j].category) === key) { cart.splice(j, 1); break; }
    saveCart(); renderCart();
  }
  function toast(t) {
    var el = $("ctoast");
    if (!el) { el = document.createElement("div"); el.id = "ctoast"; el.className = "ctoast"; document.body.appendChild(el); }
    el.innerHTML = t; el.className = "ctoast show";
    if (window.__ct) clearTimeout(window.__ct);
    window.__ct = setTimeout(function () { el.className = "ctoast"; }, 2200);
  }
  function copyText(txt, btn) {
    var old = btn.innerHTML, done = function () { btn.innerHTML = "تم النسخ ✓"; setTimeout(function () { btn.innerHTML = old; }, 2000); };
    var fb = function () { var t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb); else fb();
  }
  loadCart();
  window.syncAdds = syncAdds;

  /* chips */
  function buildChips() {
    var counts = {}, genres = [], i, k;
    for (i = 0; i < DATA.length; i++) { k = firstGenre(DATA[i]); if (!k) continue; if (!counts[k]) { counts[k] = 0; genres.push(k); } counts[k]++; }
    genres.sort(function (a, b) { return counts[b] - counts[a]; });
    var out = ['<button type="button" class="chip on" data-g="">الكل <i>' + DATA.length + '</i></button>'], n = 0;
    for (i = 0; i < genres.length; i++) { if (counts[genres[i]] < 2) continue; n++; out.push('<button type="button" class="chip" data-g="' + esc(genres[i]) + '">' + esc(genres[i]) + ' <i>' + counts[genres[i]] + '</i></button>'); }
    $("chips").innerHTML = n ? out.join("") : "";
    $("chips").style.display = n ? "block" : "none";
  }

  function apply() {
    var q = state.q, list = [];
    for (var j = 0; j < DATA.length; j++) {
      var g = DATA[j];
      if (state.genre && firstGenre(g) !== state.genre) continue;
      if (q && (normalizeSearch(g.title) + " " + normalizeSearch(g.titleEn)).indexOf(q) < 0) continue;
      list.push(g);
    }
    var s = state.sort, gi = list.length;
    var cmp = function (a, b) {
      var ga = a.grp || 0, gb = b.grp || 0;
      if (ga !== gb) return ga - gb;
      if (s === "az") return lower(a.title) < lower(b.title) ? -1 : 1;
      if (s === "za") return lower(a.title) > lower(b.title) ? -1 : 1;
      var d = (b.dl || 0) - (a.dl || 0);
      if (d) return d;
      return lower(a.title) < lower(b.title) ? -1 : 1;
    };
    list.sort(cmp);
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
    if (window.syncAdds) syncAdds();
  }

  function showMore() {
    var list = state.list, start = Math.min(state.shown, list.length);
    if (start >= list.length) return;
    state.shown = Math.min(state.shown + PAGE * 2, list.length);
    var end = state.shown, out = [];
    for (var j = start; j < end; j++) out.push(cardHTML(list[j]));
    var holder = document.createElement("div"), fragment = document.createDocumentFragment();
    holder.innerHTML = out.join("");
    while (holder.firstChild) fragment.appendChild(holder.firstChild);
    $("grid").appendChild(fragment);
    $("moreBox").style.display = end < list.length ? "block" : "none";
    $("viewed").innerHTML = "معروض: " + end + " من " + list.length;
  }

  /* modal */
  var modal = $("modal"), modalReturnFocus = null;
  function byId(id, category) {
    var source = category && TABS[category] ? (window[TABS[category].varName] || []) : DATA;
    for (var j = 0; j < source.length; j++) if (String(source[j].id) === String(id)) return source[j];
    return null;
  }
  function shortNames(v) {
    if (!v) return "";
    var parts = String(v).split(/,\s*/), out = [], seen = {};
    for (var i = 0; i < parts.length && out.length < 2; i++) {
      var p = parts[i].replace(/\b(Ltd\.|LLC|Inc\.|Co\.|Corporation|Limited|AB|SA|S\.A\.S|S\.L|Sp\. ?z ?o\.o|S\.r\.o|KK|B\.V|KG|GmbH|Pte\.)/g, "").replace(/[\s.,]+$/,"").replace(/^[\s,]+/,"").trim();
      if (p.length > 2 && !seen[p]) { seen[p] = 1; out.push(p); }
    }
    var t = out.join(", ");
    return t.length > 60 ? t.substr(0, 57) + "..." : t;
  }
  function row(label, val, raw) { return val ? '<div class="ir"><span class="il">' + label + '</span><span class="iv">' + esc(raw ? val : shortNames(val)) + "</span></div>" : ""; }
  function openModal(id, category) {
    var g = byId(id, category); if (!g) return;
    if (modal.className.indexOf("open") < 0) modalReturnFocus = document.activeElement;
    var badge = g.plat === "PS4" ? '<span class="plat">PS4</span>' : (g.legacy ? '<span class="lg">PS4 تعمل على PS5</span>' : '<span class="plat">PS5</span>');
    if (g.ar && g.plat !== "PS4") badge = '<span class="ar">معربة</span>' + badge;
    $("mbody").innerHTML =
      '<div class="mcover"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + '" onerror="this.onerror=null;this.src=window.fallbackFor(this.alt)">' + badge + "</div>" +
      '<div class="minfo"><h3 id="modalTitle" dir="auto">' + esc(g.title) + "</h3>" +
      (g.titleEn ? '<p class="ten" dir="ltr">' + esc(g.titleEn) + "</p>" : "") +
      row("الحجم", g.size) + row("النوع", g.genre, 1) + row("لغة الشاشة", g.lang, 1) + row("نوع الترجمة", g.tr, 1) +
      row("المطور", g.dev) + row("الناشر", g.pub) + row("سنة الإصدار", g.rel || g.year, 1) + row("اللاعبون", g.players, 1) +
      row("التحميلات", g.dl ? fmt(g.dl) : "") + row("التقييم", g.st && parseFloat(g.st) > 0 ? g.st : "") +
      '<div class="acts"><button class="abtn addB" type="button" id="cab">أضف إلى السلة</button><a class="abtn" id="wo" href="https://wa.me/9647749932347?text=" target="_blank" rel="noopener">اطلب هذه اللعبة (واتساب)</a><button class="abtn sec" type="button" id="cp">نسخ الاسم</button></div></div>';
    modal.className = "modal open";
    modal.setAttribute("aria-hidden", "false");
    document.body.className = "locked";
    $("mcard").focus();
    $("wo").href = "https://wa.me/9647749932347?text=" + encodeURIComponent("مرحباً، أريد لعبة: " + g.title + (g.titleEn && g.titleEn !== g.title ? " (" + g.titleEn + ")" : ""));
    var cab = $("cab");
    var setCab = function () { cab.innerHTML = inCart(g.id, category) ? "في السلة ✓ (اضغط للإزالة)" : "أضف إلى السلة"; cab.className = inCart(g.id, category) ? "abtn addB on" : "abtn addB"; };
    setCab();
    cab.onclick = function () {
      if (inCart(g.id, category)) { removeCart(g.id, category); toast("تمت الإزالة من السلة"); }
      else { addToCart(g.id, category); toast("تمت إضافة اللعبة إلى السلة"); }
      setCab();
    };
    var cp = $("cp");
    if (cp) cp.onclick = function () {
      var txt = g.title + (g.titleEn && g.titleEn !== g.title ? " (" + g.titleEn + ")" : "");
      var done = function () { cp.innerHTML = "تم النسخ ✓"; };
      var fb = function () { var t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); done(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb); else fb();
    };
  }
  function closeModal() {
    modal.className = "modal"; modal.setAttribute("aria-hidden", "true"); document.body.className = "";
    var returnTo = modalReturnFocus; modalReturnFocus = null;
    if (returnTo && returnTo.focus) returnTo.focus();
  }
  $("mclose").onclick = closeModal;
  $("mback").onclick = closeModal;
  document.onkeydown = function (e) {
    e = e || window.event;
    var modalOpen = modal.className.indexOf("open") >= 0;
    var drawer = $("cdrawer"), drawerOpen = drawer.className.indexOf("open") >= 0;
    var dialog = modalOpen ? $("mcard") : (drawerOpen ? $("cpanel") : null);
    if (!dialog) return;
    if (e.key === "Escape" || e.keyCode === 27) { if (modalOpen) closeModal(); else closeCart(); return; }
    if (e.key !== "Tab" && e.keyCode !== 9) return;
    var candidates = dialog.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])");
    var focusables = [];
    for (var i = 0; i < candidates.length; i++) if (candidates[i].getClientRects().length) focusables.push(candidates[i]);
    if (!focusables.length) { if (e.preventDefault) e.preventDefault(); else e.returnValue = false; dialog.focus(); return; }
    var first = focusables[0], last = focusables[focusables.length - 1], active = document.activeElement;
    if (!dialog.contains(active)) { if (e.preventDefault) e.preventDefault(); else e.returnValue = false; (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && (active === first || active === dialog)) { if (e.preventDefault) e.preventDefault(); else e.returnValue = false; last.focus(); }
    else if (!e.shiftKey && active === last) { if (e.preventDefault) e.preventDefault(); else e.returnValue = false; first.focus(); }
  };

  /* events */
  $("grid").onclick = function (e) {
    var t = e.target;
    while (t && t !== this && !t.getAttribute("data-id") && !t.getAttribute("data-add")) t = t.parentNode;
    if (!t || t === this) return;
    if (e.preventDefault) e.preventDefault(); else e.returnValue = false;
    if (t.getAttribute("data-add") !== null) {
      var aid = t.getAttribute("data-add");
      var category = t.getAttribute("data-category");
      if (inCart(aid, category)) { removeCart(aid, category); toast("تمت الإزالة من السلة"); }
      else { addToCart(aid, category); toast("أُضيفت إلى السلة"); }
      syncAdds();
      return;
    }
    openModal(t.getAttribute("data-id"), t.getAttribute("data-category"));
  };
  $("chips").onclick = function (e) {
    var t = e.target;
    while (t && t !== this && t.getAttribute("data-g") === null) t = t.parentNode;
    if (!t || t === this) return;
    var all = this.getElementsByTagName("button");
    for (var j = 0; j < all.length; j++) all[j].className = "chip";
    t.className = "chip on";
    state.genre = t.getAttribute("data-g"); state.shown = PAGE; render();
  };
  var qEl = $("q");
  qEl.oninput = function () {
    state.q = normalizeSearch(qEl.value);
    qEl.parentNode.className = state.q ? "srch has" : "srch";
    state.shown = PAGE; render();
  };
  $("qclr").onclick = function () { qEl.value = ""; qEl.parentNode.className = "srch"; state.q = ""; state.shown = PAGE; render(); qEl.focus(); };
  $("sort").onchange = function () { state.sort = this.value; state.shown = PAGE; render(); };
  $("more").onclick = showMore;

  /* cart events */
  $("cfab").onclick = function (e) { if (e.preventDefault) e.preventDefault(); openCart(); };
  $("cclose").onclick = closeCart;
  $("cback").onclick = closeCart;
  $("clist").onclick = function (e) {
    var t = e.target; while (t && t !== this && t.getAttribute("data-rm") === null) t = t.parentNode;
    if (t && t !== this) { removeCart(t.getAttribute("data-rm"), t.getAttribute("data-category")); toast("تمت الإزالة من السلة"); }
  };
  $("cclr").onclick = function () { cart = []; saveCart(); renderCart(); toast("تم تفريغ السلة"); };
  $("ccopy").onclick = function () { if (cart.length) copyText(cartMsg(), this); };
  $("csend").onclick = function (e) { if (!cart.length) { if (e && e.preventDefault) e.preventDefault(); return; } };
  renderCart();

  /* tabs */
  function selectTab(t) {
    if (!TABS[t]) t = "ps5ar";
    var btns = $("tabs").getElementsByTagName("button");
    for (var j = 0; j < btns.length; j++) btns[j].className = btns[j].getAttribute("data-t") === t ? "on" : "";
    $("htitle").innerHTML = TABS[t].title;
    $("hsub").innerHTML = TABS[t].sub;
    cur = t;
    if (loaded[t]) { DATA = window[TABS[t].varName] || []; start(); return; }
    DATA = []; state.list = []; state.q = ""; state.genre = ""; state.shown = PAGE;
    qEl.value = ""; qEl.parentNode.className = "srch";
    $("chips").innerHTML = ""; $("chips").style.display = "none";
    $("grid").innerHTML = "";
    $("n").innerHTML = "0"; $("moreBox").style.display = "none";
    $("viewed").innerHTML = "جارٍ التحميل...";
    $("empty").hidden = true;
    if (loading[t]) return;
    loading[t] = 1;
    var s = document.createElement("script");
    s.src = TABS[t].file;
    s.onload = function () {
      loaded[t] = 1; loading[t] = 0;
      if (t !== cur) return;
      DATA = window[TABS[t].varName] || []; start();
    };
    s.onerror = function () {
      loading[t] = 0;
      if (t !== cur) return;
      $("viewed").innerHTML = ""; $("empty").hidden = false; $("empty").innerHTML = "تعذر تحميل الألعاب";
    };
    document.body.appendChild(s);
  }
  function start() {
    state.genre = ""; state.q = ""; state.shown = PAGE;
    qEl.value = ""; qEl.parentNode.className = "srch";
    $("empty").innerHTML = "لا توجد نتائج مطابقة لبحثك";
    buildChips(); render();
    if (window.location.hash !== "#" + cur) { try { history.replaceState(null, "", "#" + cur); } catch (e) {} }
  }
  $("tabs").onclick = function (e) {
    var t = e.target; while (t && t !== this && !t.getAttribute("data-t")) t = t.parentNode;
    if (t && t !== this) selectTab(t.getAttribute("data-t"));
  };
  window.onhashchange = function () { var h = window.location.hash.slice(1); if (h && h !== cur) selectTab(h); };
  selectTab(window.location.hash.slice(1) || "ps5ar");
})();
