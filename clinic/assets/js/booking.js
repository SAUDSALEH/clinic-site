/* نموذج الحجز: تحقق + تعقيم + فتح واتساب. لا يوجد خادم ولا تخزين للبيانات. */
(function () {
  "use strict";
  var form = document.getElementById("bookingForm");
  if (!form) return;
  var C = window.CLINIC || {};
  var msg = document.getElementById("formMsg");
  var date = form.elements.date;

  /* أقل تاريخ = اليوم */
  var t = new Date(); var pad = function (n) { return String(n).padStart(2, "0"); };
  var today = t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
  if (date) date.min = today;

  function clean(s, max) {
    return String(s || "").replace(/[\u0000-\u001F\u007F<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }
  function toLatinDigits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
                    .replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x06F0; });
  }
  function setErr(name, m) {
    var f = form.elements[name]; if (!f) return;
    var wrap = f.closest(".field"); wrap.classList.toggle("invalid", !!m);
    wrap.querySelector(".err").textContent = m || "";
  }
  function setMsg(m, ok) { msg.textContent = m; msg.className = "form-msg " + (ok ? "ok" : "bad"); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setMsg("", true);
    if (form.elements.website.value) return; /* honeypot */

    var name = clean(form.elements.name.value, 60);
    var phone = toLatinDigits(form.elements.phone.value).replace(/[\s\-+]/g, "").replace(/^(00)?967/, "").replace(/^0/, "");
    var service = clean(form.elements.service.value, 80);
    var d = form.elements.date.value;
    var notes = clean(form.elements.notes.value, 300);
    var ok = true;

    if (name.length < 3) { setErr("name", "يرجى كتابة الاسم (3 أحرف على الأقل)"); ok = false; } else setErr("name");
    if (!/^7[01378]\d{7}$/.test(phone)) { setErr("phone", "رقم غير صحيح، مثال: 7XXXXXXXX"); ok = false; } else setErr("phone");
    if (!service) { setErr("service", "اختاري الخدمة"); ok = false; } else setErr("service");
    if (d && d < today) { setErr("date", "اختاري تاريخاً قادماً"); ok = false; } else setErr("date");
    if (!ok) { setMsg("يرجى تصحيح الحقول المحددة.", false); return; }

    /* تحديد معدل بسيط: مرة كل 20 ثانية */
    try {
      var last = parseInt(localStorage.getItem("bk_last") || "0", 10);
      if (Date.now() - last < 20000) { setMsg("يرجى الانتظار قليلاً قبل إعادة الإرسال.", false); return; }
      localStorage.setItem("bk_last", String(Date.now()));
    } catch (err) { /* ignore */ }

    var lines = [
      "السلام عليكم، أرغب بحجز موعد في " + (C.name || "العيادة") + ".",
      "الاسم: " + name,
      "الهاتف: " + phone,
      "الخدمة: " + service
    ];
    if (d) lines.push("التاريخ المفضل: " + d);
    if (notes) lines.push("ملاحظات: " + notes);
    lines.push("(دوام العيادة مسائي من 3:00 عصراً إلى 9:00 مساءً)");

    var url = "https://wa.me/" + (C.countryCode || "967") + (C.whatsapp || "776938622") + "?text=" + encodeURIComponent(lines.join("\n"));
    setMsg("جارٍ فتح واتساب لإتمام الحجز…", true);
    var w = window.open(url, "_blank", "noopener,noreferrer");
    if (!w) window.location.href = url;
  });
})();
