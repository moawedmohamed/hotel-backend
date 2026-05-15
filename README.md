# Hotel Booking API

Production-grade REST API for hotel booking management built with **NestJS**. Handles reservations, payments, room inventory, guest profiles, reviews, and hotel administration. Designed for multi-property hotel chains with role-based access control, Redis-backed caching, async email workflows via BullMQ, and Stripe payment integration.

---

## Features

- **Authentication & Authorization** — JWT-based auth with access/refresh tokens, email verification, password reset flow, and role-based access control (admin, normal user)
- **Room Management** — CRUD operations, type categorization (single, double, suite), amenity tagging, availability filtering, and image support
- **Reservation System** — Create, cancel, and query reservations with conflict detection, date-range availability checks, and automatic price calculation
- **Payment Processing** — Stripe Checkout Sessions integration, webhook event handling, payment status tracking, and refund support
- **Reviews** — Rate and review hotels with one review per reservation constraint
- **Guest Profiles** — Guest registration linked to user accounts, passport and contact info tracking
- **Hotel Management** — Multi-property support with geo-coordinates, star ratings, and image galleries
- **Admin Dashboard** — Aggregate stats, reservation/payment oversight, room availability toggling, and revenue reports (weekly, monthly, yearly)
- **Experiences** — Bookable hotel activities with capacity management and booking lifecycle
- **Redis Caching** — Room listing queries cached with composite key invalidation on mutations
- **Async Email Queue** — BullMQ-backed email delivery for reservation confirmations and check-in reminders
- **Rate Limiting** — Global throttle guard (10 requests per 60 seconds)
- **Swagger Documentation** — Interactive API docs at `/api/docs`
- **Dockerized** — Full stack orchestration with PostgreSQL, Redis, and pgAdmin

---

## Tech Stack

| Category            | Technology                                                                    |
| ------------------- | ----------------------------------------------------------------------------- |
| **Framework**       | [NestJS](https://nestjs.com/) 11.x, TypeScript 5.9                            |
| **Database**        | PostgreSQL 16                                                                 |
| **ORM**             | TypeORM 0.3.x with migrations and seeds                                       |
| **Authentication**  | JWT (`@nestjs/jwt`) with refresh tokens stored in Redis                       |
| **Validation**      | `class-validator` + `class-transformer` with whitelist/transform pipes        |
| **Caching**         | Redis (`ioredis`) — room queries                                              |
| **Queue**           | BullMQ (`@nestjs/bullmq`) — email job processing                              |
| **Payments**        | Stripe SDK (Checkout Sessions, Webhooks)                                      |
| **Email**           | Nodemailer + `@nestjs-modules/mailer` with Handlebars templates               |
| **API Docs**        | Swagger / OpenAPI (`@nestjs/swagger`)                                         |
| **Rate Limiting**   | `@nestjs/throttler` — global guard                                            |
| **Containerization**| Docker + Docker Compose (multi-stage build)                                   |

---

## Architecture

The project follows NestJS's modular architecture with clear separation of concerns:

```
src/
├── main.ts                    # Bootstrap, global pipes, CORS, Swagger
├── app.module.ts              # Root module — imports all feature modules
├── common/
│   ├── database/
│   │   └── app-base.entity.ts # Abstract base entity (id, createdAt, updatedAt)
│   └── dtos/                  # Shared response DTOs
├── database/
│   ├── data-source.ts         # TypeORM DataSource for CLI commands
│   ├── migrations/            # Auto-generated migrations
│   └── seeds/                 # Room seed data and seeder
├── mail/
│   ├── mail.module.ts
│   ├── mail.service.ts        # Email sending + BullMQ queue enqueue
│   ├── mail.processor.ts      # BullMQ worker for email jobs
│   └── templates/             # Handlebars email templates
├── middleware/
│   └── logger.middleware.ts   # Request/response logging
├── redis/
│   └── redis.module.ts        # ioredis client provider
├── utils/
│   ├── enums.ts               # Shared enums (UserEnum, RoomType, etc.)
│   ├── constants.ts           # App-wide constants
│   └── types.ts               # TypeScript interfaces and types
└── modules/
    ├── users/                 # Auth, registration, profile management
    ├── guest/                 # Guest profiles linked to users
    ├── hotel/                 # Hotel/property CRUD
    ├── rooms/                 # Room CRUD, filtering, caching
    ├── reservations/          # Reservation lifecycle, availability
    ├── payments/
    │   ├── payment/           # Checkout sessions, payment status
    │   ├── stripe/            # Stripe SDK client provider
    │   └── webhook/           # Stripe webhook handler
    ├── admin/                 # Dashboard, reports, admin CRUD
    ├── experiences/           # Hotel activity/experience bookings
    └── reviews/               # Ratings and reviews
```

### Module Dependency Flow

```
Users ──┐
         ├── Guest
         ├── Hotel ── Rooms ── Reservations ── Payments (Stripe)
         ├── Experiences
         ├── Reviews
         └── Admin
```

All modules share access to the globally registered `RedisModule`, `MailModule`, `JwtModule`, and `ConfigModule`.

### Key Architectural Decisions

- **Global Auth Role Guard**: Applied application-wide. Routes without `@Roles()` decorator are public; routes with `@Roles()` require JWT + matching role.
- **Stripe Webhooks**: Raw body middleware is applied exclusively to `/api/webhook` for proper signature verification, while the rest of the app uses JSON parsing.
- **Caching Strategy**: Room listing queries are cached in Redis with a composite key of all filter parameters (price range, type, dates, amenities). Cache is invalidated on any room create/update/delete.
- **Email Queue**: Reservation emails are dispatched asynchronously via BullMQ. Check-in reminder emails are scheduled with a delay of 1 day before check-in.

---

## Installation

### Prerequisites

- Node.js >= 20
- npm / pnpm
- Docker & Docker Compose (optional, for containerized setup)
- PostgreSQL 16 (if running locally without Docker)
- Redis 7 (if running locally without Docker)

### Clone & Install

```bash
git clone <repository-url>
cd hotel-backend
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=real_hotel_db

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES=1h
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key

# SMTP (Mailtrap recommended for development)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USERNAME=your_smtp_username
SMTP_PASSWORD=your_smtp_password

# Email
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_app_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# URLs
BACKEND_BASE_URL=http://localhost:5000
FRONTEND_BASE_URL=http://localhost:5173

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Database Setup

> **Note:** The app runs with `synchronize: true` in development, which auto-creates tables. Migrations are available for production use.

```bash
# Run pending migrations
npm run migration:run

# Generate a new migration after entity changes
npm run migration:generate

# Seed rooms data
npm run seed
```

### Start Development Server

```bash
npm run start:dev
```

The API will be available at `http://localhost:5000`.

---

## Docker Setup

### Development

```bash
docker-compose up --build
```

This starts four services:

| Service      | Container Name   | Port            |
| ------------ | ---------------- | --------------- |
| NestJS App   | `nestjs-app`     | `5000`          |
| PostgreSQL   | `nestjs-postgres`| `5432`          |
| Redis        | `nestjs-redis`   | `6379`          |
| pgAdmin      | `nestjs-pgadmin` | `8081`          |

The app runs with `npm run start:dev` and auto-reloads on file changes via a mounted volume.

### Production

```bash
docker-compose -f docker-compose.prod.yaml up --build
```

Production configuration:
- Service ports are not exposed externally for PostgreSQL (internal network only)
- NestJS binds to port `80` (mapped to internal `5000`)
- Multi-stage Docker build produces a minimal production image
- Volumes are not mounted (code is baked into the image)
- Node environment is set to `production`

---

## API Documentation

Interactive Swagger documentation is available when the server is running:

```
http://localhost:5000/api/docs
```

The Swagger setup includes:
- Bearer token authentication (click **Authorize** and paste your JWT)
- Persisted authorization across page reloads
- Request/response schemas for all endpoints

---

## API Endpoints

### Authentication & Users

Base path: `/api/users`

| Method   | Endpoint                          | Auth     | Description                      |
| -------- | --------------------------------- | -------- | -------------------------------- |
| `POST`   | `/api/users/register`             | Public   | Register a new user              |
| `POST`   | `/api/users/login`                | Public   | Login (returns JWT + refresh)    |
| `POST`   | `/api/users/refresh-token`        | Public   | Refresh access token             |
| `POST`   | `/api/users/logout`               | User     | Logout (clear refresh token)     |
| `GET`    | `/api/users/profile`              | User     | Get own profile                  |
| `POST`   | `/api/users/change-password`      | User     | Change password                  |
| `POST`   | `/api/users/change-email`         | User     | Request email change             |
| `GET`    | `/api/users/confirm-email-change` | Public   | Confirm email change via token   |
| `GET`    | `/api/users/verify-email`         | Public   | Verify email via token           |
| `POST`   | `/api/users/resend-verification`  | Public   | Resend verification email        |
| `POST`   | `/api/users/forget-password`      | Public   | Request password reset           |
| `POST`   | `/api/users/reset-password`       | Public   | Reset password via token         |
| `GET`    | `/api/users/admin`                | Admin    | List all users                   |
| `DELETE` | `/api/users/admin/:id`            | Admin    | Delete user                      |

### Guests

Base path: `/api/guests`

| Method   | Endpoint            | Auth     | Description           |
| -------- | ------------------- | -------- | --------------------- |
| `POST`   | `/api/guests`       | Optional | Create guest profile  |
| `GET`    | `/api/guests`       | Admin    | List all guests       |
| `GET`    | `/api/guests/:id`   | Admin    | Get guest by ID       |

### Hotels

Base path: `/api/hotels`

| Method   | Endpoint          | Auth     | Description           |
| -------- | ----------------- | -------- | --------------------- |
| `POST`   | `/api/hotels`     | Admin    | Create hotel          |
| `GET`    | `/api/hotels`     | User     | List all hotels       |
| `GET`    | `/api/hotels/:id` | User     | Get hotel by ID       |
| `PATCH`  | `/api/hotels/:id` | Admin    | Update hotel          |
| `DELETE` | `/api/hotels/:id` | Admin    | Delete hotel          |

### Rooms

Base path: `/api/rooms`

| Method   | Endpoint               | Auth     | Description                          |
| -------- | ---------------------- | -------- | ------------------------------------ |
| `POST`   | `/api/rooms`           | Admin    | Create room                          |
| `GET`    | `/api/rooms`           | Public   | List rooms (filtered, grouped, paginated) |
| `GET`    | `/api/rooms/:id`       | Public   | Get room by ID                       |
| `PATCH`  | `/api/rooms/:id`       | Admin    | Update room                          |
| `DELETE` | `/api/rooms/:id`       | Admin    | Delete room (requires `hotelId` query) |

**Room Filters** (query parameters): `page`, `limit`, `minPrice`, `maxPrice`, `categories` (comma-separated types), `checkIn`, `checkOut`, `amenities` (comma-separated)

### Reservations

Base path: `/api/reservations`

| Method   | Endpoint                              | Auth     | Description                    |
| -------- | ------------------------------------- | -------- | ------------------------------ |
| `POST`   | `/api/reservations`                   | Public   | Create reservation             |
| `GET`    | `/api/reservations/my-reservations`   | Public   | Get reservations by guestId    |
| `GET`    | `/api/reservations/check-availability`| Public   | Check room availability        |
| `GET`    | `/api/reservations/:id`              | Public   | Get reservation by ID          |
| `POST`   | `/api/reservations/:id/cancel`       | User     | Cancel reservation             |
| `GET`    | `/api/reservations`                   | Admin    | List all reservations          |

### Payments

Base path: `/api/payments`

| Method   | Endpoint                          | Auth     | Description                       |
| -------- | --------------------------------- | -------- | --------------------------------- |
| `POST`   | `/api/payments/checkout-session`  | Public   | Create Stripe Checkout Session    |
| `GET`    | `/api/payments/status`            | Public   | Get payment status by sessionId   |
| `GET`    | `/api/payments/success`           | Public   | Redirect to frontend success page |
| `GET`    | `/api/payments/cancel`            | Public   | Redirect to frontend cancel page  |

### Webhook

| Method   | Endpoint          | Description                          |
| -------- | ----------------- | ------------------------------------ |
| `POST`   | `/api/webhook`    | Stripe webhook (signature verified)  |

### Experiences

Base path: `/api/experiences`

| Method   | Endpoint                         | Auth     | Description                    |
| -------- | -------------------------------- | -------- | ------------------------------ |
| `GET`    | `/api/experiences`               | Public   | List active experiences        |
| `GET`    | `/api/experiences/:id`           | Public   | Get experience by ID           |
| `POST`   | `/api/experiences`               | Admin    | Create experience              |
| `POST`   | `/api/experiences/book`          | User     | Book an experience             |
| `GET`    | `/api/experiences/my-bookings`   | User     | Get own bookings               |
| `POST`   | `/api/experiences/:id/cancel`    | User     | Cancel booking                 |
| `GET`    | `/api/experiences/all`           | Admin    | List all experiences           |

### Reviews

Base path: `/api/reviews`

| Method   | Endpoint            | Auth     | Description           |
| -------- | ------------------- | -------- | --------------------- |
| `POST`   | `/api/reviews`      | Public   | Create review         |
| `GET`    | `/api/reviews`      | Public   | List all reviews      |
| `GET`    | `/api/reviews/:id`  | Public   | Get review by ID      |
| `PATCH`  | `/api/reviews/:id`  | User     | Update review         |
| `DELETE` | `/api/reviews/:id`  | User     | Delete review         |

### Admin

Base path: `/api/admin` (all endpoints require `admin` role)

| Method   | Endpoint                                   | Description                    |
| -------- | ------------------------------------------ | ------------------------------ |
| `GET`    | `/api/admin/dashboard`                     | Dashboard aggregate stats      |
| `PATCH`  | `/api/admin/rooms/:id`                     | Update any room                |
| `DELETE` | `/api/admin/rooms/:id`                     | Delete any room                |
| `PATCH`  | `/api/admin/rooms/:id/toggle-availability` | Toggle room availability       |
| `GET`    | `/api/admin/reservations`                  | List all reservations (paginated) |
| `PATCH`  | `/api/admin/reservations/:id/status`       | Update reservation status      |
| `DELETE` | `/api/admin/reservations/:id`              | Delete reservation             |
| `DELETE` | `/api/admin/guests/:id`                    | Delete guest (cascade reservations) |
| `GET`    | `/api/admin/payments`                      | List all payments (paginated)  |
| `DELETE` | `/api/admin/payments/:id`                  | Delete payment                 |
| `GET`    | `/api/admin/reports`                       | Revenue & booking reports      |

---

## Authentication Flow

1. **Registration**: User registers at `/api/users/register`. Password is hashed with bcrypt. An email verification token is generated and sent via email.
2. **Email Verification**: User clicks the verification link. The `verify-email` endpoint validates the token and activates the account.
3. **Login**: User logs in at `/api/users/login`. On success, the API returns an `accessToken` (1h expiry, signed with `JWT_SECRET`) and a `refreshToken` (7d expiry, signed with `JWT_REFRESH_SECRET`). The refresh token is stored in Redis.
4. **Authenticated Requests**: Include the access token as a Bearer token in the `Authorization` header.
5. **Token Refresh**: When the access token expires, call `/api/users/refresh-token` with the refresh token to obtain a new access token.
6. **Logout**: The refresh token is deleted from Redis, invalidating the session.

### Role-Based Access Control

Two roles exist: `admin` and `normal_user`. The global `AuthRoleGard` checks route-level `@Roles()` metadata. Routes without `@Roles()` are accessible to any user (or publicly). Routes with `@Roles(UserEnum.ADMIN)` require a valid JWT with the admin role.

---

## Database

- **Engine**: PostgreSQL 16
- **ORM**: TypeORM with `autoLoadEntities: true` and `synchronize: true` (development mode)
- **Migrations**: Auto-generated via `typeorm-ts-node-commonjs`
- **Seeds**: TypeORM extension seeder for room data

### Entity Relationships

```
User (1) ──── (0..1) Guest (1) ──── (0..*) Reservation (1) ──── (0..1) Payment
                                                      (1) ──── (0..1) Review
                                                       
Hotel (1) ──── (0..*) Room (1) ──── (0..*) Reservation
   │
   └── (0..*) Experience

Experience (1) ──── (0..*) ExperienceBooking (1) ──── (0..1) User
```

---

## Caching

Room listing queries are cached in Redis with a composite key built from all filter parameters (`page`, `limit`, `minPrice`, `maxPrice`, `categories`, `checkIn`, `checkOut`, `amenities`). Cache TTL is 300 seconds. Cache is invalidated on any room mutation (create, update, delete).

Refresh tokens are also stored in Redis with a 7-day TTL matching the token expiry.

---

## Available Scripts

| Script                 | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `npm run build`        | Compile TypeScript to `dist/`                  |
| `npm run start`        | Start the server                               |
| `npm run start:dev`    | Start in watch mode (hot reload)               |
| `npm run start:debug`  | Start in debug + watch mode                    |
| `npm run start:prod`   | Start the compiled production build            |
| `npm run lint`         | Lint source files with ESLint                  |
| `npm run format`       | Format source files with Prettier              |
| `npm run test`         | Run unit tests                                 |
| `npm run test:watch`   | Run tests in watch mode                        |
| `npm run test:cov`     | Run tests with coverage report                 |
| `npm run test:e2e`     | Run end-to-end tests                           |
| `npm run seed`         | Seed the database with room data               |
| `npm run migration:generate` | Generate a new TypeORM migration         |
| `npm run migration:run`      | Run pending migrations                  |
| `npm run migration:show`     | List all migrations                    |
| `npm run migration:revert`   | Revert the last migration              |

---

## Deployment

### Production Build

```bash
npm run build
npm run start:prod
```

### Production Docker

```bash
docker-compose -f docker-compose.prod.yaml up --build -d
```

Key production considerations:
- Set `NODE_ENV=production`
- Remove `synchronize: true` and use `migration:run` explicitly
- Use a managed PostgreSQL instance or mount persistent volumes
- Configure a reverse proxy (Nginx, Caddy) for SSL termination
- Set up Stripe webhook endpoints in the Stripe dashboard pointing to `https://your-domain.com/api/webhook`
- Use environment-specific secrets management

---

## Security

- **JWT Authentication**: Access tokens signed with a secret key; refresh tokens use a separate secret
- **Password Hashing**: bcrypt with salt round 10
- **Validation**: Global `ValidationPipe` with `whitelist` (strips unknown properties), `forbidNonWhitelisted` (rejects unknown properties), and `transform` (type coercion)
- **Rate Limiting**: 10 requests per 60 seconds per IP via `@nestjs/throttler`
- **Role Guards**: Global `AuthRoleGard` enforces role-based access on protected routes
- **Class Serialization**: `@Exclude()` on sensitive fields (e.g., password) prevents accidental exposure
- **CORS**: Enabled with credentials support (configurable origin in production)
- **Stripe Webhooks**: Signature verification with `STRIPE_WEBHOOK_SECRET` ensures event authenticity

---

## Future Improvements

- **Multi-tenancy**: Support for hotel chain isolation with tenant-scoped data
- **GraphQL API**: Alternative query interface using NestJS GraphQL
- **Prometheus Metrics**: Expose request rate, latency, and error metrics for monitoring
- **CI/CD Pipeline**: GitHub Actions for automated testing, linting, and deployment
- **File Uploads**: Room image management via Cloudinary or S3 with signed URLs
- **Search**: Full-text search for rooms and hotels using PostgreSQL tsvector
- **Booking Engine**: Dynamic pricing based on occupancy, seasonality, and length of stay
- **Audit Logging**: Track admin actions and data mutations for compliance
- **Email Preferences**: User-configurable notification settings
- **API Versioning**: URL-based versioning (`/api/v1/`, `/api/v2/`) for backward compatibility

---

## License

UNLICENSED — Private project.
