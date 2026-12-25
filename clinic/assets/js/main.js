/* الوظائف العامة: تنقل، ثيم، حركة، عدادات، حالة الدوام */
(function () {
  "use strict";
  var C = window.CLINIC || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- preloader ---------- */
  var pre = $(".preloader");
  function hidePre() { if (pre) pre.classList.add("done"); }
  window.addEventListener("load", function () { setTimeout(hidePre, 350); });
  setTimeout(hidePre, 3500);

  /* ---------- header / progress / to-top ---------- */
  var header = $(".header"), prog = $(".progress"), toTop = $(".to-top");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", y > 30);
    if (prog) prog.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    if (toTop) toTop.classList.toggle("show", y > 600);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- mobile menu ---------- */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- theme ---------- */
  var tbtn = $(".theme-btn");
  if (tbtn) tbtn.addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", cur);
    try { localStorage.setItem("theme", cur); } catch (e) { /* ignore */ }
  });

  /* ---------- reveal on scroll ---------- */
  var rev = $$(".reveal,.reveal-x");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("in"); });

  /* ---------- counters ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = to + suffix; return; }
    var t0 = performance.now(), dur = 1600;
    (function step(t) {
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else counters.forEach(countUp);

  /* ---------- spotlight + 3D tilt on cards ---------- */
  var fine = window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (fine && !reduce) {
    $$(".card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
        var rx = ((y / r.height) - 0.5) * -7, ry = ((x / r.width) - 0.5) * 7;
        c.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-6px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    /* magnetic buttons */
    $$(".btn-primary,.btn-ghost").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.14) + "px," + ((e.clientY - r.top - r.height / 2) * 0.22) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    /* custom cursor */
    var cur = $(".cursor");
    if (cur) {
      var tx = 0, ty = 0, cx = 0, cy = 0;
      window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); }, { passive: true });
      (function loop() {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        cur.style.transform = "translate(" + cx + "px," + cy + "px)";
        requestAnimationFrame(loop);
      })();
      $$("a,button,.card,summary,input,select,textarea").forEach(function (el) {
        el.addEventListener("mouseenter", function () { cur.classList.add("big"); });
        el.addEventListener("mouseleave", function () { cur.classList.remove("big"); });
      });
    }
    /* parallax shapes */
    var shapes = $$(".shape");
    if (shapes.length) window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (y > 1200) return;
      shapes.forEach(function (s, i) { s.style.transform = "translateY(" + (y * (0.06 + i * 0.03)) + "px)"; });
    }, { passive: true });
  }

  /* ---------- hero particles (canvas) ---------- */
  var cv = $("#particles");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), W, H, P = [], N = window.innerWidth < 700 ? 16 : 30, running = true;
    var cols = ["230,24,141", "232,76,156", "139,33,120"];
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk() {
      return { x: Math.random() * W, y: H + Math.random() * 80, r: 4 + Math.random() * 16, v: 0.25 + Math.random() * 0.7,
        a: 0.08 + Math.random() * 0.2, d: Math.random() * 6.28, c: cols[(Math.random() * 3) | 0] };
    }
    size(); for (var i = 0; i < N; i++) { var p = mk(); p.y = Math.random() * H; P.push(p); }
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) draw(); });
    var draw = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      P.forEach(function (p, i) {
        p.y -= p.v; p.d += 0.01; p.x += Math.sin(p.d) * 0.4;
        if (p.y < -30) P[i] = mk();
        var g = ctx.createRadialGradient(p.x - p.r * .3, p.y - p.r * .3, 1, p.x, p.y, p.r);
        g.addColorStop(0, "rgba(255,255,255," + (p.a + .25) + ")"); g.addColorStop(1, "rgba(" + p.c + "," + p.a + ")");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- open / closed status (Asia/Aden) ---------- */
  function yemenNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: C.timezone || "Asia/Aden", hour: "numeric", minute: "numeric", weekday: "short", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { h: parseInt(o.hour, 10) % 24, m: parseInt(o.minute, 10), d: map[o.weekday] };
    } catch (e) {
      var n = new Date(); var u = new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 3 * 3600000);
      return { h: u.getHours(), m: u.getMinutes(), d: u.getDay() };
    }
  }
  function renderStatus() {
    var t = yemenNow(), oh = C.openHour || 15, ch = C.closeHour || 21;
    var closedDay = (C.closedDays || []).indexOf(t.d) > -1;
    var open = !closedDay && t.h >= oh && t.h < ch;
    var txt = open ? "مفتوح الآن — حتى 9:00 مساءً" : (closedDay ? "مغلق اليوم" : (t.h < oh ? "مغلق الآن — نفتح 3:00 عصراً" : "مغلق الآن — نفتح غداً 3:00 عصراً"));
    $$("[data-status]").forEach(function (el) {
      var lbl = $(".status-text", el); if (lbl) lbl.textContent = txt;
      var dot = $(".dot-live", el); if (dot) dot.classList.toggle("closed", !open);
    });
  }
  renderStatus(); setInterval(renderStatus, 60000);

  /* ---------- misc ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$('a[target="_blank"]').forEach(function (a) { a.setAttribute("rel", "noopener noreferrer"); });
})();
