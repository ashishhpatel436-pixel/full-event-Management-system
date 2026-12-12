import { Store } from './store.js';
import {
  escapeHtml,
  formatDate,
  formatTime,
  formatRelativeTime,
  showToast,
  renderTicketQrSvg,
  exportRegistrationsCsv
} from './ui.js';

const THEME_KEY = 'eventsphere_theme';

const CATEGORY_GRADIENTS = {
  Tech: 'linear-gradient(135deg, #FF5722 0%, #FF9800 100%)',
  Workshop: 'linear-gradient(135deg, #E64A19 0%, #FB8C00 100%)',
  Cultural: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)',
  Seminar: 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)',
  Sports: 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
};

const AppState = {
  role: 'participant', // 'participant' | 'organiser'
  participantTab: 'explore', // 'explore' | 'passes'
  organiserTab: 'events', // 'events' | 'registrations'
  searchQuery: '',
  categoryFilter: 'All',
  modeFilter: 'All',
  regEventFilter: 'All',
  regStatusFilter: 'All',
  regSearchQuery: ''
};

/* ==================== THEME (DARK / LIGHT) ==================== */
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.textContent = theme === 'dark' ? '🌙 Dark' : '☀ Light';
  }
}

/* ==================== MODAL CONTROLLER ==================== */
const MODAL_IDS = [
  'modal-event-details',
  'modal-register',
  'modal-event-form',
  'modal-announcement',
  'modal-verifier'
];

function openModal(modalId) {
  const backdrop = document.getElementById('modal-backdrop');
  MODAL_IDS.forEach((id) => {
    document.getElementById(id)?.classList.toggle('hidden', id !== modalId);
  });
  backdrop.classList.remove('hidden');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeModals() {
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.classList.add('hidden');
  backdrop.setAttribute('aria-hidden', 'true');
  MODAL_IDS.forEach((id) => document.getElementById(id)?.classList.add('hidden'));
}

/* ==================== RENDERING: PARTICIPANT PORTAL ==================== */
function renderParticipantHeroStats() {
  const published = Store.getEvents({ includeDrafts: false });
  const totalConfirmed = Store.state.registrations.filter((r) => r.status === 'Confirmed').length;
  const userRegs = Store.getUserRegistrations().filter((r) => r.status !== 'Cancelled');

  const container = document.getElementById('participant-hero-metrics');
  container.innerHTML = `
    <div class="mini-stat">
      <span class="mini-stat-val">${published.length}</span>
      <span class="mini-stat-label">Live Events</span>
    </div>
    <div class="mini-stat">
      <span class="mini-stat-val">${totalConfirmed}</span>
      <span class="mini-stat-label">Active Attendees</span>
    </div>
    <div class="mini-stat">
      <span class="mini-stat-val">${userRegs.length}</span>
      <span class="mini-stat-label">Your Passes</span>
    </div>
    <div class="mini-stat">
      <span class="mini-stat-val">Instant QR</span>
      <span class="mini-stat-label">Digital Check-In</span>
    </div>
  `;

  document.getElementById('my-passes-count').textContent = userRegs.length;
}

function renderExploreEvents() {
  const grid = document.getElementById('events-grid');
  const q = AppState.searchQuery.trim().toLowerCase();

  const events = Store.getEvents({ includeDrafts: false }).filter((ev) => {
    if (AppState.categoryFilter !== 'All' && ev.category !== AppState.categoryFilter) return false;
    if (AppState.modeFilter !== 'All' && ev.mode !== AppState.modeFilter) return false;
    if (q) {
      const hay = `${ev.title} ${ev.venue} ${ev.organiser} ${ev.category} ${(ev.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (events.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>No matching events found</h3>
        <p>Try clearing your search or switching category filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = events
    .map((ev) => {
      const confirmed = Store.getConfirmedCount(ev.id);
      const waitlisted = Store.getWaitlistCount(ev.id);
      const pct = Math.min(100, Math.round((confirmed / ev.capacity) * 100));
      const isFull = confirmed >= ev.capacity;
      const gradient = ev.bannerGradient || CATEGORY_GRADIENTS[ev.category] || CATEGORY_GRADIENTS.Tech;

      return `
        <article class="event-card">
          <div class="event-banner" style="background: ${gradient};">
            <div class="event-banner-top">
              <span class="banner-badge">${escapeHtml(ev.category)}</span>
              <span class="banner-badge">${escapeHtml(ev.mode)}</span>
            </div>
            <div class="event-banner-date">
              ${formatDate(ev.date)} • ${formatTime(ev.time)}
            </div>
          </div>

          <div class="event-body">
            <h3 class="event-title">${escapeHtml(ev.title)}</h3>
            <div class="event-meta">
              <span>📍 ${escapeHtml(ev.venue)}</span>
              <span>🏛️ ${escapeHtml(ev.organiser)}</span>
            </div>
            <p class="event-desc">${escapeHtml(ev.description)}</p>

            <div class="tags-row">
              ${(ev.tags || [])
                .slice(0, 3)
                .map((t) => `<span class="tag">#${escapeHtml(t)}</span>`)
                .join('')}
            </div>

            <div class="capacity-wrap">
              <div class="capacity-label">
                <span>${confirmed} / ${ev.capacity} Registered</span>
                <span>${isFull ? `Waitlist (${waitlisted})` : `${ev.capacity - confirmed} seats left`}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${isFull ? 'full' : ''}" style="width: ${pct}%"></div>
              </div>
            </div>

            <div class="event-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="view-event" data-id="${ev.id}">
                Details &amp; Schedule
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-action="open-register" data-id="${ev.id}">
                ${isFull ? 'Join Waitlist' : 'Register Now'}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderMyPassesAndUpdates() {
  const emailInput = document.getElementById('participant-email-input');
  emailInput.value = Store.state.currentUserEmail;

  const regs = Store.getUserRegistrations(Store.state.currentUserEmail);
  const passesList = document.getElementById('my-passes-list');
  const updatesFeed = document.getElementById('my-updates-feed');

  if (regs.length === 0) {
    passesList.innerHTML = `
      <div class="empty-state">
        <h3>No registrations for ${escapeHtml(Store.state.currentUserEmail)}</h3>
        <p>Explore live events and register to receive your instant QR Digital Pass.</p>
      </div>
    `;
  } else {
    passesList.innerHTML = regs
      .map((reg) => {
        const ev = Store.getEventById(reg.eventId);
        if (!ev) return '';
        const statusPill =
          reg.status === 'Confirmed'
            ? reg.checkedIn
              ? '<span class="pill pill-emerald">Checked In ✓</span>'
              : '<span class="pill pill-emerald">Confirmed</span>'
            : reg.status === 'Waitlisted'
              ? '<span class="pill pill-amber">Waitlisted</span>'
              : '<span class="pill pill-rose">Cancelled</span>';

        return `
          <div class="pass-card">
            <div>
              <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap; margin-bottom:0.4rem;">
                ${statusPill}
                <span class="pill pill-slate">${escapeHtml(reg.track)}</span>
              </div>
              <h3>${escapeHtml(ev.title)}</h3>
              <p class="muted" style="margin-bottom:0.35rem;">
                ${formatDate(ev.date)} • ${formatTime(ev.time)} – ${formatTime(ev.endTime)}<br />
                📍 ${escapeHtml(ev.venue)}
              </p>
              <p style="font-size:0.83rem; margin-bottom:0;">
                <strong>Attendee:</strong> ${escapeHtml(reg.name)} (${escapeHtml(reg.organization)})
              </p>
              <div class="pass-actions">
                <button type="button" class="btn btn-secondary btn-xs" data-action="view-event" data-id="${ev.id}">
                  Event Details
                </button>
                ${
                  reg.status !== 'Cancelled'
                    ? `<button type="button" class="btn btn-danger btn-xs" data-action="cancel-reg" data-id="${reg.id}">
                        Cancel Registration
                      </button>`
                    : ''
                }
              </div>
            </div>

            <div class="pass-qr-box">
              ${renderTicketQrSvg(reg.ticketCode, 96)}
              <span class="ticket-code">${escapeHtml(reg.ticketCode)}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Collect announcements from events the user is registered for (or all published if none)
  const activeEventIds = new Set(regs.filter((r) => r.status !== 'Cancelled').map((r) => r.eventId));
  const targetEvents =
    activeEventIds.size > 0
      ? Store.state.events.filter((e) => activeEventIds.has(e.id))
      : Store.getEvents({ includeDrafts: false });

  const allUpdates = [];
  targetEvents.forEach((ev) => {
    (ev.announcements || []).forEach((ann) => {
      allUpdates.push({ eventTitle: ev.title, ...ann });
    });
  });
  allUpdates.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (allUpdates.length === 0) {
    updatesFeed.innerHTML = `
      <div class="empty-state">
        <p>No organiser announcements yet.</p>
      </div>
    `;
  } else {
    updatesFeed.innerHTML = allUpdates
      .map(
        (u) => `
          <div class="update-item">
            <div class="update-item-header">
              <strong>${escapeHtml(u.eventTitle)}</strong>
              <span>${formatRelativeTime(u.createdAt)}</span>
            </div>
            <p style="margin:0; font-size:0.88rem;">${escapeHtml(u.message)}</p>
          </div>
        `
      )
      .join('');
  }
}

/* ==================== RENDERING: ORGANISER PORTAL ==================== */
function renderOrganiserKpis() {
  const allEvents = Store.state.events;
  const publishedCount = allEvents.filter((e) => e.status === 'Published').length;
  const confirmed = Store.state.registrations.filter((r) => r.status === 'Confirmed');
  const waitlisted = Store.state.registrations.filter((r) => r.status === 'Waitlisted');
  const checkedIn = confirmed.filter((r) => r.checkedIn).length;
  const checkInRate = confirmed.length ? Math.round((checkedIn / confirmed.length) * 100) : 0;

  document.getElementById('organiser-kpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total Events</div>
      <div class="kpi-value">${allEvents.length}</div>
      <div class="kpi-sub">${publishedCount} published • ${allEvents.length - publishedCount} draft</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Confirmed Registrations</div>
      <div class="kpi-value">${confirmed.length}</div>
      <div class="kpi-sub">Across all active events</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Venue Check-In Rate</div>
      <div class="kpi-value">${checkInRate}%</div>
      <div class="kpi-sub">${checkedIn} of ${confirmed.length} checked in</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Waitlist Queue</div>
      <div class="kpi-value">${waitlisted.length}</div>
      <div class="kpi-sub">Auto-promoted on cancellation</div>
    </div>
  `;
}

function renderAnalyticsBars() {
  const published = Store.getEvents({ includeDrafts: false });
  const container = document.getElementById('analytics-bars');
  if (published.length === 0) {
    container.innerHTML = `<p class="muted">Publish an event to see live capacity analytics.</p>`;
    return;
  }

  container.innerHTML = published
    .map((ev) => {
      const count = Store.getConfirmedCount(ev.id);
      const pct = Math.min(100, Math.round((count / ev.capacity) * 100));
      return `
        <div class="bar-row">
          <span class="bar-title" title="${escapeHtml(ev.title)}">${escapeHtml(ev.title)}</span>
          <div class="progress-track">
            <div class="progress-fill ${count >= ev.capacity ? 'full' : ''}" style="width: ${pct}%"></div>
          </div>
          <span class="bar-count">${count} / ${ev.capacity} (${pct}%)</span>
        </div>
      `;
    })
    .join('');
}

function renderOrganiserEventsTable() {
  const tbody = document.getElementById('organiser-events-tbody');
  const events = Store.getEvents({ includeDrafts: true });

  if (events.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:2rem;" class="muted">
          No events yet. Click "+ Create Event" to publish your first event.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = events
    .map((ev) => {
      const regs = Store.getEventRegistrations(ev.id);
      const confirmed = regs.filter((r) => r.status === 'Confirmed').length;
      const waitlisted = regs.filter((r) => r.status === 'Waitlisted').length;
      const checkedIn = regs.filter((r) => r.status === 'Confirmed' && r.checkedIn).length;
      const isPublished = ev.status === 'Published';

      return `
        <tr>
          <td>
            <strong>${escapeHtml(ev.title)}</strong><br />
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(ev.category)} • ${escapeHtml(ev.organiser)}</span>
          </td>
          <td>
            ${formatDate(ev.date)}<br />
            <span class="muted" style="font-size:0.78rem;">${formatTime(ev.time)} • ${escapeHtml(ev.venue)}</span>
          </td>
          <td>
            <span class="pill ${isPublished ? 'pill-emerald' : 'pill-slate'}">${escapeHtml(ev.status)}</span>
          </td>
          <td>
            <strong>${confirmed}</strong> / ${ev.capacity}
            ${waitlisted > 0 ? `<br /><span class="muted" style="font-size:0.76rem;">+${waitlisted} waitlisted</span>` : ''}
          </td>
          <td>${checkedIn} / ${confirmed}</td>
          <td class="text-right">
            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-xs" data-action="view-attendees" data-id="${ev.id}">
                Attendees
              </button>
              <button type="button" class="btn btn-secondary btn-xs" data-action="open-announce" data-id="${ev.id}">
                Announce
              </button>
              <button type="button" class="btn btn-secondary btn-xs" data-action="edit-event" data-id="${ev.id}">
                Edit
              </button>
              <button type="button" class="btn btn-ghost btn-xs" data-action="toggle-status" data-id="${ev.id}">
                ${isPublished ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" class="btn btn-danger btn-xs" data-action="delete-event" data-id="${ev.id}">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function getFilteredOrganiserRegistrations() {
  const q = AppState.regSearchQuery.trim().toLowerCase();
  return Store.state.registrations.filter((r) => {
    if (AppState.regEventFilter !== 'All' && r.eventId !== AppState.regEventFilter) return false;
    if (AppState.regStatusFilter !== 'All' && r.status !== AppState.regStatusFilter) return false;
    if (q) {
      const hay = `${r.name} ${r.email} ${r.ticketCode} ${r.organization}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderOrganiserRegistrationsTable() {
  const eventSelect = document.getElementById('reg-event-filter');
  const currentVal = AppState.regEventFilter;
  eventSelect.innerHTML =
    `<option value="All">All Events</option>` +
    Store.state.events
      .map((ev) => `<option value="${ev.id}">${escapeHtml(ev.title)}</option>`)
      .join('');
  eventSelect.value = currentVal;

  const rows = getFilteredOrganiserRegistrations();
  const tbody = document.getElementById('organiser-regs-tbody');

  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding:2rem;" class="muted">
          No participant registrations match the current filters.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = rows
    .map((r) => {
      const ev = Store.getEventById(r.eventId);
      const statusClass =
        r.status === 'Confirmed'
          ? 'pill-emerald'
          : r.status === 'Waitlisted'
            ? 'pill-amber'
            : 'pill-rose';

      return `
        <tr>
          <td><span class="ticket-code">${escapeHtml(r.ticketCode)}</span></td>
          <td>
            <strong>${escapeHtml(r.name)}</strong><br />
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(r.email)} • ${escapeHtml(r.phone)}</span>
          </td>
          <td>${ev ? escapeHtml(ev.title) : 'Removed Event'}</td>
          <td>
            ${escapeHtml(r.track)}<br />
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(r.organization)}</span>
          </td>
          <td><span class="pill ${statusClass}">${escapeHtml(r.status)}</span></td>
          <td>
            ${
              r.status === 'Confirmed'
                ? `<button type="button" class="btn btn-xs ${r.checkedIn ? 'btn-success' : 'btn-secondary'}" data-action="toggle-checkin" data-id="${r.id}">
                    ${r.checkedIn ? 'Checked In ✓' : 'Check In'}
                  </button>`
                : '<span class="muted">—</span>'
            }
          </td>
          <td class="text-right">
            ${
              r.status !== 'Cancelled'
                ? `<button type="button" class="btn btn-danger btn-xs" data-action="cancel-reg" data-id="${r.id}">Cancel</button>`
                : '<span class="muted">Cancelled</span>'
            }
          </td>
        </tr>
      `;
    })
    .join('');
}

/* ==================== MODALS: DETAILS, REGISTER, CREATE/EDIT ==================== */
function openEventDetailsModal(eventId) {
  const ev = Store.getEventById(eventId);
  if (!ev) return;

  const confirmed = Store.getConfirmedCount(ev.id);
  const waitlisted = Store.getWaitlistCount(ev.id);
  const isFull = confirmed >= ev.capacity;
  const gradient = ev.bannerGradient || CATEGORY_GRADIENTS[ev.category] || CATEGORY_GRADIENTS.Tech;

  const agendaHtml =
    ev.agenda && ev.agenda.length
      ? `<div class="timeline">
          ${ev.agenda
            .map(
              (item) => `
              <div class="timeline-item">
                <strong>${escapeHtml(item.time)} — ${escapeHtml(item.title)}</strong>
                ${item.speaker ? `<div class="muted" style="font-size:0.82rem;">Speaker: ${escapeHtml(item.speaker)}</div>` : ''}
              </div>
            `
            )
            .join('')}
        </div>`
      : `<p class="muted">Schedule will be announced soon.</p>`;

  const annHtml =
    ev.announcements && ev.announcements.length
      ? ev.announcements
          .map(
            (a) => `
            <div class="update-item" style="margin-bottom:0.5rem;">
              <div class="update-item-header"><span>Organiser Update</span><span>${formatRelativeTime(a.createdAt)}</span></div>
              <p style="margin:0; font-size:0.86rem;">${escapeHtml(a.message)}</p>
            </div>
          `
          )
          .join('')
      : `<p class="muted">No announcements posted yet.</p>`;

  document.getElementById('event-details-body').innerHTML = `
    <div class="detail-banner" style="background:${gradient};">
      <div style="display:flex; gap:0.5rem; margin-bottom:0.5rem;">
        <span class="banner-badge">${escapeHtml(ev.category)}</span>
        <span class="banner-badge">${escapeHtml(ev.mode)}</span>
      </div>
      <h2 style="color:#fff; margin-bottom:0.25rem;">${escapeHtml(ev.title)}</h2>
      <p style="color:rgba(255,255,255,0.92); margin:0; font-size:0.9rem;">
        Organised by ${escapeHtml(ev.organiser)} (${escapeHtml(ev.organiserEmail)})
      </p>
    </div>

    <div class="detail-grid">
      <div class="detail-box">
        <span class="detail-box-label">Date &amp; Time</span>
        <strong>${formatDate(ev.date)}</strong><br />
        <span class="muted">${formatTime(ev.time)} – ${formatTime(ev.endTime)}</span>
      </div>
      <div class="detail-box">
        <span class="detail-box-label">Venue</span>
        <strong>${escapeHtml(ev.venue)}</strong>
      </div>
      <div class="detail-box">
        <span class="detail-box-label">Availability</span>
        <strong>${confirmed} / ${ev.capacity} Filled</strong><br />
        <span class="muted">${isFull ? `Waitlist open (${waitlisted} queued)` : `${ev.capacity - confirmed} spots remaining`}</span>
      </div>
    </div>

    <div style="margin-bottom:1.15rem;">
      <h3>About This Event</h3>
      <p style="font-size:0.92rem;">${escapeHtml(ev.description)}</p>
    </div>

    <div style="margin-bottom:1.15rem;">
      <h3>Event Schedule / Agenda</h3>
      ${agendaHtml}
    </div>

    <div style="margin-bottom:1.15rem;">
      <h3>Live Updates</h3>
      ${annHtml}
    </div>

    <div class="modal-footer">
      <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
      <button type="button" class="btn btn-primary" data-action="open-register" data-id="${ev.id}">
        ${isFull ? 'Join Waitlist' : 'Register for Event'}
      </button>
    </div>
  `;

  openModal('modal-event-details');
}

function openRegisterModal(eventId) {
  const ev = Store.getEventById(eventId);
  if (!ev) return;

  const isFull = Store.getConfirmedCount(ev.id) >= ev.capacity;
  document.getElementById('reg-event-id').value = ev.id;
  document.getElementById('reg-modal-title').textContent = ev.title;
  document.getElementById('reg-modal-subtitle').textContent = `${formatDate(ev.date)} • ${ev.venue}`;
  document.getElementById('reg-modal-badge').textContent = isFull
    ? 'Event Full — Joining Waitlist'
    : 'Instant QR Pass';
  document.getElementById('reg-submit-btn').textContent = isFull
    ? 'Join Waitlist'
    : 'Confirm Registration';
  document.getElementById('reg-email').value = Store.state.currentUserEmail || '';

  openModal('modal-register');
}

function addAgendaBuilderRow(slot = { time: '', title: '', speaker: '' }) {
  const container = document.getElementById('agenda-builder-rows');
  const row = document.createElement('div');
  row.className = 'agenda-row';
  row.innerHTML = `
    <input type="text" class="ag-time" placeholder="10:00 AM" value="${escapeHtml(slot.time)}" />
    <input type="text" class="ag-title" placeholder="Session title" value="${escapeHtml(slot.title)}" />
    <input type="text" class="ag-speaker" placeholder="Speaker (optional)" value="${escapeHtml(slot.speaker)}" />
    <button type="button" class="btn btn-danger btn-xs ag-remove" title="Remove slot">&times;</button>
  `;
  row.querySelector('.ag-remove').addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function openEventFormModal(eventId = null) {
  const form = document.getElementById('event-form');
  form.reset();
  const agendaContainer = document.getElementById('agenda-builder-rows');
  agendaContainer.innerHTML = '';

  if (eventId) {
    const ev = Store.getEventById(eventId);
    if (!ev) return;
    document.getElementById('event-form-title').textContent = 'Edit Event';
    document.getElementById('ev-id').value = ev.id;
    document.getElementById('ev-title').value = ev.title;
    document.getElementById('ev-category').value = ev.category;
    document.getElementById('ev-date').value = ev.date;
    document.getElementById('ev-time').value = ev.time;
    document.getElementById('ev-end-time').value = ev.endTime;
    document.getElementById('ev-venue').value = ev.venue;
    document.getElementById('ev-mode').value = ev.mode;
    document.getElementById('ev-capacity').value = ev.capacity;
    document.getElementById('ev-organiser').value = ev.organiser;
    document.getElementById('ev-organiser-email').value = ev.organiserEmail;
    document.getElementById('ev-status').value = ev.status;
    document.getElementById('ev-tags').value = (ev.tags || []).join(', ');
    document.getElementById('ev-description').value = ev.description;

    (ev.agenda || []).forEach((slot) => addAgendaBuilderRow(slot));
  } else {
    document.getElementById('event-form-title').textContent = 'Create New Event';
    document.getElementById('ev-id').value = '';
    document.getElementById('ev-date').value = '2026-12-28';
    document.getElementById('ev-time').value = '10:00';
    document.getElementById('ev-end-time').value = '16:00';
    addAgendaBuilderRow({ time: '10:00 AM', title: 'Opening Keynote', speaker: 'Host Team' });
  }

  openModal('modal-event-form');
}

function openAnnouncementModal(eventId) {
  const ev = Store.getEventById(eventId);
  if (!ev) return;
  document.getElementById('ann-event-id').value = ev.id;
  document.getElementById('ann-event-title').textContent = `Broadcasting to attendees of: ${ev.title}`;
  document.getElementById('ann-message').value = '';
  openModal('modal-announcement');
}

/* ==================== MASTER RENDER ==================== */
function renderAll() {
  const isParticipant = AppState.role === 'participant';
  document.getElementById('participant-portal').classList.toggle('hidden', !isParticipant);
  document.getElementById('organiser-portal').classList.toggle('hidden', isParticipant);

  document.getElementById('btn-role-participant').classList.toggle('active', isParticipant);
  document.getElementById('btn-role-organiser').classList.toggle('active', !isParticipant);

  if (isParticipant) {
    renderParticipantHeroStats();
    const isExplore = AppState.participantTab === 'explore';
    document.getElementById('participant-explore-view').classList.toggle('hidden', !isExplore);
    document.getElementById('participant-passes-view').classList.toggle('hidden', isExplore);
    document.getElementById('ptab-explore').classList.toggle('active', isExplore);
    document.getElementById('ptab-passes').classList.toggle('active', !isExplore);

    if (isExplore) renderExploreEvents();
    else renderMyPassesAndUpdates();
  } else {
    renderOrganiserKpis();
    renderAnalyticsBars();
    const isEvents = AppState.organiserTab === 'events';
    document.getElementById('organiser-events-view').classList.toggle('hidden', !isEvents);
    document.getElementById('organiser-registrations-view').classList.toggle('hidden', isEvents);
    document.getElementById('otab-events').classList.toggle('active', isEvents);
    document.getElementById('otab-registrations').classList.toggle('active', !isEvents);

    if (isEvents) renderOrganiserEventsTable();
    else renderOrganiserRegistrationsTable();
  }
}

/* ==================== EVENT LISTENERS ==================== */
function bindEvents() {
  // Theme toggle
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Role switcher
  document.querySelectorAll('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.role = btn.dataset.role;
      renderAll();
    });
  });

  // Brand home
  document.getElementById('brand-home').addEventListener('click', () => {
    AppState.role = 'participant';
    AppState.participantTab = 'explore';
    renderAll();
  });

  // Reset demo data
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    Store.resetDemoData();
    showToast('Demo data restored to defaults.', 'info');
    renderAll();
  });

  // Participant sub-tabs
  document.querySelectorAll('[data-ptab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.participantTab = btn.dataset.ptab;
      renderAll();
    });
  });

  // Organiser sub-tabs
  document.querySelectorAll('[data-otab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.organiserTab = btn.dataset.otab;
      renderAll();
    });
  });

  // Participant Explore filters
  document.getElementById('explore-search').addEventListener('input', (e) => {
    AppState.searchQuery = e.target.value;
    renderExploreEvents();
  });

  document.getElementById('category-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    document.querySelectorAll('#category-chips .chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    AppState.categoryFilter = chip.dataset.cat;
    renderExploreEvents();
  });

  document.getElementById('explore-mode-filter').addEventListener('change', (e) => {
    AppState.modeFilter = e.target.value;
    renderExploreEvents();
  });

  // Switch active participant email in My Passes
  document.getElementById('btn-switch-email').addEventListener('click', () => {
    const val = document.getElementById('participant-email-input').value.trim();
    if (!val) return;
    Store.setCurrentUserEmail(val);
    renderAll();
    showToast(`Loaded passes for ${val}`, 'info');
  });

  // Organiser top actions
  document.getElementById('btn-create-event').addEventListener('click', () => openEventFormModal(null));
  document.getElementById('btn-open-verifier').addEventListener('click', () => {
    document.getElementById('verifier-code').value = '';
    const res = document.getElementById('verifier-result');
    res.className = 'verifier-result hidden';
    res.innerHTML = '';
    openModal('modal-verifier');
  });

  // Organiser registration filters & CSV export
  document.getElementById('reg-event-filter').addEventListener('change', (e) => {
    AppState.regEventFilter = e.target.value;
    renderOrganiserRegistrationsTable();
  });
  document.getElementById('reg-status-filter').addEventListener('change', (e) => {
    AppState.regStatusFilter = e.target.value;
    renderOrganiserRegistrationsTable();
  });
  document.getElementById('reg-search-input').addEventListener('input', (e) => {
    AppState.regSearchQuery = e.target.value;
    renderOrganiserRegistrationsTable();
  });
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const rows = getFilteredOrganiserRegistrations();
    if (rows.length === 0) {
      showToast('No registrations to export.', 'warning');
      return;
    }
    const evName =
      AppState.regEventFilter === 'All'
        ? 'all-events'
        : Store.getEventById(AppState.regEventFilter)?.title || 'event';
    exportRegistrationsCsv(evName, rows);
    showToast(`Exported ${rows.length} attendee records to CSV.`, 'success');
  });

  // Delegated click actions across cards, tables, and modals
  document.body.addEventListener('click', (e) => {
    if (e.target.matches('[data-close-modal]') || e.target.id === 'modal-backdrop') {
      closeModals();
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === 'view-event') {
      openEventDetailsModal(id);
    } else if (action === 'open-register') {
      openRegisterModal(id);
    } else if (action === 'cancel-reg') {
      const res = Store.cancelRegistration(id);
      if (res.ok) {
        if (res.promoted) {
          showToast(
            `Cancelled! ${res.promoted.name} was auto-promoted from the waitlist.`,
            'success'
          );
        } else {
          showToast('Registration cancelled.', 'info');
        }
        renderAll();
      }
    } else if (action === 'edit-event') {
      openEventFormModal(id);
    } else if (action === 'open-announce') {
      openAnnouncementModal(id);
    } else if (action === 'toggle-status') {
      const ev = Store.toggleEventStatus(id);
      if (ev) {
        showToast(`"${ev.title}" is now ${ev.status}.`, 'info');
        renderAll();
      }
    } else if (action === 'delete-event') {
      Store.deleteEvent(id);
      showToast('Event deleted.', 'info');
      renderAll();
    } else if (action === 'view-attendees') {
      AppState.organiserTab = 'registrations';
      AppState.regEventFilter = id;
      renderAll();
    } else if (action === 'toggle-checkin') {
      const reg = Store.toggleCheckIn(id);
      if (reg) {
        showToast(
          `${reg.name} ${reg.checkedIn ? 'checked in ✓' : 'check-in reverted'}.`,
          'success'
        );
        renderAll();
      }
    }
  });

  // Registration Form Submit
  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = Store.registerParticipant({
      eventId: document.getElementById('reg-event-id').value,
      name: document.getElementById('reg-name').value,
      email: document.getElementById('reg-email').value,
      phone: document.getElementById('reg-phone').value,
      organization: document.getElementById('reg-org').value,
      track: document.getElementById('reg-track').value,
      notes: document.getElementById('reg-notes').value
    });

    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }

    closeModals();
    e.target.reset();
    const { registration } = res;
    if (registration.status === 'Waitlisted') {
      showToast(
        `Added to Waitlist! Ticket ${registration.ticketCode} will auto-confirm if a seat opens.`,
        'warning'
      );
    } else {
      showToast(`Confirmed! Your QR Pass (${registration.ticketCode}) is ready.`, 'success');
    }
    AppState.participantTab = 'passes';
    renderAll();
  });

  // Agenda Builder Add Row
  document.getElementById('btn-add-agenda-row').addEventListener('click', () => {
    addAgendaBuilderRow();
  });

  // Create / Edit Event Form Submit
  document.getElementById('event-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('ev-id').value || null;
    const category = document.getElementById('ev-category').value;
    const tags = document
      .getElementById('ev-tags')
      .value.split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const agenda = Array.from(document.querySelectorAll('#agenda-builder-rows .agenda-row'))
      .map((row) => ({
        time: row.querySelector('.ag-time').value.trim(),
        title: row.querySelector('.ag-title').value.trim(),
        speaker: row.querySelector('.ag-speaker').value.trim()
      }))
      .filter((slot) => slot.time && slot.title);

    const saved = Store.upsertEvent({
      id,
      title: document.getElementById('ev-title').value.trim(),
      category,
      date: document.getElementById('ev-date').value,
      time: document.getElementById('ev-time').value,
      endTime: document.getElementById('ev-end-time').value,
      venue: document.getElementById('ev-venue').value.trim(),
      mode: document.getElementById('ev-mode').value,
      capacity: Math.max(1, Number(document.getElementById('ev-capacity').value) || 50),
      organiser: document.getElementById('ev-organiser').value.trim(),
      organiserEmail: document.getElementById('ev-organiser-email').value.trim(),
      status: document.getElementById('ev-status').value,
      tags,
      description: document.getElementById('ev-description').value.trim(),
      bannerGradient: CATEGORY_GRADIENTS[category] || CATEGORY_GRADIENTS.Tech,
      agenda
    });

    closeModals();
    showToast(`Event "${saved.title}" saved!`, 'success');
    renderAll();
  });

  // Announcement Form Submit
  document.getElementById('announcement-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const eventId = document.getElementById('ann-event-id').value;
    const message = document.getElementById('ann-message').value;
    const ann = Store.addAnnouncement(eventId, message);
    if (ann) {
      closeModals();
      showToast('Live update broadcast to all registered participants!', 'success');
      renderAll();
    }
  });

  // QR Ticket Verifier Form Submit
  document.getElementById('verifier-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('verifier-code').value;
    const res = Store.verifyAndCheckInByTicket(code);
    const box = document.getElementById('verifier-result');
    box.classList.remove('hidden', 'ok', 'err');

    if (!res.ok) {
      box.classList.add('err');
      box.innerHTML = `<strong>Verification Failed:</strong> ${escapeHtml(res.error)}`;
      return;
    }

    const ev = Store.getEventById(res.registration.eventId);
    box.classList.add('ok');
    box.innerHTML = `
      <strong>${res.alreadyCheckedIn ? 'Already Checked In ✓' : 'Check-In Successful ✓'}</strong><br />
      ${escapeHtml(res.registration.name)} (${escapeHtml(res.registration.organization)})<br />
      Event: ${ev ? escapeHtml(ev.title) : 'Event'} • Track: ${escapeHtml(res.registration.track)}
    `;
    renderAll();
  });
}

/* ==================== BOOTSTRAP ==================== */
initTheme();
Store.init();
bindEvents();
renderAll();
