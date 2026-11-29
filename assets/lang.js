// 언어 전환: ?lang=ko|en|ja|zh  >  저장된 선택  >  브라우저 언어  >  ko
(function () {
  var SUPPORTED = ["ko", "en", "ja", "zh"];
  document.documentElement.classList.add("js");

  function pick() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && SUPPORTED.indexOf(q) >= 0) return q;
    try {
      var saved = localStorage.getItem("lang");
      if (saved && SUPPORTED.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) {
      var code = (langs[i] || "").toLowerCase().slice(0, 2);
      if (SUPPORTED.indexOf(code) >= 0) return code;
    }
    return "ko";
  }

  function apply(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-lang") === lang);
    });
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.set === lang ? "true" : "false");
    });
    var t = document.querySelector('[data-lang="' + lang + '"] h1');
    if (t) document.title = t.textContent;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.setItem("lang", b.dataset.set); } catch (e) {}
        var url = new URL(location.href);
        url.searchParams.set("lang", b.dataset.set);
        history.replaceState(null, "", url);
        apply(b.dataset.set);
      });
    });
    apply(pick());
  });
})();
