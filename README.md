# FreelanceHub — Reverse-Auction Developer Marketplace

FreelanceHub is a full-stack reverse-auction talent marketplace where **organizations** post technical project briefs, **developers** compete with structured proposals, and engagements are governed end-to-end with **weighted bid scoring, milestone approvals, escrow payments, messaging, and admin dispute resolution**.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 17, Spring Boot 3.3, Spring Web, Spring Data JPA, Spring Security (Stateless JWT), Bean Validation, Lombok, springdoc-openapi (Swagger UI) |
| **Database** | H2 in-memory database (zero-config dev default) + PostgreSQL profile (`-Dspring-boot.run.profiles=postgres`) |
| **Frontend** | Angular 19 (Standalone Components, Signals, Lazy-Loaded Routes), Reactive & Template Forms, `HttpClient` Interceptors, Role Guards |
| **UI / Design System** | Dual theme (*Obsidian & Terminal Mint* Dark + *Clean Slate & Alpine* Light), Bento-grid layout, `Ctrl+K` / `Cmd+K` Command Palette, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` |

---

## Key Features

- **Role-Based Workspaces (`COMPANY`, `FREELANCER`, `ADMIN`):**
  - **Organizations:** Post/edit project briefs with tech stack tags, mandatory/optional requirements, and spec document metadata; shortlist/accept bids; define milestones; fund, release, or refund escrow; review developers.
  - **Developers:** Filter open projects by budget, category, and status; submit/withdraw proposals; start and submit milestone deliverables; manage skills, hourly rate, availability (`AVAILABLE`, `BUSY`, `UNAVAILABLE`), and portfolio items.
  - **Admin Command Center:** Real-time GMV & escrow analytics, user KYC verification approvals, account suspension controls, and formal dispute mediation.
- **Weighted Bid Scoring Engine:** Automatically ranks active bids using normalized server-side weights (**Price 35%**, **Rating 30%**, **Delivery Speed 20%**, **Experience 15%**).
- **Milestone Escrow State Machine:** Tracks payments through `HELD_IN_ESCROW` → `RELEASED` or `REFUNDED`.
- **In-App Messaging & Notifications:** Direct conversation threads with unread counts and event-driven notifications (`BID_RECEIVED`, `BID_ACCEPTED`, `MILESTONE_UPDATE`, `PAYMENT_RELEASED`, `DISPUTE`, etc.).

---

## Repository Structure

```text
freelancehub/
├── backend/       # Spring Boot 3 REST API (com.freelancehub)
├── frontend/      # Angular 19 SPA
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- **Java 17+** & **Maven 3.8+**
- **Node.js 20+** & **npm**

### 1. Run the Backend (`http://localhost:8080`)
```bash
cd backend
mvn spring-boot:run
```
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **H2 Console:** `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:freelancehub`, user: `sa`, password: *(empty)*)

To run with **PostgreSQL** instead of H2:
```bash
export DB_URL=jdbc:postgresql://localhost:5432/freelancehub
export DB_USER=postgres
export DB_PASSWORD=postgres
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

### 2. Run the Frontend (`http://localhost:4200`)
```bash
cd frontend
npm install
npm start
```
The Angular dev server runs with `proxy.conf.json`, forwarding `/api` requests to `http://localhost:8080`.

---

## Demo Accounts (Pre-Seeded by `DataSeeder`)

On startup, the backend seeds demo accounts and an open sample project (**password for all accounts: `password123`**):

| Role | Name / Organization | Email |
|---|---|---|
| `ADMIN` | Platform Admin | `admin@freelancehub.dev` |
| `COMPANY` | Priya Menon (Nimbus Logistics) | `nimbus@freelancehub.dev` |
| `FREELANCER` | Aiko Tanaka | `aiko@freelancehub.dev` |
| `FREELANCER` | Diego Ramirez | `diego@freelancehub.dev` |

---

## REST API Overview

| Module | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me` |
| **Companies & Talent** | `GET/PUT /api/companies/{id}`, `GET /api/companies/{id}/projects`, `GET /api/freelancers`, `GET/PUT /api/freelancers/{id}`, `POST/DELETE /api/freelancers/{id}/portfolio` |
| **Projects** | `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/{id}`, `PATCH /api/projects/{id}/status` |
| **Bids & Scoring** | `GET/POST /api/projects/{projectId}/bids`, `GET /api/projects/{projectId}/bids/scores`, `GET /api/projects/{projectId}/bids/has-bid`, `GET /api/freelancers/{freelancerId}/bids`, `PATCH /api/bids/{id}/{withdraw\|shortlist\|accept}` |
| **Milestones** | `GET/POST /api/projects/{projectId}/milestones`, `PATCH /api/milestones/{id}/status`, `POST /api/milestones/{id}/submit` |
| **Escrow Payments** | `POST /api/payments`, `PATCH /api/payments/{id}/{release\|refund}`, `GET /api/payments/{project\|company\|freelancer}/{id}` |
| **Reviews** | `GET /api/users/{userId}/reviews`, `GET/POST /api/projects/{projectId}/reviews` |
| **Chat & Notifications** | `GET/POST /api/conversations`, `GET/POST /api/conversations/{id}/messages`, `PATCH /api/conversations/{id}/read`, `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all` |
| **Disputes & Admin** | `POST /api/projects/{projectId}/disputes`, `GET /api/admin/{companies\|freelancers\|verifications/pending\|disputes\|analytics}`, `PATCH /api/admin/users/{id}/{verification\|suspend}`, `PATCH /api/admin/disputes/{id}/resolve` |

---

## Environment Configuration (Production)
Before deploying, override these properties via environment variables:
- `JWT_SECRET` — 256-bit+ secret for signing JWTs
- `CORS_ORIGINS` — comma-separated allowed frontend origins (defaults to `http://localhost:4200`)
- `SEED_ENABLED` / `app.seed.enabled` — set to `false` to disable demo seeding
