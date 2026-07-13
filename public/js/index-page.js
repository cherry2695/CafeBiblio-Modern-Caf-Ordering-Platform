/**
 * index-page.js — Index page specific interactions
 * Cafe Biblio
 *
 * Handles:
 *  - Page loader hide
 *  - Menu tab switching
 *  - FAQ accordion
 *  - Newsletter form submission
 *  - Smooth scroll for anchor links
 */

'use strict';

/* ── Page Loader ─────────────────────────────────────────── */
function hideLoader() {
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('hidden');
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(hideLoader, 500);
});

// Fallback: hide loader after 4 seconds in case a resource hangs
setTimeout(hideLoader, 4000);

/* ── Menu Tab Switching ──────────────────────────────────── */
function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.remove('active');
    b.classList.add('text-espresso-800/60');
    b.classList.remove('text-espresso-900');
  });
  const activePanel = document.getElementById('panel-' + tab);
  if (activePanel) activePanel.classList.remove('hidden');
  const activeBtn = document.getElementById('tab-' + tab);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.classList.remove('text-espresso-800/60');
    activeBtn.classList.add('text-espresso-900');
  }
}

/* ── FAQ Accordion ───────────────────────────────────────── */
function toggleAccordion(btn) {
  const content = btn.nextElementSibling;
  const isOpen  = content && content.classList.contains('open');

  // Close all open accordions
  document.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('open'));
  document.querySelectorAll('.accordion-btn').forEach(b => b.classList.remove('open'));

  // Open this one if it was previously closed
  if (!isOpen && content) {
    content.classList.add('open');
    btn.classList.add('open');
  }
}

/* ── Newsletter Form ─────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const newsletterForm  = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterToast = document.getElementById('newsletterToast');

  if (newsletterForm && newsletterEmail && newsletterToast) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      newsletterEmail.value = '';
      newsletterToast.classList.add('show');
      setTimeout(() => newsletterToast.classList.remove('show'), 3500);
    });
  }

  /* ── Smooth Scroll for Anchor Links ─────────────────────── */
  const nav = document.getElementById('nav');
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = nav ? nav.offsetHeight : 0;
        window.scrollTo({ top: target.offsetTop - navHeight - 16, behavior: 'smooth' });
      }
    });
  });
});

/* ── Expose globals for inline onclick handlers ──────────── */
window.switchTab      = switchTab;
window.toggleAccordion = toggleAccordion;
