/**
 * EventSphere — UI Utilities, Toast Notifications, SVG QR Generator, and CSV Export
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDate(dateStr) {
  if (!dateStr) return 'TBD';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hh, mm] = timeStr.split(':').map(Number);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour = hh % 12 || 12;
  return `${hour}:${String(mm || 0).padStart(2, '0')} ${suffix}`;
}

export function formatRelativeTime(isoStr) {
  if (!isoStr) return '';
  const diffMs = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon =
    type === 'success' ? '✓' : type === 'error' ? '!' : type === 'warning' ? '★' : 'i';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-msg">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

/**
 * Generates a crisp, deterministic QR-style SVG badge encoded from the ticket code.
 * Zero external dependencies so it works 100% reliably offline during live demos.
 */
export function renderTicketQrSvg(ticketCode, size = 104) {
  const grid = 21;
  const cells = [];

  // Deterministic hash from ticketCode
  let seed = 2166136261;
  for (let i = 0; i < ticketCode.length; i++) {
    seed ^= ticketCode.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinder = (r, c) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= grid - 7;
    const inBottomLeft = r >= grid - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderPixel = (r, c) => {
    const lr = r >= grid - 7 ? r - (grid - 7) : r;
    const lc = c >= grid - 7 ? c - (grid - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        filled = finderPixel(r, c);
      } else if (r === 6 || c === 6) {
        filled = (r + c) % 2 === 0;
      } else {
        seed ^= (r * 31 + c * 17) & 0xff;
        seed = Math.imul(seed, 16777619);
        filled = (seed >>> 0) % 100 < 48;
      }
      if (filled) {
        cells.push(`<rect x="${c}" y="${r}" width="1" height="1" rx="0.15" />`);
      }
    }
  }

  return `
    <svg viewBox="0 0 ${grid} ${grid}" width="${size}" height="${size}" class="qr-svg" aria-label="QR Pass for ${escapeHtml(ticketCode)}">
      <rect width="${grid}" height="${grid}" fill="#ffffff" />
      <g fill="#0f172a">${cells.join('')}</g>
    </svg>
  `;
}

export function exportRegistrationsCsv(eventTitle, registrations) {
  const headers = [
    'Ticket Code',
    'Participant Name',
    'Email',
    'Phone',
    'Organization',
    'Track / Tier',
    'Status',
    'Checked In',
    'Registered At',
    'Notes'
  ];

  const escapeCsv = (val) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = registrations.map((r) =>
    [
      r.ticketCode,
      r.name,
      r.email,
      r.phone,
      r.organization,
      r.track,
      r.status,
      r.checkedIn ? 'Yes' : 'No',
      r.registeredAt,
      r.notes
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (eventTitle || 'registrations').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `${safeName}-attendees.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
