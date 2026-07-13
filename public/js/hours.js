/**
 * hours.js — Cafe Hours Page interactions
 * Cafe Biblio
 *
 * Handles:
 *  - Rendering the weekly schedule table
 *  - Live open/closed status indicator
 *  - Auto-refresh every 30 seconds
 */

'use strict';

(function initHoursPage() {

  /* ── Schedule data ───────────────────────────────────────── */
  const schedule = [
    { day: 'Sunday',    short: 'Sun', open: '07:00', close: '22:00', dayIndex: 0 },
    { day: 'Monday',    short: 'Mon', open: '07:00', close: '22:00', dayIndex: 1 },
    { day: 'Tuesday',   short: 'Tue', open: '07:00', close: '22:00', dayIndex: 2 },
    { day: 'Wednesday', short: 'Wed', open: '07:00', close: '22:00', dayIndex: 3 },
    { day: 'Thursday',  short: 'Thu', open: '07:00', close: '22:00', dayIndex: 4 },
    { day: 'Friday',    short: 'Fri', open: '07:30', close: '22:00', dayIndex: 5 },
    { day: 'Saturday',  short: 'Sat', open: '07:30', close: '22:00', dayIndex: 6 },
  ];

  /* ── Helpers ─────────────────────────────────────────────── */
  function timeToMins(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  }

  function formatTime(t) {
    const [h, m] = t.split(':').map(Number);
    const ampm   = h >= 12 ? 'PM' : 'AM';
    const h12    = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
  }

  /* ── Render hours table ──────────────────────────────────── */
  function renderHours() {
    const now         = new Date();
    const todayIndex  = now.getDay();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const container   = document.getElementById('hoursTable');
    if (!container) return;

    container.innerHTML = '';

    schedule.forEach(row => {
      const isToday = row.dayIndex === todayIndex;
      const isOpen  = isToday
        && currentMins >= timeToMins(row.open)
        && currentMins < timeToMins(row.close);

      const div = document.createElement('div');
      div.className = `day-row flex items-center justify-between px-6 py-4 ${isToday ? 'today' : ''}`;
      div.innerHTML = `
        <div class="flex items-center gap-3">
          ${isToday
            ? '<span class="w-2 h-2 rounded-full bg-gold-400 inline-block"></span>'
            : '<span class="w-2 h-2 rounded-full bg-transparent inline-block"></span>'
          }
          <span class="text-sm font-medium ${isToday ? 'text-espresso-900 font-semibold' : 'text-espresso-800/70'}">${row.day}</span>
          ${isToday ? '<span class="text-xs bg-gold-500/15 text-gold-600 px-2 py-0.5 rounded-full font-medium">Today</span>' : ''}
        </div>
        <div class="flex items-center gap-3">
          <span class="text-sm ${isToday ? 'text-espresso-900 font-semibold' : 'text-espresso-800/60'}">${formatTime(row.open)} – ${formatTime(row.close)}</span>
          ${isToday
            ? `<span class="text-xs px-2.5 py-1 rounded-full font-medium ${isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}">${isOpen ? 'Open Now' : 'Closed'}</span>`
            : '<span class="text-xs bg-cream-100 text-espresso-800/40 px-2.5 py-1 rounded-full">Open</span>'
          }
        </div>
      `;
      container.appendChild(div);
    });
  }

  /* ── Update live status card ─────────────────────────────── */
  function updateStatus() {
    const now          = new Date();
    const todayIndex   = now.getDay();
    const currentMins  = now.getHours() * 60 + now.getMinutes();
    const todaySchedule = schedule.find(s => s.dayIndex === todayIndex);

    const dot     = document.getElementById('statusDot');
    const text    = document.getElementById('statusText');
    const timeEl  = document.getElementById('currentTime');

    if (!todaySchedule) return;

    const isOpen = currentMins >= timeToMins(todaySchedule.open)
                && currentMins <  timeToMins(todaySchedule.close);

    if (dot) dot.className = 'status-dot ' + (isOpen ? 'status-open' : 'status-closed');

    if (text) {
      text.textContent = isOpen
        ? "🟢 We're currently open — come on in!"
        : "🔴 We're currently closed";
      text.className = 'text-sm font-semibold ' + (isOpen ? 'text-green-700' : 'text-red-600');
    }

    if (timeEl) {
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
      timeEl.textContent = `${dateStr} · ${timeStr} (IST)`;
    }
  }

  /* ── Initialise ──────────────────────────────────────────── */
  renderHours();
  updateStatus();
  setInterval(updateStatus, 30000); // refresh every 30 seconds

})();
