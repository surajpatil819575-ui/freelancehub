# FreelanceHub Backend

Spring Boot 3 / Java 17 / Maven REST API for the FreelanceHub Angular app.

## Stack

- Spring Boot 3.3, Java 17
- Spring Web, Spring Data JPA, Spring Security (stateless JWT), Bean Validation
- H2 in-memory DB by default (zero config) — a `postgres` profile is included for real persistence
- springdoc-openapi (Swagger UI)
- Lombok

## Run it

```bash
mvn spring-boot:run
```

The API comes up on **http://localhost:8080**. Swagger UI: http://localhost:8080/swagger-ui.html. H2 console (dev only): http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:freelancehub`, user `sa`, no password).

On first boot, `DataSeeder` inserts demo accounts and a sample project (H2 is in-memory, so this reseeds every restart):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@freelancehub.dev` | `password123` |
| Company (Nimbus Logistics) | `nimbus@freelancehub.dev` | `password123` |
| Freelancer (Aiko Tanaka) | `aiko@freelancehub.dev` | `password123` |
| Freelancer (Diego Ramirez) | `diego@freelancehub.dev` | `password123` |

To disable seeding, set `app.seed.enabled=false` (or `SEED_ENABLED=false` if you wire it to an env var).

### Switch to Postgres

```bash
export DB_URL=jdbc:postgresql://localhost:5432/freelancehub
export DB_USER=postgres
export DB_PASSWORD=postgres
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

### Config you'll want to change before deploying anywhere real

- `app.jwt.secret` — set via `JWT_SECRET` env var, 256-bit+ random string.
- `app.cors.allowed-origins` — set via `CORS_ORIGINS` env var (comma-separated) once the Angular app isn't on `localhost:4200` anymore.

## ⚠️ Not yet compiled in this environment

This project was written by hand against Spring Boot 3 / Jakarta EE conventions and reviewed for consistency (package declarations, cross-module references, DTO field matches), but **I was not able to run `mvn compile` here** — this sandbox can only reach npm/PyPI/crates registries, not Maven Central. Run `mvn clean install` as your first step and send me any compiler errors — I'll fix them immediately.

## Project layout

```
com.freelancehub
 ├─ config/          SecurityConfig (JWT + CORS), DataSeeder
 ├─ security/         JwtService, JwtAuthFilter, CustomUserDetailsService, CurrentUser
 ├─ common/           ApiException, GlobalExceptionHandler
 ├─ user/             User, CompanyProfile, FreelancerProfile, Auth/Company/Freelancer controllers
 ├─ project/          Project + requirements/documents, ProjectController
 ├─ bid/               Bid, weighted scoring (BidService.scores), BidController
 ├─ milestone/        Milestone, MilestoneController
 ├─ payment/          Payment (escrow state machine), PaymentController
 ├─ review/           Review (auto-updates freelancer rating), ReviewController
 ├─ chat/              Conversation, Message, ChatController
 ├─ notification/     Notification, fired internally by other services
 └─ admin/            Dispute, AdminController (verification/suspend/disputes/analytics)
```

Every module follows the same shape: `Entity` → `Repository` → `dto/` (request/response records) → `Service` (business logic + entity↔DTO mapping) → `Controller` (thin, delegates to service). Controllers never return JPA entities directly — only DTOs — to avoid lazy-loading/Jackson serialization issues.

## Auth flow

1. `POST /api/auth/register` or `/api/auth/login` → returns `{ token, user }`.
2. Send `Authorization: Bearer <token>` on every subsequent request.
3. `GET /api/auth/me` returns the current user; `PUT /api/auth/me` updates the profile.

JWT claims include `userId` and `role`; Spring Security maps `role` to `ROLE_COMPANY` / `ROLE_FREELANCER` / `ROLE_ADMIN`. Admin-only endpoints (`/api/admin/**`) are protected with `@PreAuthorize("hasRole('ADMIN')")`.

## Full endpoint list

See `BACKEND_API.md` from the earlier planning doc for the original spec — this implementation matches it, with two small deltas:
- Payment lookups are `/api/payments/project/{id}`, `/api/payments/company/{id}`, `/api/payments/freelancer/{id}` (path params instead of nested resource routes).
- Disputes can be raised by any authenticated participant via `POST /api/projects/{id}/disputes`, in addition to the admin-only `/api/admin/disputes` list/resolve endpoints.

## Wiring up the Angular app

1. In `src/environments/environment.ts` (create it if it doesn't exist), point at the API:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
};
```

2. Add an `HttpInterceptor` that attaches the JWT and store the token from `AuthResponse` (e.g. in a signal + `localStorage`):

```ts
// auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('fh_token');
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

Register it in `app.config.ts`:

```ts
provideHttpClient(withInterceptors([authInterceptor]))
```

3. Replace the mock service bodies (`auth.service.ts`, `project.service.ts`, `bid.service.ts`, etc.) with `HttpClient` calls against `environment.apiUrl`, e.g.:

```ts
login(email: string, password: string) {
  return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, password })
    .pipe(tap(res => localStorage.setItem('fh_token', res.token)));
}
```

Since the mock services already expose the same method shapes as this API (that was the point of the original `BACKEND_API.md` spec), this should mostly be a find-and-replace of the in-memory logic with `HttpClient` calls, keeping the same method signatures your components already call.

4. Enable CORS for your dev server: it's already allowed by default (`http://localhost:4200`). Change `app.cors.allowed-origins` if you serve Angular from a different port.
