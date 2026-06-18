/* =================================================================
   Curage Canalisation Urgence 91 — main.js (vanilla, sans dépendance)
   Personnalité : organique péri-urbain — easing doux, parallax paysage,
   reveals en cascade, accents ambre qui s'allument, mouvement chaleureux.
   ================================================================= */
(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile (aria-expanded) ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    var closeNav = function () {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("open");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
      document.body.style.overflow = !open ? "hidden" : "";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true")
        closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeNav();
    });
  }

  /* ---------- Header ombré + barre d'appel sticky au scroll ---------- */
  var header = document.querySelector(".site-header");
  var callbar = document.querySelector(".mobile-callbar");
  var lastY = window.pageYOffset;
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (callbar) {
      // Apparait après avoir un peu défilé, masquée tout en haut
      callbar.classList.toggle("show", y > 360);
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- IntersectionObserver : scroll-reveal en cascade ---------- */
  var revealEls = document.querySelectorAll(
    ".reveal, .reveal-left, .reveal-right, .reveal-zoom, [data-stagger]"
  );

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
            // accents ambre qui s'allument à l'intérieur
            var embers = entry.target.querySelectorAll(".ember");
            embers.forEach(function (em, i) {
              setTimeout(function () {
                em.classList.add("lit");
              }, 120 + i * 90);
            });
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- Parallax paysage du hero (rAF) ---------- */
  var heroBg = document.querySelector(".hero-bg");
  if (heroBg && !prefersReduced) {
    var pTicking = false;
    var applyParallax = function () {
      var rect = heroBg.parentElement.getBoundingClientRect();
      // n'agir que si visible
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        var offset = window.pageYOffset * 0.18;
        heroBg.style.transform =
          "translate3d(0," + offset.toFixed(2) + "px,0) scale(1.06)";
      }
      pTicking = false;
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!pTicking) {
          window.requestAnimationFrame(applyParallax);
          pTicking = true;
        }
      },
      { passive: true }
    );
    applyParallax();
  }

  /* ---------- Compteurs animés (stats) ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var decimals = (el.getAttribute("data-decimals") | 0) || 0;
    var duration = 1500;
    var start = null;
    // easing doux naturel (easeOutCubic)
    var ease = function (t) {
      return 1 - Math.pow(1 - t, 3);
    };
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var val = target * ease(p);
      el.textContent = decimals
        ? val.toFixed(decimals)
        : Math.round(val).toLocaleString("fr-FR");
      if (p < 1) window.requestAnimationFrame(frame);
      else
        el.textContent = decimals
          ? target.toFixed(decimals)
          : target.toLocaleString("fr-FR");
    }
    window.requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        var t = parseFloat(el.getAttribute("data-count"));
        var d = (el.getAttribute("data-decimals") | 0) || 0;
        el.textContent = d ? t.toFixed(d) : t.toLocaleString("fr-FR");
      });
    } else {
      var cObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              cObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach(function (el) {
        cObs.observe(el);
      });
    }
  }

  /* ---------- Micro-interaction : lueur ambre au pointeur (cartes) ---------- */
  if (!prefersReduced && window.matchMedia("(pointer:fine)").matches) {
    var glowEls = document.querySelectorAll("[data-glow]");
    glowEls.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });
  }

  /* ---------- FAQ : une seule réponse ouverte à la fois (accordéon doux) ---------- */
  var faqDetails = document.querySelectorAll(".faq details");
  faqDetails.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) {
        faqDetails.forEach(function (other) {
          if (other !== d) other.open = false;
        });
      }
    });
  });

  /* ---------- Année dynamique éventuelle ---------- */
  var yearEls = document.querySelectorAll("[data-year]");
  yearEls.forEach(function (el) {
    el.textContent = "2026";
  });
})();
