# FreelanceHub Frontend (Angular 19)

Modern, dual-theme Angular 19 standalone frontend for the **FreelanceHub** Spring Boot 3 Marketplace API.

## Design System & Theme
- **Dark Mode (Default)**: *Obsidian & Terminal Mint* (`#090A0F` canvas, `#121521` bento surfaces, `#6366F1` Electric Indigo, `#22D3EE` Cyber Cyan, `#10B981` Terminal Mint)
- **Light Mode**: *Clean Slate & Alpine* (`#F8FAFC` canvas, `#FFFFFF` cards, `#4F46E5` Indigo, `#059669` Emerald)
- **Typography**: `Plus Jakarta Sans` (display), `Inter` (body), `JetBrains Mono` (budgets, rates, scores, status telemetry)
- **Interactive Features**: `Ctrl+K` / `Cmd+K` Global Command Palette, theme switcher, Weighted Bid Scoring Matrix, real-time-style chat polling, and one-click demo persona sign-in.

## Run Locally

1. Start the Spring Boot backend on `http://localhost:8080`:
   ```bash
   mvn spring-boot:run
   ```
2. Start the Angular dev server (with `/api` proxy configured in `proxy.conf.json`):
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:4200`.

### Demo Accounts (`DataSeeder`, password: `password123`)
- **Company**: `nimbus@freelancehub.dev` (Priya Menon — Nimbus Logistics)
- **Freelancer**: `aiko@freelancehub.dev` (Aiko Tanaka)
- **Freelancer**: `diego@freelancehub.dev` (Diego Ramirez)
- **Admin**: `admin@freelancehub.dev`
