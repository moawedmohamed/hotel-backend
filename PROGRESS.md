# Hotel Backend - Project Progress

## Overview

This document outlines the progress made on the hotel backend project using NestJS.

## Completed Features

### 1. Authentication System

- JWT-based authentication implementation
- AuthGuard for protecting routes
- Role-based authorization with custom guards

### 2. Mail Integration

- Email service using `@nestjs-modules/mailer` and `nodemailer`
- Configured for sending transactional emails

### 3. User Management

- User entity, service, and controller
- Custom decorators:
  - `@UserId()` - Extract user ID from request
  - `@UserRole()` - Extract user role from request
  - `@User()` - Get full user object
- Guards:
  - `AuthGuard` - JWT authentication
  - `AuthRoleGuard` - Role-based access control

### 4. Docker Configuration

- Optimized multi-stage Dockerfile
- Production-ready containerization

### 5. Code Quality

- Prettier configuration (double quotes)
- TypeScript strict mode
- ESLint integration

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: class-validator

## Project Structure

```
src/
├── modules/
│   └── users/
│       ├── decorators/    # Custom route decorators
│       ├── guard/        # Auth and role guards
│       ├── users.entity.ts
│       ├── users.service.ts
│       └── users.controller.ts
├── mail/                # Email service
└── utils/              # Types and utilities
```
