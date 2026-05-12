# Hotel Backend

A NestJS-based REST API for hotel management with authentication, email verification, and user management.

## Features

- **JWT Authentication** - Secure token-based authentication with access and refresh tokens
- **Role-based Access Control** - Admin and user roles with customizable permissions
- **Email Verification** - Token-based email verification with 1-hour expiry
- **Password Management** - Forgot/reset password with secure token validation
- **Rate Limiting** - Built-in protection against brute-force attacks
- **Docker Support** - Full containerization with PostgreSQL, Redis, and pgAdmin

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: class-validator

## Getting Started

### Prerequisites

- Node.js (v18+)
- Docker & Docker Compose (optional)

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_NAME=real_hotel_db
NODE_ENV=development

JWT_SECRET=your_jwt_secret
JWT_EXPIRES=1h

JWT_REFRESH_SECRET=your_refresh_secret

SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USERNAME=your_smtp_username
SMTP_PASSWORD=your_smtp_password

EMAIL_USER=your_email
EMAIL_PASS=your_email_password

# Payment redirect/callback URLs
BACKEND_BASE_URL=http://localhost:5000
FRONTEND_BASE_URL=http://localhost:5173
```

### Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod

# Docker
docker-compose up --build
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout user |

### Email Verification

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/verify-email` | Verify email with token |
| POST | `/auth/resend-verification` | Resend verification email |

### Password

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password with token |
| POST | `/auth/change-password` | Change password (authenticated) |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/me` | Get current user |
| PATCH | `/users/me` | Update current user |

## Project Structure

```
src/
├── modules/
│   └── users/
│       ├── decorators/      # Custom decorators
│       ├── dtos/           # Data transfer objects
│       ├── guard/          # Auth guards
│       ├── users.controller.ts
│       ├── users.entity.ts
│       ├── users.module.ts
│       └── users.service.ts
├── mail/                   # Email service
├── middleware/            # Custom middleware
├── redis/                 # Redis module
└── utils/                 # Types and utilities
```

## Scripts

```bash
npm run build           # Build for production
npm run start:dev       # Development server
npm run start:prod     # Production server
npm run lint            # Lint code
npm run test           # Run tests
```

## Docker Services

- **NestJS App**: http://localhost:5000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **pgAdmin**: http://localhost:8081

## License

UNLICENSED