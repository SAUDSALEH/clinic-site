/* خريطة SVG تفاعلية مبنية من الرسم المرفق + تبويب OpenStreetMap + وصف الطريق */
(function () {
  "use strict";
  var host = document.getElementById("mapSvgHost");
  if (!host) return;
  var C = window.CLINIC || {};
  var NS = "http://www.w3.org/2000/svg";

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, str, cls, extra) {
    var t = el("text", Object.assign({ x: x, y: y, "class": "m-label " + (cls || "") }, extra || {}), parent);
    t.textContent = str; return t;
  }

  var svg = el("svg", { viewBox: "0 0 1288 716", "class": "map-svg", role: "img",
    "aria-label": "خريطة توضيحية لموقع العيادة بين مفرق البقع ومعسكر الشرطة العسكرية والعمارة المضروبة" }, host);

  /* الطرق (إحداثيات مأخوذة من الرسم الأصلي بمقياس 50%) */
  var roads = [
    "M92 84 V302", "M136 84 V302", "M92 412 V630", "M136 412 V630",
    "M163 335 H384 V271", "M414 271 V335 H534 V271", "M563 271 V335 H1080 V271", "M1109 271 V335 H1257",
    "M163 378 H650 L482 616", "M680 378 L512 616", "M680 378 H827 V551",
    "M858 551 V378 H945 V475", "M975 475 V378 H1054 V443", "M1084 443 V378 H1257"
  ];
  var g = el("g", {}, svg);
  roads.forEach(function (d) { el("path", { d: d, "class": "road draw", pathLength: "1" }, g); });

  /* مفرق البقع */
  el("circle", { cx: 112, cy: 357, r: 32, "class": "poi-dot" }, svg);
  var lb = text(svg, 0, 0, "مفرق البقع", "", { transform: "translate(58 357) rotate(-90)" });

  var pois = [
    { x: 312, y: 302, w: 220, h: 60, t: "مفرق قحزة", s: "على الشارع الرئيسي شرق مفرق البقع", lines: ["مفرق قحزة"] },
    { x: 727, y: 288, w: 300, h: 78, t: "معسكر الشرطة العسكرية", s: "العيادة أمامه على الجهة الجنوبية للشارع", lines: ["معسكر", "الشرطة العسكرية"], ys: [262, 300] },
    { x: 767, y: 415, w: 130, h: 80, t: "العمارة المضروبة", s: "العيادة خلفها مباشرة", lines: ["العمارة", "المضروبة"], ys: [398, 432] },
    { x: 960, y: 505, w: 190, h: 70, t: "صالة لؤلؤة الشرق للأفراح والمناسبات", s: "على بعد خطوات شرق العيادة", lines: ["صالة لؤلؤة الشرق", "للأفراح والمناسبات"], ys: [492, 518], cls: "sm" },
    { x: 1130, y: 450, w: 110, h: 90, t: "جامعة صعدة", s: "في اتجاه الشرق", lines: ["جامعة", "صعدة"], ys: [430, 470] },
    { x: 1200, y: 358, w: 100, h: 40, t: "نسرين", s: "منطقة شرق الشارع الرئيسي", lines: ["نسرين"], ys: [358] }
  ];
  var card = host.closest(".map-card");
  var tip = document.getElementById("mapTip");

  function showTip(p, anchor) {
    if (!tip || !card) return;
    tip.textContent = "";
    var b = document.createElement("b"); b.textContent = p.t;
    var s = document.createElement("small"); s.textContent = p.s;
    tip.appendChild(b); tip.appendChild(s);
    var cr = card.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
    var left = ar.left - cr.left + ar.width / 2 - 100;
    left = Math.max(8, Math.min(left, cr.width - 248));
    tip.style.left = left + "px";
    tip.style.top = Math.max(8, ar.top - cr.top - 68) + "px";
    tip.classList.add("show");
  }
  function hideTip() { if (tip) tip.classList.remove("show"); }

  pois.forEach(function (p) {
    var grp = el("g", { "class": "poi", tabindex: "0", role: "button", "aria-label": p.t + " — " + p.s }, svg);
    el("rect", { x: p.x - p.w / 2, y: p.y - p.h / 2 - 4, width: p.w, height: p.h, rx: 10, "class": "hit" }, grp);
    p.lines.forEach(function (ln, i) { text(grp, p.x, (p.ys ? p.ys[i] : p.y), ln, p.cls || ""); });
    var rect = grp.firstChild;
    ["mouseenter", "focus", "click"].forEach(function (ev) { grp.addEventListener(ev, function () { showTip(p, rect); }); });
    ["mouseleave", "blur"].forEach(function (ev) { grp.addEventListener(ev, hideTip); });
  });

  /* العيادة */
  var cg = el("g", { "class": "poi", tabindex: "0", role: "button", "aria-label": "عيادة د. بلقيس الورد" }, svg);
  el("circle", { cx: 787, cy: 523, r: 26, "class": "pulse-ring" }, cg);
  el("circle", { cx: 787, cy: 523, r: 26, "class": "pulse-ring r2" }, cg);
  el("circle", { cx: 787, cy: 523, r: 26, "class": "clinic-dot" }, cg);
  el("rect", { x: 690, y: 497, width: 194, height: 150, rx: 12, "class": "hit" }, cg);
  text(cg, 787, 590, "عيادة", "big");
  text(cg, 787, 626, "د/بلقيس الورد", "big");
  var cinfo = { t: "عيادة د. بلقيس الورد", s: "صعدة – حارة الضباط، خلف العمارة المضروبة" };
  var cdot = cg.childNodes[2];
  ["mouseenter", "focus", "click"].forEach(function (ev) { cg.addEventListener(ev, function () { showTip(cinfo, cdot); }); });
  ["mouseleave", "blur"].forEach(function (ev) { cg.addEventListener(ev, hideTip); });

  /* رسم الطرق عند الظهور */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { card.classList.add("in-view"); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe(card);
  } else card.classList.add("in-view");

  /* ---------- التبويبات ---------- */
  var tabSvg = document.getElementById("tabSvg"), tabOsm = document.getElementById("tabOsm");
  var wrapSvg = document.getElementById("mapSvgWrap"), frameHost = document.getElementById("osmHost");
  function select(which) {
    var isSvg = which === "svg";
    tabSvg.setAttribute("aria-selected", String(isSvg)); tabOsm.setAttribute("aria-selected", String(!isSvg));
    wrapSvg.hidden = !isSvg; frameHost.hidden = isSvg; hideTip();
    if (!isSvg && !frameHost.firstChild) {
      var f = document.createElement("iframe");
      f.className = "map-frame"; f.title = "خريطة OpenStreetMap لموقع العيادة"; f.loading = "lazy";
      f.setAttribute("sandbox", "allow-scripts allow-same-origin"); f.setAttribute("referrerpolicy", "no-referrer");
      f.src = C.osmEmbed; frameHost.appendChild(f);
    }
  }
  if (tabSvg && tabOsm) {
    tabSvg.addEventListener("click", function () { select("svg"); });
    tabOsm.addEventListener("click", function () { select("osm"); });
  }

  /* ---------- الأزرار ---------- */
  var gm = document.getElementById("btnGmaps"), dir = document.getElementById("btnDir");
  if (gm) gm.href = C.mapsUrl; if (dir) dir.href = C.dirUrl;
  var share = document.getElementById("btnShare");
  if (share) share.addEventListener("click", function () {
    var data = { title: C.name, text: "موقع " + C.name + " — " + C.doctor, url: C.mapsUrl };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    var done = function () { share.querySelector("span").textContent = "تم نسخ الرابط ✓"; setTimeout(function () { share.querySelector("span").textContent = "شارك الموقع"; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(C.mapsUrl).then(done, function () { window.prompt("انسخ الرابط:", C.mapsUrl); });
    else window.prompt("انسخ الرابط:", C.mapsUrl);
  });
  var rb = document.getElementById("btnRoute"), steps = document.getElementById("routeSteps");
  if (rb && steps) rb.addEventListener("click", function () {
    var show = steps.hidden; steps.hidden = !show; rb.setAttribute("aria-expanded", String(show));
  });
})();
