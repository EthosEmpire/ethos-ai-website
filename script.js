/* Ethos A.I — landing page interactions
   Vanilla JS. No dependencies. Progressive enhancement. */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- dynamic copyright year ----- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----- header scroll state ----- */
  const header = document.getElementById("site-header");
  if (header) {
    const setScrolled = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    setScrolled();
    window.addEventListener("scroll", setScrolled, { passive: true });
  }

  /* ----- mobile nav ----- */
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("nav-open");
    };
    const openMenu = () => {
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      document.body.classList.add("nav-open");
    };
    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.contains("is-open");
      isOpen ? closeMenu() : openMenu();
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ----- nav dropdown ("Who It Helps" / "Product" / "Trust") -----
     Single controller. Hover on desktop, click everywhere, keyboard.
     One shared close-timer so opening another dropdown cancels the pending close. */
  (function initDropdowns() {
    const dropdowns = Array.from(document.querySelectorAll(".nav__has-menu"));
    if (!dropdowns.length) return;

    const CLOSE_DELAY = 140; // ms — enough to cross the corridor without flicker
    const hoverMQ = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 901px)");
    let closeTimer = null;
    let openDD = null;

    const cancelClose = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    };
    const close = (dd) => {
      if (!dd) return;
      dd.classList.remove("is-open");
      const b = dd.querySelector(".nav__submenu-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
      if (openDD === dd) openDD = null;
    };
    const closeAll = () => {
      cancelClose();
      dropdowns.forEach(close);
    };
    const open = (dd) => {
      cancelClose();
      dropdowns.forEach((other) => { if (other !== dd) close(other); });
      dd.classList.add("is-open");
      const b = dd.querySelector(".nav__submenu-toggle");
      if (b) b.setAttribute("aria-expanded", "true");
      openDD = dd;
    };
    const scheduleClose = (dd) => {
      cancelClose();
      closeTimer = setTimeout(() => { close(dd); closeTimer = null; }, CLOSE_DELAY);
    };

    dropdowns.forEach((dd) => {
      const btn = dd.querySelector(".nav__submenu-toggle");
      if (!btn) return;

      // click toggle — works for mouse, touch, and keyboard Enter/Space (native <button>)
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        cancelClose();
        dd.classList.contains("is-open") ? close(dd) : open(dd);
      });

      // keyboard
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          open(dd);
          const first = dd.querySelector(".nav__submenu a");
          if (first) first.focus();
        } else if (e.key === "Escape" && dd.classList.contains("is-open")) {
          e.preventDefault();
          close(dd);
        }
      });

      // desktop hover — only on real hover devices, above the mobile breakpoint
      dd.addEventListener("mouseenter", () => {
        if (!hoverMQ.matches) return;
        cancelClose();
        if (openDD !== dd) open(dd);
      });
      dd.addEventListener("mouseleave", () => {
        if (!hoverMQ.matches) return;
        if (dd.classList.contains("is-open")) scheduleClose(dd);
      });

      // arrow-key navigation between submenu links
      dd.addEventListener("keydown", (e) => {
        if (!dd.classList.contains("is-open")) return;
        const links = Array.from(dd.querySelectorAll(".nav__submenu a"));
        if (!links.length) return;
        const idx = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          links[Math.min(links.length - 1, Math.max(0, idx + 1))].focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (idx <= 0) btn.focus();
          else links[idx - 1].focus();
        }
      });

      // Tab-out closes (focus left the trigger + panel entirely)
      dd.addEventListener("focusout", () => {
        requestAnimationFrame(() => {
          if (!dd.contains(document.activeElement)) close(dd);
        });
      });
    });

    // outside click closes any open dropdown
    document.addEventListener("click", (e) => {
      if (!openDD) return;
      if (!openDD.contains(e.target)) close(openDD);
    });

    // Escape from anywhere returns focus to trigger
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !openDD) return;
      const b = openDD.querySelector(".nav__submenu-toggle");
      close(openDD);
      if (b) b.focus();
    });

    // Resize + hover-capability change: reset stale state
    window.addEventListener("resize", closeAll);
    if (typeof hoverMQ.addEventListener === "function") {
      hoverMQ.addEventListener("change", closeAll);
    } else if (typeof hoverMQ.addListener === "function") {
      hoverMQ.addListener(closeAll); // Safari < 14 fallback
    }
  })();

  /* ----- active-page marking ----- */
  (function markActivePage() {
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const map = {
      "": "home",
      "index.html": "home",
      "business.html": "business",
      "students.html": "students",
      "teachers.html": "teachers",
      "developers.html": "developers",
      "everyday.html": "everyday",
      "offline-private.html": "offline",
      "about.html": "about",
      "overview.html": "overview",
      "why-local-ai.html": "why-local-ai",
      "how-it-works.html": "how-it-works",
      "coming-soon.html": "coming-soon",
      "privacy.html": "privacy",
      "faq.html": "faq",
      "contact.html": "contact",
      "terms.html": "terms",
      "acceptable-use.html": "acceptable-use",
      "responsible-ai.html": "responsible-ai",
      "ai-disclaimer.html": "ai-disclaimer",
    };
    const key = map[path];
    if (!key) return;
    document.querySelectorAll("[data-nav]").forEach((el) => {
      if (el.dataset.nav === key) el.setAttribute("aria-current", "page");
    });
    // if a sub-page item is active, also mark its parent group toggle
    const groups = {
      audiences: new Set(["business", "students", "teachers", "developers", "everyday"]),
      product:   new Set(["overview", "why-local-ai", "how-it-works", "offline", "coming-soon"]),
      trust:     new Set(["privacy", "faq", "contact"]),
    };
    Object.entries(groups).forEach(([groupName, members]) => {
      if (members.has(key)) {
        const groupToggle = document.querySelector(`[data-nav-group="${groupName}"]`);
        if (groupToggle) groupToggle.setAttribute("aria-current", "page");
      }
    });
  })();

  /* ----- scroll reveal ----- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i * 40, 240)}ms`;
        io.observe(el);
      });
    }
  }

  /* ----- FAQ: one open at a time (optional courtesy) ----- */
  const details = document.querySelectorAll(".faq__item");
  details.forEach((d) => {
    d.addEventListener("toggle", () => {
      if (d.open) {
        details.forEach((other) => {
          if (other !== d) other.open = false;
        });
      }
    });
  });

  /* ----- signup form (development placeholder) ----- */
  const form = document.getElementById("signup-form");
  if (form) {
    const emailInput = document.getElementById("signup-email");
    const emailError = document.getElementById("signup-email-error");
    const consent = document.getElementById("signup-consent");
    const submit = document.getElementById("signup-submit");
    const status = document.getElementById("signup-status");

    const setError = (msg) => {
      if (!emailError) return;
      if (msg) {
        emailError.textContent = msg;
        emailError.hidden = false;
        emailInput.setAttribute("aria-invalid", "true");
      } else {
        emailError.textContent = "";
        emailError.hidden = true;
        emailInput.removeAttribute("aria-invalid");
      }
    };

    const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    emailInput.addEventListener("input", () => {
      if (emailInput.value && isValidEmail(emailInput.value.trim())) setError("");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.textContent = "";
      status.classList.remove("is-success", "is-error");

      const email = (emailInput.value || "").trim();
      if (!email) {
        setError("Please enter your email address.");
        emailInput.focus();
        return;
      }
      if (!isValidEmail(email)) {
        setError("Please enter a valid email address.");
        emailInput.focus();
        return;
      }
      if (!consent.checked) {
        status.textContent = "Please agree to receive launch updates before submitting.";
        status.classList.add("is-error");
        consent.focus();
        return;
      }
      setError("");

      submit.classList.add("is-loading");
      submit.disabled = true;

      // Development placeholder: no backend is connected.
      // A future integration point could read an endpoint from a config
      // and POST { email, first_name } here.
      setTimeout(() => {
        submit.classList.remove("is-loading");
        submit.disabled = false;
        status.textContent =
          "Thanks — the signup form isn't connected yet. Please email info.ethosai@gmail.com to be added to the launch list.";
        status.classList.add("is-success");
      }, 700);
    });
  }
})();
