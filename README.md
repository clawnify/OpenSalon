<img src="readme-banner.png" alt="OpenSalon preview" width="100%" />

# OpenSalon: The Open-Source Salonist & Fresha Alternative

[![Deploy with Clawnify](https://app.clawnify.com/deploy-button.svg)](https://app.clawnify.com/deploy?repo=clawnify/OpenSalon)

Part of the [Clawnify v1 library](https://www.clawnify.com/v1/salon-booking?utm_source=github&utm_medium=readme&utm_campaign=OpenSalon): working internal apps you add to your workspace and adapt to your business.

An appointment booking and business management app for salons, spas, barbershops, tattoo studios, and any appointment-based business. Zero cloud dependencies — runs locally with SQLite.

The app is open source. Deploy it to Clawnify to use it from ChatGPT, Claude, or other MCP-compatible AI chats through the Clawnify connector.

Built with **Preact + Tailwind CSS v4 + shadcn/ui + Hono + SQLite**. Ships with a day calendar with staff columns, appointment scheduling, client database, service catalog, product inventory, and blocked time slots.

## What Is It?

OpenSalon is a production-ready appointment scheduling platform. Think of it as an open-source alternative to **Salonist**, **Fresha**, **Square Appointments**, **Vagaro**, or **Booksy** — a complete booking and staff management system you can self-host, customize, and embed in any SaaS product.

Unlike Salonist or Fresha, this runs entirely on your own infrastructure. No per-user fees, no booking commissions, no vendor lock-in. Manage your entire appointment-based operation from scheduling to inventory.

## Built for Every Appointment-Based Business

OpenSalon is **vertical-agnostic** — configure services, pricing, and staff for any industry:

| Industry | Example Services |
|----------|-----------------|
| **Barbershops** | Haircut, beard trim, shave, lineup, hair coloring, kids cut |
| **Hair Salons** | Cut & style, blowout, balayage, highlights, keratin treatment, extensions |
| **Spas & Massage** | Swedish massage, deep tissue, hot stone, facial, body wrap, aromatherapy |
| **Tattoo Studios** | Consultation, small tattoo, large piece, cover-up, touch-up, piercing |
| **Nail Salons** | Manicure, pedicure, gel nails, acrylic, nail art, dip powder |
| **Lash & Brow Studios** | Lash extensions, lash lift, brow lamination, microblading, tinting |
| **Med Spas & Aesthetics** | Botox, fillers, chemical peel, laser treatment, microneedling, IV therapy |
| **Personal Trainers & Gyms** | PT session, group class, assessment, nutrition consult, recovery session |
| **Yoga & Pilates Studios** | Group class, private session, workshop, teacher training, meditation |
| **Physiotherapy & Chiropractic** | Initial assessment, follow-up, manual therapy, dry needling, rehab session |
| **Tutoring & Coaching** | 1-on-1 session, group session, assessment, exam prep, mentoring |
| **Pet Grooming** | Bath & brush, full groom, nail trim, teeth cleaning, de-shedding, puppy intro |

## Features

- **Day calendar view** — visual schedule with staff columns, colored appointment blocks, day navigation, and click-to-book empty time slots
- **Appointment booking** — create bookings with client, staff, date/time, and multiple services; auto-calculates duration and total price
- **Rescheduling** — move an existing booking to a new date or time from its details, keeping its duration, services and history; staff conflicts require an explicit override
- **Blocked time slots** — mark breaks, lunch hours, or days off per staff member, with a warning before covering existing work
- **Portable day sheets** — download the selected day's appointments, client contacts, services, notes, and blocked time as CSV
- **Client management** — full database with contact info, notes, preferences, and appointment history with services and latest visit notes at a glance
- **Staff management** — team directory with color coding, titles/roles, activate/deactivate, booking counts, completed visits, and completed booked service value
- **Service catalog** — configurable services with duration, price, color, and category grouping
- **Product inventory** — add and edit retail products with cost/price, stock levels, low stock alerts, brand, and SKU from desktop or mobile
- **Multi-service bookings** — select multiple services per appointment with automatic duration and price calculation
- **Status workflow** — booked → confirmed → in progress → completed (or cancelled/no show)
- **Activity notes** — timestamped notes on every appointment for internal communication
- **Dashboard** — at-a-glance KPIs: today's appointments, upcoming count, completed booked service value, client count, low stock alerts
- **Search & filter** — find appointments by status, search clients by name/email/phone
- **URL routing** — bookmarkable pages (`/calendar`, `/appointments/123`, `/clients`, `/staff`, `/services`, `/products`)
- **Dual-mode UI** — human-optimized + AI-agent-optimized (`?agent`)

## Quickstart

```bash
git clone https://github.com/clawnify/OpenSalon.git
cd OpenSalon
pnpm install
pnpm run dev
```

Open `http://localhost:5173` in your browser. Data persists in `.wrangler/state/`.

### Agent Mode (for coding assistants)

Append `?agent` to the URL:

```
http://localhost:5173/?agent
```

This activates an agent-friendly UI with:
- Explicit delete/action buttons always visible (no hover-to-reveal)
- Large click targets for reliable browser automation
- All controls accessible without drag interactions

### Using with Claude Code

Claude Code can interact with the salon through the REST API:

```bash
# Create a client
curl -X POST http://localhost:8787/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Smith", "phone": "555-0100", "email": "jane@example.com"}'

# Book an appointment with multiple services
curl -X POST http://localhost:8787/api/appointments \
  -H "Content-Type: application/json" \
  -d '{"client_id": 1, "staff_id": 1, "scheduled_date": "2025-01-15", "start_time": "10:00", "service_ids": [1, 2]}'

# Block a time slot for lunch
curl -X POST http://localhost:8787/api/blocked-slots \
  -H "Content-Type: application/json" \
  -d '{"staff_id": 1, "blocked_date": "2025-01-15", "start_time": "12:00", "end_time": "13:00", "reason": "Lunch"}'
```

## Run it on your own server

```bash
pnpm install
pnpm start
```

This builds the app and serves it at `http://127.0.0.1:8080`. Your data stays on that machine, in the `data/` folder. Use another port with `pnpm start --port 9000`.

Before anyone else uses it:

- **Put a sign-in in front of it.** The app has none, so whoever can reach it can read and change everything. It only answers on the machine itself: open it to your team through a reverse proxy that asks people to log in.
- **Have the proxy remove incoming `X-Clawnify-*` headers.** On Clawnify they say who is making a request, and the app trusts them.
- **Back up `data/`.** Stop the app, copy the folder, then update. `pnpm start` creates new tables, but it does not add new columns to the tables you already have.

It runs as one process on one machine, on a runtime made for development. That suits one team, not a public website.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Preact, TypeScript, Vite |
| **Styling** | Tailwind CSS v4, shadcn/ui |
| **Backend** | Hono, Node.js |
| **Database** | SQLite |
| **Validation** | Zod, @hono/zod-openapi |
| **Icons** | Lucide |

### Prerequisites

- Node.js 20+
- pnpm (or npm/yarn)

## Architecture

```
src/
  server/
    schema.sql  — SQLite schema (clients, staff, services, appointments, products)
    db.ts       — SQLite wrapper (query, get, run, transaction)
    index.ts    — Hono REST API with OpenAPI schemas
    dev.ts      — Dev server with static file serving
  client/
    app.tsx           — Root component with URL routing
    context.tsx       — App context (state interface)
    lib/
      utils.ts        — cn() utility for Tailwind class merging
    hooks/
      use-app.ts      — State management, CRUD operations, API calls
      use-router.ts   — pushState URL routing
    components/
      ui/                    — shadcn/ui primitives (button, card, dialog, etc.)
      sidebar.tsx            — Navigation with appointment/client counts
      dashboard.tsx          — Stats cards + today's schedule
      calendar-view.tsx      — Day calendar with staff columns
      appointment-list.tsx   — Paginated appointment list with status filters
      appointment-detail.tsx — Appointment detail with services, notes
      create-appointment.tsx — New booking dialog with service picker
      client-list.tsx        — Paginated client list with search
      client-detail.tsx      — Client profile + appointment history
      create-client.tsx      — New client dialog
      staff-list.tsx         — Staff card grid with color avatars
      create-staff.tsx       — New staff dialog with color picker
      service-list.tsx       — Service catalog with category grouping
      create-service.tsx     — New service dialog
      product-list.tsx       — Product inventory with low stock alerts
      create-product.tsx     — New product dialog
      status-badge.tsx       — Appointment status badges
      pagination.tsx         — Pagination controls
      error-banner.tsx       — Toast-style error display
```

### Data Model

```sql
clients              (id, name, email, phone, notes)
staff                (id, name, email, phone, title, color, active)
services             (id, name, description, duration, price, color, category, active)
appointments         (id, identifier, client_id, staff_id, status, scheduled_date,
                      start_time, end_time, total_price, notes, is_recurring,
                      recurrence_interval)
appointment_services (id, appointment_id, service_id, price, duration)
appointment_notes    (id, appointment_id, content)
blocked_slots        (id, staff_id, blocked_date, start_time, end_time, reason)
products             (id, name, brand, category, sku, price, cost, stock,
                      low_stock_alert)
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/calendar` | Appointments + blocked slots for date range |
| GET | `/api/appointments` | List appointments (paginated, filterable) |
| POST | `/api/appointments` | Create appointment with service IDs |
| GET | `/api/appointments/:id` | Appointment detail with services and notes |
| PUT | `/api/appointments/:id` | Update appointment |
| DELETE | `/api/appointments/:id` | Delete appointment |
| POST | `/api/appointments/:id/notes` | Add appointment note |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/clients` | List clients (paginated, searchable) |
| GET | `/api/clients/all` | All clients for lookup dropdowns |
| POST | `/api/clients` | Create a client |
| GET | `/api/clients/:id` | Client detail with appointment history |
| PUT | `/api/clients/:id` | Update a client |
| DELETE | `/api/clients/:id` | Delete a client |
| GET | `/api/staff` | List staff with appointment counts |
| GET | `/api/staff/all` | Active staff for lookup dropdowns |
| POST | `/api/staff` | Create staff member |
| PUT | `/api/staff/:id` | Update staff member |
| DELETE | `/api/staff/:id` | Delete staff member |
| GET | `/api/services` | List services |
| POST | `/api/services` | Create a service |
| PUT | `/api/services/:id` | Update a service |
| DELETE | `/api/services/:id` | Delete a service |
| POST | `/api/blocked-slots` | Create blocked time slot |
| DELETE | `/api/blocked-slots/:id` | Delete blocked time slot |
| GET | `/api/products` | List products (paginated, searchable) |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## SEO Keywords

Open-source salon management software, free appointment booking software, open-source Salonist alternative, open-source Fresha alternative, free barbershop scheduling software, open-source Square Appointments alternative, open-source Vagaro alternative, free spa management software, open-source Booksy alternative, salon booking app, appointment scheduling software, staff scheduling software, beauty salon management, open-source booking system, free nail salon software, tattoo studio management, pet grooming software, self-hosted appointment booking, open-source salon POS, free yoga studio software, physiotherapy scheduling software, tutoring booking software, med spa management software.

## Community & Contributions

Contributions are welcome — open an issue or submit a PR.

<!-- clawnify:access:start -->
## Sign-in and access

On [Clawnify](https://clawnify.com), sign-in, access and roles are run by the platform, not written into this app: they are the code where one mistake exposes your data.

- **One sign-in for every app.** Your team signs in to Clawnify once. This app has no login page, password reset or user table of its own.
- **Private by default.** Only your workspace's members and agents can open it. Every other request is refused before it reaches the app's code. Owners can require two-factor sign-in.
- **People and roles.** Each request carries the verified person (`user(c)` from `@clawnify/app`), and `members(env)` (0.4.20 and later) lists the workspace with names, photos and roles. `hasRole(c, "admin")` keeps an action to admins on Team plans and above.
- **Public only where declared.** As shipped, every path is private. To open one to anyone, such as a form or a webhook, list it under `api.public_routes` in `clawnify.json`.

Running this app outside Clawnify? There is no sign-in in the code, so put your own in front of it. [How access works](https://docs.clawnify.com/concepts/apps/#who-can-open-your-app)
<!-- clawnify:access:end -->

## License

MIT. See [LICENSE](LICENSE).
