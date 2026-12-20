(function () {
  "use strict";

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- theme toggle ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  var root = document.documentElement;

  function isDark() {
    var explicit = root.dataset.theme;
    if (explicit === "dark") return true;
    if (explicit === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("mm-theme", next); } catch (e) {}
    });
  }

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- progress bar ---------- */
  var progressBar = document.getElementById("progress-bar");
  var toTop = document.getElementById("to-top");

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + "%";
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- command palette ---------- */
  var palette = document.getElementById("palette");
  var paletteInput = document.getElementById("palette-input");
  var paletteList = document.getElementById("palette-list");
  var paletteOpen = document.getElementById("palette-open");

  var items = [
    { label: "Home", hint: "Section", href: "../index.html#home" },
    { label: "Projects", hint: "Section", href: "../index.html#projects" },
    { label: "Courses", hint: "Section", href: "../index.html#courses" },
    { label: "Experience", hint: "Section", href: "../index.html#experience" },
    { label: "Education", hint: "Section", href: "../index.html#education" },
    { label: "About", hint: "Section", href: "../index.html#about" },
    { label: "Contact", hint: "Section", href: "../index.html#contact" },
    { label: "Networked Battleship", hint: "Project", href: "battleship.html" },
    { label: "Medley Relay Simulation", hint: "Project", href: "medley.html" },
    { label: "Peer-to-Peer File Sharing", hint: "Project", href: "p2p.html" },
    { label: "Connected Component Finder", hint: "Project", href: "components.html" },
    { label: "Sliding Puzzle Generator", hint: "Project", href: "sliding.html" },
    { label: "Blockade Board Game", hint: "Project", href: "blockade.html" },
    { label: "GitHub profile", hint: "External", href: "https://github.com/micjo134" },
    { label: "LinkedIn profile", hint: "External", href: "https://www.linkedin.com/in/mickey-mpofu" }
  ];

  var activeIndex = 0;
  var lastFocus = null;

  function renderPalette(query) {
    var q = (query || "").toLowerCase().trim();
    var filtered = items.filter(function (item) {
      return !q || item.label.toLowerCase().indexOf(q) !== -1 ||
        item.hint.toLowerCase().indexOf(q) !== -1;
    });

    activeIndex = 0;
    paletteList.innerHTML = "";

    if (!filtered.length) {
      var empty = document.createElement("div");
      empty.className = "palette-empty";
      empty.textContent = "No matches.";
      paletteList.appendChild(empty);
      return;
    }

    filtered.forEach(function (item, i) {
      var a = document.createElement("a");
      a.href = item.href;
      a.setAttribute("role", "option");
      if (i === 0) a.classList.add("is-active");

      var span = document.createElement("span");
      span.textContent = item.label;

      var small = document.createElement("small");
      small.textContent = item.hint;

      a.appendChild(span);
      a.appendChild(small);
      paletteList.appendChild(a);
    });
  }

  function openPalette() {
    if (!palette) return;
    lastFocus = document.activeElement;
    palette.hidden = false;
    paletteInput.value = "";
    renderPalette("");
    paletteInput.focus();
  }

  function closePalette() {
    if (!palette) return;
    palette.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function moveActive(dir) {
    var options = paletteList.querySelectorAll("a");
    if (!options.length) return;

    activeIndex = (activeIndex + dir + options.length) % options.length;

    options.forEach(function (opt, i) {
      opt.classList.toggle("is-active", i === activeIndex);
    });

    options[activeIndex].scrollIntoView({ block: "nearest" });
  }

  if (palette && paletteInput && paletteList) {
    if (paletteOpen) paletteOpen.addEventListener("click", openPalette);

    paletteInput.addEventListener("input", function () {
      renderPalette(paletteInput.value);
    });

    palette.addEventListener("click", function (e) {
      if (e.target === palette) closePalette();
    });

    document.addEventListener("keydown", function (e) {
      var isMac = navigator.platform.toUpperCase().indexOf("MAC") !== -1;
      var cmdK = (isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "k";

      if (cmdK) {
        e.preventDefault();
        if (palette.hidden) openPalette(); else closePalette();
        return;
      }

      if (palette.hidden) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        moveActive(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveActive(-1);
      } else if (e.key === "Enter") {
        var options = paletteList.querySelectorAll("a");
        if (options[activeIndex]) {
          e.preventDefault();
          options[activeIndex].click();
          closePalette();
        }
      }
    });

    renderPalette("");
  }
})();