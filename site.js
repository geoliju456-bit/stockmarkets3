/* EasyStockMarkets – shared behaviour for every page: theme toggle, mobile menu, active link, year. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---- Light / dark theme (initial theme is applied by a tiny inline script in <head> to avoid a flash) ---- */
  var themeBtn = document.getElementById("themeToggle");
  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = root.dataset.theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("esm-theme", root.dataset.theme); } catch (e) { /* storage unavailable */ }
      syncThemeButton();
    });
    syncThemeButton();
  }

  /* ---- Mobile hamburger menu ---- */
  var button = document.querySelector(".menu-toggle");
  var menu = document.getElementById("primaryNav");
  if (button && menu) {
    var setOpen = function (open, returnFocus) {
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      menu.classList.toggle("is-open", open);
      if (!open && returnFocus) button.focus();
    };
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") setOpen(false, true);
    });
    document.addEventListener("click", function (e) {
      if (button.getAttribute("aria-expanded") !== "true") return;
      if (menu.contains(e.target) || button.contains(e.target)) return;
      setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 881px)").matches) setOpen(false);
    });
  }

  /* ---- Active link on the home page (Calculators / How It Works / FAQ follow the scroll position) ---- */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll("#primaryNav a[data-section]"));
  if (spyLinks.length) {
    var sections = spyLinks.map(function (a) { return document.getElementById(a.getAttribute("data-section")); });
    var ticking = false;
    var update = function () {
      ticking = false;
      var current = 0;
      sections.forEach(function (sec, i) {
        if (sec && sec.getBoundingClientRect().top <= 140) current = i;
      });
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = sections.length - 1;
      spyLinks.forEach(function (a, i) {
        var on = i === current;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("hashchange", update);
    update();
  }

  /* ---- Footer year ---- */
  var y = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll(".current-year"), function (el) { el.textContent = y; });
})();
