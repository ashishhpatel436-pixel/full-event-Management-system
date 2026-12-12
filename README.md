# EventSphere — Unified Full Event Management System

A complete, zero-dependency, responsive **Event Management System** built for both **Participants** and **Organisers / Admins** with a bold Deep Orange theme, Light/Dark mode toggle, instant QR Digital Passes, smart waitlist auto-promotion, live organiser announcements, and venue check-in analytics.

## Key Features

### Participant Portal
- **Explore Events**: Search by title, venue, organiser, or tags; filter by category (`Tech`, `Workshop`, `Cultural`, `Seminar`, `Sports`) and mode (`In-Person`, `Hybrid`, `Online`).
- **Event Details & Agenda**: Full event breakdown, live seat availability, interactive schedule timeline, and real-time organiser updates.
- **Instant Registration & Smart Waitlist**: Register in seconds; if an event is at capacity, participants are queued on the Waitlist and **automatically promoted** when a confirmed attendee cancels.
- **My Passes & Updates**: View digital **QR Event Passes** with unique ticket codes, cancel registrations, and track live announcements from event organisers.

### Organiser / Admin Command Center
- **Create & Manage Events**: Full CRUD with a dynamic **Agenda / Schedule Builder**, Draft/Published toggle, and capacity tracking.
- **Live Analytics**: KPI cards (Total Events, Confirmed Registrations, Venue Check-In Rate, Waitlist Queue) and real-time capacity fill-rate bars.
- **Participant & Check-In Management**: Filter attendees by event/status, search by name/email/ticket code, toggle check-in status, and **Export Attendees to CSV**.
- **QR Ticket Verifier**: Instant gate-check modal to verify ticket codes (e.g. `EVT-101-3910`) and mark attendees as checked in.
- **Broadcast Announcements**: Push real-time updates to all registered participants of an event.

## Quick Local Preview & Deployment
1. Open `index.html` directly in any browser, or serve with any static server.
2. Push this folder to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: EventSphere Full Event Management System"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
3. Import the GitHub repository in **Vercel** (`Framework Preset: Other`, root directory `./`) and click **Deploy**.
