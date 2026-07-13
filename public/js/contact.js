/**
 * contact.js — Contact Page interactions
 * Cafe Biblio
 *
 * Handles:
 *  - Leaflet map initialisation & city focus
 *  - Contact form client-side validation
 *  - Contact form API submission
 *  - Toast notifications
 */

'use strict';

/* ── Toast Utility ───────────────────────────────────────── */
function showToast(msg, type) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  const icon = (type === 'error')
    ? '<i class="fas fa-exclamation-circle"></i> '
    : '<i class="fas fa-check-circle"></i> ';
  toast.innerHTML = icon + msg;
  toast.className = (type === 'error') ? 'error' : '';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ── Leaflet Map ─────────────────────────────────────────── */
const cities = {
  hyderabad: { lat: 17.4849, lng: 78.3997, label: 'Hyderabad – Main Branch',    addr: 'Road No.9-112, Greenfields, Kukatpally' },
  bangalore: { lat: 12.9719, lng: 77.6412, label: 'Bangalore – Indiranagar',     addr: 'Indiranagar, Bangalore' },
  delhi:     { lat: 28.6315, lng: 77.2167, label: 'Delhi – Connaught Place',     addr: 'Connaught Place, New Delhi' },
  mumbai:    { lat: 19.0596, lng: 72.8295, label: 'Mumbai – Bandra West',        addr: 'Bandra West, Mumbai (Coming Soon)' },
  chennai:   { lat: 13.0418, lng: 80.2341, label: 'Chennai – T. Nagar',          addr: 'T. Nagar, Chennai' },
};

function makeIcon(isMain) {
  return L.divIcon({
    className: '',
    html: `<div style="
      background: ${isMain ? '#c8953e' : '#5c3d22'};
      width: ${isMain ? '36px' : '28px'}; height: ${isMain ? '36px' : '28px'};
      border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize:    [isMain ? 36 : 28, isMain ? 36 : 28],
    iconAnchor:  [isMain ? 18 : 14, isMain ? 36 : 28],
    popupAnchor: [0, isMain ? -36 : -28],
  });
}

let map, markers = {};

function initMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl || typeof L === 'undefined') return;

  map = L.map('map', { zoomControl: true, scrollWheelZoom: false })
         .setView([20.5, 79.5], 5);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap contributors © CARTO',
    maxZoom: 18,
  }).addTo(map);

  Object.entries(cities).forEach(([key, city]) => {
    const marker = L.marker([city.lat, city.lng], { icon: makeIcon(key === 'hyderabad') })
      .addTo(map)
      .bindPopup(
        `<strong style="font-family:'Playfair Display',serif;color:#2c1a0e;">${city.label}</strong>` +
        `<br><small style="color:#7a5230;">${city.addr}</small>`,
        { maxWidth: 200 }
      );
    markers[key] = marker;
  });

  markers.hyderabad.openPopup();
}

function focusCity(key) {
  const city = cities[key];
  if (!city || !map) return;

  document.querySelectorAll('.city-btn').forEach(b => {
    b.classList.remove('active', 'bg-mocha-500', 'text-white', 'border-mocha-400');
    b.classList.add('border-cream-200', 'text-espresso-800/60');
  });
  event.currentTarget.classList.add('active', 'bg-mocha-500', 'text-white');
  event.currentTarget.classList.remove('border-cream-200', 'text-espresso-800/60');

  map.setView([city.lat, city.lng], 13, { animate: true });
  markers[key].openPopup();
}

/* ── Contact Form ────────────────────────────────────────── */
(function initContactForm() {
  const form         = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn    = document.getElementById('submitBtn');
  const formAlert    = document.getElementById('formAlert');
  const charCountEl  = document.getElementById('charCount');
  const messageArea  = document.getElementById('contactMessage');

  /* Character counter */
  if (messageArea && charCountEl) {
    messageArea.addEventListener('input', () => {
      const len = messageArea.value.length;
      charCountEl.textContent = `${len} / 2000`;
      charCountEl.style.color = len > 1800 ? '#ef4444' : '';
    });
  }

  /* Validation rules */
  const validators = {
    name: {
      el:       () => document.getElementById('contactName'),
      errEl:    () => document.getElementById('nameError'),
      validate: v => {
        if (!v) return 'Name is required.';
        if (v.length < 2) return 'Name must be at least 2 characters.';
        return null;
      }
    },
    email: {
      el:       () => document.getElementById('contactEmail'),
      errEl:    () => document.getElementById('emailError'),
      validate: v => {
        if (!v) return 'Email is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address.';
        return null;
      }
    },
    subject: {
      el:       () => document.getElementById('contactSubject'),
      errEl:    () => document.getElementById('subjectError'),
      validate: v => {
        if (!v) return 'Subject is required.';
        if (v.length < 3) return 'Subject must be at least 3 characters.';
        return null;
      }
    },
    message: {
      el:       () => document.getElementById('contactMessage'),
      errEl:    () => document.getElementById('messageError'),
      validate: v => {
        if (!v) return 'Message is required.';
        if (v.length < 10) return 'Message must be at least 10 characters.';
        return null;
      }
    }
  };

  /* Show / clear a field error */
  function setFieldError(field, msg) {
    const input = validators[field].el();
    const errEl = validators[field].errEl();
    if (!input || !errEl) return;
    if (msg) {
      input.classList.add('is-invalid');
      input.classList.remove('is-valid');
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    } else {
      input.classList.remove('is-invalid');
      input.classList.add('is-valid');
      errEl.classList.add('hidden');
    }
  }

  /* Real-time validation on blur */
  Object.keys(validators).forEach(key => {
    const input = validators[key].el();
    if (input) {
      input.addEventListener('blur', () =>
        setFieldError(key, validators[key].validate(input.value.trim())));
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid'))
          setFieldError(key, validators[key].validate(input.value.trim()));
      });
    }
  });

  /* Loading state helpers */
  function setLoading(loading) {
    const btnText    = document.getElementById('btnText');
    const btnLoading = document.getElementById('btnLoading');
    if (submitBtn) submitBtn.disabled = loading;
    if (btnText)    btnText.classList.toggle('hidden', loading);
    if (btnLoading) btnLoading.classList.toggle('hidden', !loading);
  }

  /* Form submit */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (formAlert) formAlert.classList.add('hidden');

    let isValid = true;
    Object.keys(validators).forEach(key => {
      const input = validators[key].el();
      const error = validators[key].validate(input ? input.value.trim() : '');
      setFieldError(key, error);
      if (error) isValid = false;
    });

    if (!isValid) {
      if (formAlert) {
        formAlert.textContent = '⚠ Please fix the errors above before submitting.';
        formAlert.className = 'mb-5 px-5 py-4 rounded-xl text-sm font-medium bg-red-50 text-red-600 border border-red-100';
        formAlert.classList.remove('hidden');
      }
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const payload = {
      name:    document.getElementById('contactName').value.trim(),
      email:   document.getElementById('contactEmail').value.trim(),
      subject: document.getElementById('contactSubject').value.trim(),
      message: document.getElementById('contactMessage').value.trim()
    };

    setLoading(true);

    try {
      const res  = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (formAlert) {
          formAlert.innerHTML =
            '<i class="fas fa-check-circle"></i> Thank you! Your message has been received. We\'ll be in touch within 24 hours.';
          formAlert.className =
            'mb-5 px-5 py-4 rounded-xl text-sm font-medium bg-green-50 text-green-700 border border-green-100 flex items-center gap-2';
          formAlert.classList.remove('hidden');
        }
        form.reset();
        form.querySelectorAll('.is-valid, .is-invalid').forEach(el =>
          el.classList.remove('is-valid', 'is-invalid'));
        if (charCountEl) charCountEl.textContent = '0 / 2000';
        showToast('Message sent successfully!');
      } else {
        if (formAlert) {
          formAlert.textContent = '⚠ ' + (data.message || 'Something went wrong. Please try again.');
          formAlert.className =
            'mb-5 px-5 py-4 rounded-xl text-sm font-medium bg-red-50 text-red-600 border border-red-100';
          formAlert.classList.remove('hidden');
        }
      }
    } catch (err) {
      if (formAlert) {
        formAlert.textContent = '⚠ Network error. Please check your connection and try again.';
        formAlert.className =
          'mb-5 px-5 py-4 rounded-xl text-sm font-medium bg-red-50 text-red-600 border border-red-100';
        formAlert.classList.remove('hidden');
      }
    } finally {
      setLoading(false);
    }
  });
})();

/* ── Expose globals ──────────────────────────────────────── */
window.focusCity = focusCity;

/* ── Initialise map after DOM + Leaflet are ready ────────── */
document.addEventListener('DOMContentLoaded', initMap);
