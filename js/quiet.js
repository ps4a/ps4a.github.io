/* شاشة الحالة الصامتة: تُظهر نجاح/فشل التنفيذ فقط، دون سجل الأكواد. */
(function () {
  "use strict";
  var boot = document.getElementById("bootBtn");
  var bar = document.getElementById("statusbar");
  var done = false;
  var t0 = Date.now();

  function ok() {
    if (done) return;
    done = true;
    try { sessionStorage.removeItem("jb_attempt"); } catch (e) {}
    if (boot) {
      boot.className = "status success";
      boot.textContent = "تم التشغيل بنجاح ✓";
    }
    if (bar) {
      bar.className = "ok";
      bar.textContent = "GoldHEN يعمل الآن — أغلق المتصفح وابدأ اللعب.";
    }
  }

  function bad(msg, noRetry) {
    if (done) return;

    /* إعادة محاولة تلقائية عند فشل سباق النواة (فشل مؤقت شائع في ثغرة Lapse) */
    if (!noRetry && boot && /لم تكتمل العملية/.test(msg)) {
      var n = 0;
      try { n = parseInt(sessionStorage.getItem("jb_attempt") || "0", 10) || 0; } catch (e) {}
      if (n < 2) {
        try { sessionStorage.setItem("jb_attempt", String(n + 1)); } catch (e) {}
        boot.className = "status loading";
        boot.innerHTML = '<span class="spin"></span>إعادة المحاولة تلقائيًا (' + (n + 2) + "/3)…";
        if (bar) { bar.className = ""; bar.textContent = "محاولة جديدة خلال لحظات — لا تغلق الصفحة."; }
        setTimeout(function () { location.reload(); }, 1200);
        return;
      }
    }

    done = true;
    if (boot) {
      boot.className = "status error";
      boot.textContent = msg;
    }
    if (bar) {
      bar.className = "";
      bar.textContent = "أعد فتح المتصفح وحاول مجددًا — نسبة النجاح ليست 100%.";
    }
  }

  window.__quietOk = ok;
  window.__quietFail = bad;

  setInterval(function () {
    if (done) return;
    var st = document.getElementById("state");
    var log = document.getElementById("console");
    var stText = st ? st.textContent : "";
    var logText = window.__jbLog ? window.__jbLog() : (log ? log.textContent : "");

    if (document.body.className.indexOf("done") > -1 ||
        /تم الجلبريك|jailbreak success|Created bin thread/i.test(stText)) { ok(); return; }

    if (document.body.className.indexOf("fail") > -1 ||
        /gave up after|exploit failed|not supported|has no |Failed to load script|Unsupported console|HTTP 4\d\d|HTTP 5\d\d/i.test(logText) ||
        (Date.now() - t0 > 3000 && /\[-\]/.test(logText))) {
      bad("لم تكتمل العملية");
      return;
    }

    if (Date.now() - t0 > 120000) bad("لم تكتمل العملية");
  }, 800);
})();
