/* ============================================
   FACHRUDDIN, S.E - Vanilla JS Interactions
   - Hamburger menu toggle
   - Smooth scrolling
   - Scroll reveal (Intersection Observer)
   - Header scroll effect
   - Active nav link highlight
   - Back-to-top button
   ============================================ */

(function () {
  "use strict";

  /* -------- Helpers -------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* -------- 1. Hamburger menu -------- */
  const hamburger = $("#hamburgerBtn");
  const mainNav = $("#mainNav");
  const body = document.body;

  function closeMenu() {
    hamburger.classList.remove("open");
    mainNav.classList.remove("open");
    body.classList.remove("menu-open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Buka menu");
  }

  function openMenu() {
    hamburger.classList.add("open");
    mainNav.classList.add("open");
    body.classList.add("menu-open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Tutup menu");
  }

  if (hamburger && mainNav) {
    hamburger.addEventListener("click", () => {
      if (mainNav.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    /* Close when clicking on a nav link (mobile) */
    $$(".nav-link, .nav-cta", mainNav).forEach((link) => {
      link.addEventListener("click", () => {
        if (mainNav.classList.contains("open")) {
          closeMenu();
        }
      });
    });

    /* Close when clicking outside menu (on backdrop) */
    document.addEventListener("click", (e) => {
      if (
        mainNav.classList.contains("open") &&
        !mainNav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });

    /* Close on resize (back to desktop) */
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768 && mainNav.classList.contains("open")) {
          closeMenu();
        }
      }, 100);
    });

    /* Close on Escape key */
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mainNav.classList.contains("open")) {
        closeMenu();
      }
    });
  }

  /* -------- 2. Smooth scroll for in-page anchors -------- */
  const headerEl = $("#siteHeader");

  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerOffset = headerEl ? headerEl.offsetHeight : 0;
      const targetTop =
        target.getBoundingClientRect().top + window.pageYOffset - headerOffset + 1;

      window.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    });
  });

  /* -------- 3. Scroll Reveal via IntersectionObserver -------- */
  const revealEls = $$(".reveal");

  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    // Fallback for old browsers
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* -------- 4. Header scroll effect + active link -------- */
  const navLinks = $$(".nav-link");
  const sections = navLinks
    .map((l) => {
      const id = l.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function onScroll() {
    const scrollY = window.scrollY;

    /* Header */
    if (headerEl) {
      if (scrollY > 30) headerEl.classList.add("scrolled");
      else headerEl.classList.remove("scrolled");
    }

    /* Back-to-top */
    if (backToTop) {
      if (scrollY > 400) backToTop.classList.add("visible");
      else backToTop.classList.remove("visible");
    }

    /* Active link based on which section is in view */
    const headerOffset = headerEl ? headerEl.offsetHeight + 40 : 80;
    let currentId = "";
    for (const sec of sections) {
      const top = sec.getBoundingClientRect().top;
      if (top - headerOffset <= 0) {
        currentId = "#" + sec.id;
      }
    }
    if (currentId) {
      navLinks.forEach((l) => {
        if (l.getAttribute("href") === currentId) l.classList.add("active");
        else l.classList.remove("active");
      });
    }
  }

  /* -------- 5. Back-to-top button -------- */
  const backToTop = $("#backToTop");
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Throttled scroll listener (rAF) */
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          onScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  /* -------- 6. Year in footer -------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Initial run */
  onScroll();
})();
