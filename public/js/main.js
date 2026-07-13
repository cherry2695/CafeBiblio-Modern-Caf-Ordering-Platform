/**
 * main.js — Shared site interactions (all pages)
 * Cafe Biblio
 *
 * Handles:
 *  - Navbar scroll effect
 *  - Mobile menu toggle
 *  - Scroll-to-top button
 *  - Scroll reveal (IntersectionObserver)
 *  - Footer year
 */

'use strict';

(function initShared() {
  const nav          = document.getElementById('nav');
  const mobileMenu   = document.getElementById('mobileMenu');
  const menuToggle   = document.getElementById('menuToggle');
  const scrollTopBtn = document.getElementById('scrollTop');
  const footerYear   = document.getElementById('footerYear');

  /* ── Navbar scroll effect ──────────────────────────────── */
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  /* ── Mobile menu toggle ────────────────────────────────── */
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });

    // Close menu when a link is clicked
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ── Scroll-to-top visibility ──────────────────────────── */
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
  }

  /* ── Footer year ───────────────────────────────────────── */
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  /* ── Scroll Reveal (IntersectionObserver) ──────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
    .forEach(el => revealObserver.observe(el));

})();
