/* يُحمَّل مبكراً: يفعّل وضع JS والثيم قبل الرسم لتفادي الوميض */
(function () {
  "use strict";
  var d = document.documentElement;
  d.classList.add("js");
  try {
    var t = localStorage.getItem("theme");
    if (t === "dark" || t === "light") d.setAttribute("data-theme", t);
    else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) d.setAttribute("data-theme", "dark");
  } catch (e) { /* التخزين غير متاح */ }
})();
