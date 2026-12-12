/**
 * EventSphere — Unified Event Management System
 * Client-side state store with localStorage persistence, waitlist auto-promotion,
 * live announcements, and demo seed data.
 */

const STORAGE_KEY = 'eventsphere_data_v1';

const DEFAULT_EVENTS = [
  {
    id: 'evt-101',
    title: 'National AI & Cloud Build Sprint 2026',
    category: 'Tech',
    status: 'Published',
    date: '2026-12-18',
    time: '09:00',
    endTime: '18:00',
    venue: 'Main Auditorium, Innovation Block',
    mode: 'In-Person',
    capacity: 120,
    organiser: 'Tech Club & Google Developer Group',
    organiserEmail: 'techclub@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    tags: ['AI/ML', 'Cloud', 'Hackathon', 'Prizes'],
    description:
      'A high-energy full-day build sprint where student teams ideate, prototype, and deploy real-world AI and cloud-native solutions. Mentors from industry will guide teams through architecture, UX, and live deployment.',
    agenda: [
      { time: '09:00 AM', title: 'Check-in & Breakfast', speaker: 'Organising Team' },
      { time: '09:45 AM', title: 'Problem Statement Reveal & Rules', speaker: 'Dr. Ananya Rao' },
      { time: '10:15 AM', title: 'Build Sprint Kickoff', speaker: 'All Teams' },
      { time: '01:30 PM', title: 'Mentor Checkpoints & Lunch', speaker: 'Industry Mentors' },
      { time: '04:30 PM', title: 'Live Demos & Judging', speaker: 'Jury Panel' },
      { time: '06:00 PM', title: 'Awards & Closing Note', speaker: 'Dean of Engineering' }
    ],
    announcements: [
      {
        id: 'ann-1',
        message: 'Bring your laptop chargers and college ID cards for fast QR check-in at Gate 2.',
        createdAt: '2026-12-12T09:30:00'
      },
      {
        id: 'ann-2',
        message: 'Cloud credits and API starter kits will be shared at 10:00 AM sharp.',
        createdAt: '2026-12-12T10:15:00'
      }
    ]
  },
  {
    id: 'evt-102',
    title: 'UI/UX & Design Systems Masterclass',
    category: 'Workshop',
    status: 'Published',
    date: '2026-12-20',
    time: '14:00',
    endTime: '17:00',
    venue: 'Design Lab 302 + Zoom Stream',
    mode: 'Hybrid',
    capacity: 40,
    organiser: 'Design Guild',
    organiserEmail: 'design@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    tags: ['Figma', 'Design Tokens', 'Accessibility'],
    description:
      'Hands-on workshop covering component architecture, color contrast, responsive grids, and turning Figma prototypes into production-ready interfaces.',
    agenda: [
      { time: '02:00 PM', title: 'Anatomy of a Design System', speaker: 'Rohan Mehta (Product Designer)' },
      { time: '03:15 PM', title: 'Live Component Build Lab', speaker: 'Rohan Mehta' },
      { time: '04:30 PM', title: 'Portfolio & Q&A', speaker: 'Design Guild' }
    ],
    announcements: [
      {
        id: 'ann-3',
        message: 'Please install Figma desktop or log into Figma web before arriving.',
        createdAt: '2026-12-11T16:00:00'
      }
    ]
  },
  {
    id: 'evt-103',
    title: 'Rhythm ’26 — Annual Cultural & Music Fest',
    category: 'Cultural',
    status: 'Published',
    date: '2026-12-24',
    time: '17:30',
    endTime: '22:00',
    venue: 'Open Air Amphitheatre',
    mode: 'In-Person',
    capacity: 300,
    organiser: 'Student Cultural Council',
    organiserEmail: 'culture@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    tags: ['Music', 'Dance', 'Live Band', 'Food Stalls'],
    description:
      'Celebrate art, music, and community! Featuring acoustic sets, contemporary dance showcases, battle of the bands, and curated food pop-ups under the stars.',
    agenda: [
      { time: '05:30 PM', title: 'Gates Open & Acoustic Showcase', speaker: 'Campus Choir' },
      { time: '07:00 PM', title: 'Inter-College Dance Finals', speaker: 'Dance Crew' },
      { time: '08:30 PM', title: 'Headliner Live Band', speaker: 'The Midnight Echoes' }
    ],
    announcements: []
  },
  {
    id: 'evt-104',
    title: 'Startup Founders & Alumni Mixer',
    category: 'Seminar',
    status: 'Published',
    date: '2026-12-22',
    time: '11:00',
    endTime: '13:30',
    venue: 'E-Cell Seminar Hall',
    mode: 'In-Person',
    capacity: 3, // Intentionally small so waitlist can be demonstrated easily!
    organiser: 'Entrepreneurship Cell',
    organiserEmail: 'ecell@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    tags: ['Startups', 'Networking', 'Pitching'],
    description:
      'Connect with alumni founders, angel investors, and student builders. Includes lightning pitches, candid founder stories, and 1-on-1 networking.',
    agenda: [
      { time: '11:00 AM', title: 'Fireside Chat: Zero to One', speaker: 'Kavya Nair (Founder, FinPulse)' },
      { time: '12:00 PM', title: '60-Second Student Pitch Roulette', speaker: 'E-Cell' },
      { time: '12:45 PM', title: 'Networking Lunch', speaker: 'All Attendees' }
    ],
    announcements: [
      {
        id: 'ann-4',
        message: 'Seats are nearly full — waitlist registrations are open and auto-promoted on cancellation!',
        createdAt: '2026-12-12T08:00:00'
      }
    ]
  },
  {
    id: 'evt-105',
    title: 'Inter-Department Futsal & Esports Cup',
    category: 'Sports',
    status: 'Published',
    date: '2026-12-27',
    time: '08:30',
    endTime: '16:30',
    venue: 'Sports Complex & Arena',
    mode: 'In-Person',
    capacity: 80,
    organiser: 'Sports & Gaming Committee',
    organiserEmail: 'sports@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    tags: ['Futsal', 'Valorant', 'Tournament'],
    description:
      'Compete for the Champions Trophy across 5v5 Futsal knockouts and tactical Esports brackets. Open to all departments.',
    agenda: [
      { time: '08:30 AM', title: 'Team Reporting & Fixtures', speaker: 'Referees' },
      { time: '09:30 AM', title: 'Group Stage Matches', speaker: 'All Teams' },
      { time: '03:00 PM', title: 'Grand Finals & Trophy Ceremony', speaker: 'Sports Director' }
    ],
    announcements: []
  },
  {
    id: 'evt-106',
    title: 'Cybersecurity & Ethical Hacking Bootcamp',
    category: 'Tech',
    status: 'Draft',
    date: '2027-01-05',
    time: '10:00',
    endTime: '15:00',
    venue: 'Security Lab 104',
    mode: 'In-Person',
    capacity: 50,
    organiser: 'InfoSec Society',
    organiserEmail: 'infosec@campus.edu',
    bannerGradient: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
    tags: ['CTF', 'OWASP', 'Security'],
    description:
      'Learn web application security fundamentals, OWASP Top 10, and solve live Capture-The-Flag challenges in a sandboxed environment.',
    agenda: [
      { time: '10:00 AM', title: 'Web Recon & Vulnerabilities', speaker: 'Arjun Verma' },
      { time: '01:00 PM', title: 'Mini CTF Challenge', speaker: 'InfoSec Society' }
    ],
    announcements: []
  }
];

const DEFAULT_REGISTRATIONS = [
  {
    id: 'reg-1',
    ticketCode: 'EVT-101-8421',
    eventId: 'evt-101',
    name: 'Ashish Patel',
    email: 'ashish.patel@campus.edu',
    phone: '+91 98765 43210',
    organization: 'B.Tech CSE — Year 3',
    track: 'Full Stack / AI',
    notes: 'Participating in team of 3',
    status: 'Confirmed',
    checkedIn: true,
    registeredAt: '2026-12-10T11:20:00'
  },
  {
    id: 'reg-2',
    ticketCode: 'EVT-101-3910',
    eventId: 'evt-101',
    name: 'Priya Sharma',
    email: 'priya.s@campus.edu',
    phone: '+91 98111 22334',
    organization: 'B.Tech IT — Year 2',
    track: 'Cloud & DevOps',
    notes: '',
    status: 'Confirmed',
    checkedIn: false,
    registeredAt: '2026-12-10T14:05:00'
  },
  {
    id: 'reg-3',
    ticketCode: 'EVT-102-5512',
    eventId: 'evt-102',
    name: 'Ashish Patel',
    email: 'ashish.patel@campus.edu',
    phone: '+91 98765 43210',
    organization: 'B.Tech CSE — Year 3',
    track: 'In-Person',
    notes: 'Interested in design tokens',
    status: 'Confirmed',
    checkedIn: false,
    registeredAt: '2026-12-11T09:10:00'
  },
  {
    id: 'reg-4',
    ticketCode: 'EVT-104-1102',
    eventId: 'evt-104',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@campus.edu',
    phone: '+91 99001 11223',
    organization: 'MBA — Year 1',
    track: 'Founder Pitch',
    notes: '',
    status: 'Confirmed',
    checkedIn: true,
    registeredAt: '2026-12-11T10:00:00'
  },
  {
    id: 'reg-5',
    ticketCode: 'EVT-104-2204',
    eventId: 'evt-104',
    name: 'Kabir Malhotra',
    email: 'kabir.m@campus.edu',
    phone: '+91 99887 76655',
    organization: 'B.Tech ECE — Year 4',
    track: 'Attendee',
    notes: '',
    status: 'Confirmed',
    checkedIn: false,
    registeredAt: '2026-12-11T11:30:00'
  },
  {
    id: 'reg-6',
    ticketCode: 'EVT-104-3309',
    eventId: 'evt-104',
    name: 'Meera Iyer',
    email: 'meera.iyer@campus.edu',
    phone: '+91 91234 56789',
    organization: 'B.Des — Year 3',
    track: 'Attendee',
    notes: '',
    status: 'Confirmed',
    checkedIn: false,
    registeredAt: '2026-12-11T12:15:00'
  },
  {
    id: 'reg-7',
    ticketCode: 'EVT-104-4418',
    eventId: 'evt-104',
    name: 'Rahul Verma',
    email: 'rahul.v@campus.edu',
    phone: '+91 90000 12345',
    organization: 'B.Tech CSE — Year 2',
    track: 'Attendee',
    notes: 'Hoping for a spot!',
    status: 'Waitlisted',
    checkedIn: false,
    registeredAt: '2026-12-11T15:40:00'
  }
];

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function generateTicketCode(eventId) {
  const prefix = eventId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${rand}`;
}

export const Store = {
  state: {
    events: [],
    registrations: [],
    currentUserEmail: 'ashish.patel@campus.edu'
  },

  init() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.events) && Array.isArray(parsed.registrations)) {
          this.state = {
            events: parsed.events,
            registrations: parsed.registrations,
            currentUserEmail: parsed.currentUserEmail || 'ashish.patel@campus.edu'
          };
          return;
        }
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage, using defaults.', e);
    }
    this.resetDemoData();
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to persist state.', e);
    }
  },

  resetDemoData() {
    this.state = {
      events: clone(DEFAULT_EVENTS),
      registrations: clone(DEFAULT_REGISTRATIONS),
      currentUserEmail: 'ashish.patel@campus.edu'
    };
    this.save();
  },

  getEvents({ includeDrafts = false } = {}) {
    return this.state.events
      .filter((ev) => includeDrafts || ev.status === 'Published')
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  getEventById(id) {
    return this.state.events.find((ev) => ev.id === id) || null;
  },

  getEventRegistrations(eventId) {
    return this.state.registrations.filter((r) => r.eventId === eventId);
  },

  getConfirmedCount(eventId) {
    return this.state.registrations.filter(
      (r) => r.eventId === eventId && r.status === 'Confirmed'
    ).length;
  },

  getWaitlistCount(eventId) {
    return this.state.registrations.filter(
      (r) => r.eventId === eventId && r.status === 'Waitlisted'
    ).length;
  },

  getUserRegistrations(email = this.state.currentUserEmail) {
    const normalized = (email || '').trim().toLowerCase();
    return this.state.registrations
      .filter((r) => r.email.toLowerCase() === normalized)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  },

  upsertEvent(eventData) {
    if (eventData.id) {
      const idx = this.state.events.findIndex((e) => e.id === eventData.id);
      if (idx !== -1) {
        this.state.events[idx] = { ...this.state.events[idx], ...eventData };
        this.save();
        return this.state.events[idx];
      }
    }
    const newEvent = {
      ...eventData,
      id: `evt-${Date.now().toString().slice(-5)}`,
      announcements: eventData.announcements || [],
      agenda: eventData.agenda || []
    };
    this.state.events.unshift(newEvent);
    this.save();
    return newEvent;
  },

  deleteEvent(eventId) {
    this.state.events = this.state.events.filter((e) => e.id !== eventId);
    this.state.registrations = this.state.registrations.filter((r) => r.eventId !== eventId);
    this.save();
  },

  toggleEventStatus(eventId) {
    const ev = this.getEventById(eventId);
    if (!ev) return null;
    ev.status = ev.status === 'Published' ? 'Draft' : 'Published';
    this.save();
    return ev;
  },

  addAnnouncement(eventId, message) {
    const ev = this.getEventById(eventId);
    if (!ev || !message.trim()) return null;
    const ann = {
      id: `ann-${Date.now()}`,
      message: message.trim(),
      createdAt: new Date().toISOString()
    };
    ev.announcements = ev.announcements || [];
    ev.announcements.unshift(ann);
    this.save();
    return ann;
  },

  registerParticipant({ eventId, name, email, phone, organization, track, notes }) {
    const ev = this.getEventById(eventId);
    if (!ev) return { ok: false, error: 'Event not found.' };
    if (ev.status !== 'Published') {
      return { ok: false, error: 'Registrations are currently closed for this event.' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = this.state.registrations.find(
      (r) =>
        r.eventId === eventId &&
        r.email.toLowerCase() === normalizedEmail &&
        r.status !== 'Cancelled'
    );
    if (existing) {
      return {
        ok: false,
        error: `This email is already registered (${existing.status} — Ticket ${existing.ticketCode}).`
      };
    }

    const confirmedCount = this.getConfirmedCount(eventId);
    const status = confirmedCount < ev.capacity ? 'Confirmed' : 'Waitlisted';

    const registration = {
      id: `reg-${Date.now()}`,
      ticketCode: generateTicketCode(eventId),
      eventId,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      organization: organization.trim(),
      track: track || 'General',
      notes: (notes || '').trim(),
      status,
      checkedIn: false,
      registeredAt: new Date().toISOString()
    };

    this.state.registrations.unshift(registration);
    this.state.currentUserEmail = email.trim();
    this.save();
    return { ok: true, registration };
  },

  cancelRegistration(regId) {
    const reg = this.state.registrations.find((r) => r.id === regId);
    if (!reg || reg.status === 'Cancelled') return { ok: false };

    const wasConfirmed = reg.status === 'Confirmed';
    reg.status = 'Cancelled';
    reg.checkedIn = false;

    let promoted = null;
    if (wasConfirmed) {
      // Auto-promote the earliest waitlisted participant for this event
      const waitlisted = this.state.registrations
        .filter((r) => r.eventId === reg.eventId && r.status === 'Waitlisted')
        .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
      if (waitlisted.length > 0) {
        waitlisted[0].status = 'Confirmed';
        promoted = waitlisted[0];
      }
    }

    this.save();
    return { ok: true, promoted };
  },

  toggleCheckIn(regId) {
    const reg = this.state.registrations.find((r) => r.id === regId);
    if (!reg) return null;
    if (reg.status !== 'Confirmed') return null;
    reg.checkedIn = !reg.checkedIn;
    this.save();
    return reg;
  },

  verifyAndCheckInByTicket(ticketCode) {
    const code = (ticketCode || '').trim().toUpperCase();
    const reg = this.state.registrations.find((r) => r.ticketCode.toUpperCase() === code);
    if (!reg) {
      return { ok: false, error: `No registration found for ticket "${code}".` };
    }
    if (reg.status === 'Cancelled') {
      return { ok: false, error: `Ticket ${code} was cancelled.` };
    }
    if (reg.status === 'Waitlisted') {
      return { ok: false, error: `Ticket ${code} (${reg.name}) is currently on the Waitlist.` };
    }
    const already = reg.checkedIn;
    reg.checkedIn = true;
    this.save();
    return { ok: true, registration: reg, alreadyCheckedIn: already };
  },

  setCurrentUserEmail(email) {
    if (email && email.trim()) {
      this.state.currentUserEmail = email.trim();
      this.save();
    }
  }
};
