/* ================================================================
   200Team · فريق 200 — Site script
   ----------------------------------------------------------------
   1. Language switch (English / Arabic), remembered per visitor
   2. Header shadow on scroll and mobile menu
   3. Hero animation start and scroll reveals
   4. Active menu link while scrolling
   5. Project video player
   You normally don't need to edit this file.
   ================================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "200team-lang";

  /* ---------- 1. Language ---------- */
  function currentLang() { return root.getAttribute("lang") === "ar" ? "ar" : "en"; }

  function setLang(lang, save) {
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    // <title> and <meta> tags that carry data-en / data-ar
    var title = document.querySelector("title");
    if (title && title.dataset[lang]) title.textContent = title.dataset[lang];
    document.querySelectorAll("meta[data-en]").forEach(function (m) {
      if (m.dataset[lang]) m.setAttribute("content", m.dataset[lang]);
    });

    if (save) { try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {} }
  }

  function initialLang() {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl === "ar" || fromUrl === "en") return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    return (navigator.language || "").toLowerCase().indexOf("ar") === 0 ? "ar" : "en";
  }

  setLang(initialLang(), false);

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLang(currentLang() === "ar" ? "en" : "ar", true);
    });
  });

  /* ---------- 2. Header and mobile menu ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  requestAnimationFrame(onScroll);
  window.addEventListener("scroll", onScroll, { passive: true });

  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("main-nav");
  function closeMenu() {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) closeMenu(); });
  }

  /* ---------- 3. Hero animation and reveals ---------- */
  function startHero() { root.classList.add("is-loaded"); }
  var intro = document.querySelector("[data-intro]");
  var hasIntro = root.classList.contains("has-intro") && intro;
  if (hasIntro) {
    // The hero animation starts as the logo intro fades away.
    var heroTimer = setTimeout(startHero, 2350);
    var skip = function () {
      clearTimeout(heroTimer);
      intro.style.transition = "opacity .3s"; intro.style.opacity = "0";
      setTimeout(function () { intro.style.display = "none"; }, 300);
      startHero();
    };
    intro.addEventListener("click", skip);
    document.addEventListener("keydown", function once() { skip(); document.removeEventListener("keydown", once); });
    setTimeout(function () { intro.style.display = "none"; }, 2900);
  } else {
    requestAnimationFrame(startHero);
  }

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.25, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 4. Active menu link ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]:not(.btn)'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navIo.observe(s); });
  }

  /* ---------- 5. Project videos ----------
     Nothing downloads until a visitor presses play. Phones, small screens
     and slow or data-saving connections get the 720p file; others get 1080p.
     The HD button switches between them without losing the position. */
  var modal = document.querySelector("[data-video-modal]");
  if (modal && typeof modal.showModal === "function") {
    var video = modal.querySelector("video");
    var frame = modal.querySelector(".video-frame");
    var titleEl = modal.querySelector(".video-modal-title");
    var qualityBtn = modal.querySelector("[data-video-quality]");
    var opener = null, base = "", hd = false;

    var prefersHd = function () {
      var c = navigator.connection || {};
      if (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")) return false;
      // HD only when the player is large enough on screen to show the difference
      return window.innerWidth >= 900 && window.innerWidth * (window.devicePixelRatio || 1) >= 1300;
    };
    var setSource = function (keepTime) {
      var t = keepTime ? video.currentTime : 0, wasPlaying = keepTime && !video.paused;
      qualityBtn.setAttribute("aria-pressed", String(hd));
      video.src = base + (hd ? "-1080.mp4" : "-720.mp4");
      if (t) video.addEventListener("loadedmetadata", function seek() { video.currentTime = t; video.removeEventListener("loadedmetadata", seek); });
      if (!keepTime || wasPlaying) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {}); // autoplay blocked: the controls stay visible
      }
    };
    var loading = function (on) { frame.classList.toggle("is-loading", on); };
    ["waiting", "loadstart", "seeking"].forEach(function (e) { video.addEventListener(e, function () { loading(true); }); });
    ["playing", "canplay", "seeked", "pause", "error"].forEach(function (e) { video.addEventListener(e, function () { loading(false); }); });

    document.querySelectorAll("[data-video]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        opener = btn;
        base = btn.getAttribute("data-video");
        hd = prefersHd();
        titleEl.textContent = btn.getAttribute("data-title-" + currentLang()) || "";
        modal.classList.toggle("is-portrait", btn.hasAttribute("data-portrait")); // vertical phone videos
        var img = btn.querySelector("img");
        video.poster = img ? (img.currentSrc || img.src) : "";
        modal.showModal();
        document.body.classList.add("has-modal");
        setSource(false);
      });
    });

    qualityBtn.addEventListener("click", function () { hd = !hd; setSource(true); });
    modal.querySelector("[data-video-close]").addEventListener("click", function () { modal.close(); });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); }); // click outside
    modal.addEventListener("close", function () {
      video.pause();
      video.removeAttribute("src"); video.load(); // stop downloading
      loading(false);
      document.body.classList.remove("has-modal");
      if (opener) opener.focus();
    });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
