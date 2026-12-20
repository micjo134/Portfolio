(function () {
  "use strict";

  // Tells the head watchdog that this file actually ran.
  document.documentElement.dataset.mmReady = "1";

  var root = document.documentElement;

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- platform detection ---------- */
  var platform = (navigator.userAgentData && navigator.userAgentData.platform) ||
    navigator.platform || "";
  var isMac = platform.toUpperCase().indexOf("MAC") !== -1;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  var themeColorMeta = document.getElementById("theme-color");

  function isDark() {
    var explicit = root.dataset.theme;
    if (explicit === "dark") return true;
    if (explicit === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncThemeColor() {
    if (!themeColorMeta) return;
    themeColorMeta.setAttribute("content", isDark() ? "#090c0b" : "#f7f6f1");
  }

  syncThemeColor();

  var schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (schemeQuery.addEventListener) {
    schemeQuery.addEventListener("change", syncThemeColor);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("mm-theme", next); } catch (e) {}
      syncThemeColor();
    });
  }

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  /* ---------- progress bar + back to top ---------- */
  var progressBar = document.getElementById("progress-bar");
  var toTop = document.getElementById("to-top");
  var scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + "%";
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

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

  /* ---------- project filters ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projects = document.querySelectorAll(".project");
  var emptyMsg = document.getElementById("project-empty");
  var filterStatus = document.getElementById("filter-status");

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.dataset.filter;

      filterBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      var shown = 0;
      projects.forEach(function (card) {
        var tags = (card.dataset.tags || "").split(/\s+/);
        var show = filter === "all" || tags.indexOf(filter) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) shown++;
      });

      if (emptyMsg) emptyMsg.hidden = shown !== 0;

      if (filterStatus) {
        filterStatus.textContent = shown === 0
          ? "No projects match that filter."
          : shown + " project" + (shown === 1 ? "" : "s") + " shown.";
      }
    });
  });

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById("copy-email");
  var emailEl = document.getElementById("email");
  var statusEl = document.getElementById("status");

  if (copyBtn && emailEl) {
    var copyLabel = copyBtn.textContent;
    var copyTimer = null;

    var announce = function (msg) {
      if (statusEl) statusEl.textContent = msg;
    };

    var flashCopied = function () {
      copyBtn.textContent = "Copied!";
      announce("Email address copied to clipboard.");
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyBtn.textContent = copyLabel;
        announce("");
      }, 2000);
    };

    var fallbackCopy = function () {
      var range = document.createRange();
      range.selectNodeContents(emailEl);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      sel.removeAllRanges();
      return ok;
    };

    copyBtn.addEventListener("click", function () {
      var email = emailEl.textContent.trim();

      var attemptFallback = function () {
        if (fallbackCopy()) {
          flashCopied();
        } else {
          copyBtn.textContent = isMac ? "Press ⌘C" : "Press Ctrl+C";
          announce("Email address selected. Copy it with your keyboard.");
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.textContent = copyLabel;
            announce("");
          }, 2000);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(flashCopied, attemptFallback);
      } else {
        attemptFallback();
      }
    });
  }

  /* ---------- active nav highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navLinks.forEach(function (link) {
          if (link.getAttribute("href") === id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- command palette ---------- */
  var palette = document.getElementById("palette");
  var paletteInput = document.getElementById("palette-input");
  var paletteList = document.getElementById("palette-list");
  var paletteOpen = document.getElementById("palette-open");

  var items = [
    { label: "Home", hint: "Section", href: "#home" },
    { label: "Projects", hint: "Section", href: "#projects" },
    { label: "Courses", hint: "Section", href: "#courses" },
    { label: "Experience", hint: "Section", href: "#experience" },
    { label: "Education", hint: "Section", href: "#education" },
    { label: "About", hint: "Section", href: "#about" },
    { label: "Contact", hint: "Section", href: "#contact" },
    { label: "Networked Battleship", hint: "Project", href: "projects/battleship.html" },
    { label: "Medley Relay Simulation", hint: "Project", href: "projects/medley.html" },
    { label: "Peer-to-Peer File Sharing", hint: "Project", href: "projects/p2p.html" },
    { label: "Connected Component Finder", hint: "Project", href: "projects/components.html" },
    { label: "Sliding Puzzle Generator", hint: "Project", href: "projects/sliding.html" },
    { label: "Blockade Board Game", hint: "Project", href: "projects/blockade.html" },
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

    paletteList.textContent = "";

    if (!filtered.length) {
      var empty = document.createElement("div");
      empty.className = "palette-empty";
      empty.textContent = "No matches.";
      paletteList.appendChild(empty);
      paletteInput.removeAttribute("aria-activedescendant");
      return;
    }

    filtered.forEach(function (item, i) {
      var a = document.createElement("a");
      a.href = item.href;
      a.id = "palette-opt-" + i;
      a.setAttribute("role", "option");
      a.setAttribute("tabindex", "-1");
      a.setAttribute("aria-selected", i === 0 ? "true" : "false");
      if (i === 0) a.classList.add("is-active");

      var span = document.createElement("span");
      span.textContent = item.label;

      var small = document.createElement("small");
      small.textContent = item.hint;

      a.appendChild(span);
      a.appendChild(small);
      paletteList.appendChild(a);
    });

    activeIndex = 0;
    paletteInput.setAttribute("aria-activedescendant", "palette-opt-0");
  }

  function openPalette() {
    if (!palette) return;
    lastFocus = document.activeElement;
    palette.hidden = false;
    root.classList.add("palette-open");
    if (paletteOpen) paletteOpen.setAttribute("aria-expanded", "true");
    paletteInput.value = "";
    renderPalette("");
    paletteInput.focus();
  }

  function closePalette() {
    if (!palette) return;
    palette.hidden = true;
    root.classList.remove("palette-open");
    if (paletteOpen) paletteOpen.setAttribute("aria-expanded", "false");
    if (lastFocus && lastFocus.focus) {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function moveActive(dir) {
    var options = paletteList.querySelectorAll('[role="option"]');
    if (!options.length) return;

    activeIndex = (activeIndex + dir + options.length) % options.length;

    options.forEach(function (opt, i) {
      var on = i === activeIndex;
      opt.classList.toggle("is-active", on);
      opt.setAttribute("aria-selected", on ? "true" : "false");
    });

    paletteInput.setAttribute("aria-activedescendant", options[activeIndex].id);
    options[activeIndex].scrollIntoView({ block: "nearest" });
  }

  if (palette && paletteInput && paletteList) {
    // Show the right shortcut on the button.
    if (paletteOpen) {
      var kbd = paletteOpen.querySelector("kbd");
      if (kbd) kbd.textContent = isMac ? "⌘K" : "Ctrl K";
      paletteOpen.setAttribute(
        "title",
        "Search (" + (isMac ? "⌘K" : "Ctrl K") + ")"
      );
      paletteOpen.addEventListener("click", openPalette);
    }

    paletteInput.addEventListener("input", function () {
      renderPalette(paletteInput.value);
    });

    // Close when a result is activated by mouse — Enter is handled below.
    paletteList.addEventListener("click", function (e) {
      if (e.target.closest('[role="option"]')) closePalette();
    });

    // Keep focus inside the dialog.
    palette.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var focusables = Array.prototype.filter.call(
        palette.querySelectorAll("a[href], button, input"),
        function (el) { return el.tabIndex >= 0 && el.offsetParent !== null; }
      );
      if (!focusables.length) { e.preventDefault(); return; }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    palette.addEventListener("click", function (e) {
      if (e.target === palette) closePalette();
    });

    document.addEventListener("keydown", function (e) {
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
        var options = paletteList.querySelectorAll('[role="option"]');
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