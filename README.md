# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that helps users record,
manage, and analyze their daily blood glucose measurements.

Built as a technical assignment for the Junior Full Stack
Developer (JavaScript & AI) position at Kenpath.

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes and backend APIs
- User-specific data access

### Glucose Reading Management
- Add, view, edit, and delete glucose readings
- Four predefined meal slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner
- Maximum four readings per day
- One reading per date and meal slot
- Integer glucose values between 40 and 600 mg/dL
- Future date validation
- Server-side pagination
- User-friendly validation and error messages

### Dashboard
- Daily glucose overview
- Minimum, maximum, average, and total readings
- Interactive glucose visualization
- Meal-slot completion tracking
- Date-based filtering

### Reports
- Daily report
- Month-to-Date report
- Previous Month report
- Minimum, maximum, average, and reading count
- Interactive charts using Recharts
- Individual reading details
- Client-side report table pagination
- Friendly loading, error, and empty states

### Additional Features
- Responsive desktop and mobile layouts
- Reusable UI components
- PostgreSQL database using Docker
- Database migrations and demo seed data
- Backend integration tests
- Frontend component and interaction tests

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Forms | React Hook Form, Zod |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Testing | Vitest, Supertest, React Testing Library |
| Infrastructure | Docker Compose |

## Architecture

The application follows a layered architecture with separate
frontend, backend, and database responsibilities.

```mermaid
flowchart TD
    A[React Frontend] -->|REST API / JSON| B[Express API]
    B --> C[Authentication and Validation]
    C --> D[Controllers]
    D --> E[Services]
    E --> F[Prisma ORM]
    F --> G[(PostgreSQL)]
```

## Project Structure

```text
sweety-glucose-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── tests/
│   │   ├── types/
│   │   ├── utils/
│   │   └── validators/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   ├── .env.example
│   ├── .env.test.example
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20.20.2 (tested version)
- npm
- Git
- Docker and Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/Vanika-08/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

If using NVM:

```bash
nvm install 20
nvm use 20
```

### 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d
docker compose ps
```

Wait until the PostgreSQL container is healthy.

The database is exposed locally on port 5433.

| Configuration | Value |
| --- | --- |
| Database | sweety_db |
| Username | sweety_user |
| Password | sweety_local_password |
| Host | localhost |
| Port | 5433 |

These credentials are intended for local development only.

### 3. Configure the Backend

```bash
cd server
npm ci
cp .env.example .env
```

Update the `.env` file:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://sweety_user:sweety_local_password@localhost:5433/sweety_db?schema=public"
JWT_SECRET=replace_with_a_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Generate a random JWT secret using:

```bash
openssl rand -hex 32
```

Replace the JWT_SECRET placeholder with the generated value.

Generate the Prisma client, apply migrations, and seed the database:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

Health check:

```bash
curl http://localhost:5000/api/health
```

### 4. Configure the Frontend

Open another terminal from the project root:

```bash
cd client
npm ci
cp .env.example .env
```

Configure the frontend environment:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Demo Account

After running the database seed command, use the following
credentials to explore the application.

| Field | Value |
| --- | --- |
| Email | demo@example.com |
| Password | Demo@12345 |

The seed script generates sample glucose readings for the
current month through today and the entire previous month.

The seed script can be executed multiple times without
creating duplicate readings. It resets the demo account
password to the documented demo password.

These credentials are for demonstration purposes only.

## API Documentation

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Authentication |
| --- | --- | --- |
| POST | /auth/signup | No |
| POST | /auth/login | No |
| GET | /auth/me | Yes |

### Glucose Readings

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /readings | Create a reading |
| GET | /readings?page=1&limit=10 | List readings |
| GET | /readings/:id | Get a reading |
| PATCH | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |

### Reports

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /reports/mtd?date=YYYY-MM-DD | Month-to-Date report |
| GET | /reports/monthly?date=YYYY-MM-DD | Previous Month report |

All reading and report endpoints require authentication.

Include the JWT in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example: Create a Reading

```json
{
  "date": "2026-10-15",
  "slot": "MORNING_FASTING",
  "value": 105
}
```

Supported meal-slot values:

- MORNING_FASTING
- AFTER_BREAKFAST
- AFTER_LUNCH
- AFTER_DINNER

### HTTP Status Codes

| Code | Description |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 409 | Duplicate email or reading |
| 500 | Internal server error |

## Database Design

The database contains two primary entities.

```mermaid
erDiagram
    USER ||--o{ READING : records

    USER {
        string id PK
        string name
        string email UK
        string password
        datetime createdAt
        datetime updatedAt
    }

    READING {
        string id PK
        string userId FK
        date date
        enum slot
        int value
        datetime createdAt
        datetime updatedAt
    }
```

Database constraints include:

- Unique user email.
- Unique combination of user ID, date, and meal slot.
- Foreign key relationship between users and readings.
- Glucose value check constraint between 40 and 600.
- Cascading deletion of readings when a user is deleted.

The four predefined meal slots and composite unique
constraint enforce a maximum of four readings per user
per day.

## Report Calculations

| Report | Date Range |
| --- | --- |
| Daily | Selected date |
| Month-to-Date | First day of selected month through selected date |
| Previous Month | Entire calendar month before the selected date |

Each report calculates:

- Minimum glucose value
- Maximum glucose value
- Average glucose value, rounded to one decimal place
- Total number of readings

When no readings exist, minimum, maximum, and average
are returned as null, and the reading count is zero.

Report table pagination does not affect statistics or
chart calculations.

## Testing

The application includes 125 automated tests across
the backend and frontend.

| Test Suite | Tests |
| --- | ---: |
| Backend setup | 3 |
| Backend authentication | 12 |
| Backend readings | 30 |
| Backend reports | 24 |
| Frontend setup | 3 |
| Frontend authentication | 12 |
| Frontend reading forms | 16 |
| Frontend dashboard and report utilities | 15 |
| Frontend report pagination | 10 |
| **Total** | **125** |

### Backend Tests

Backend integration tests use a separate PostgreSQL
database to avoid modifying development data.

From the project root, create the test database once:

```bash
docker exec -it sweety-postgres psql \
  -U sweety_user \
  -d sweety_db \
  -c "CREATE DATABASE sweety_test_db;"
```

If the test database already exists, skip this command.

Configure the test environment:

```bash
cd server
cp .env.test.example .env.test
```

Update `.env.test`:

```env
PORT=5001
NODE_ENV=test
DATABASE_URL="postgresql://sweety_user:sweety_local_password@localhost:5433/sweety_test_db?schema=public"
JWT_SECRET=replace_with_a_test_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Apply migrations to the test database:

```bash
DATABASE_URL="postgresql://sweety_user:sweety_local_password@localhost:5433/sweety_test_db?schema=public" npx prisma migrate deploy
```

Run backend tests:

```bash
npm test
```

Expected result: 69 passing tests.

### Frontend Tests

From the project root:

```bash
cd client
npm test
```

Expected result: 56 passing tests.

Frontend tests cover authentication forms, reading
validation, dashboard components, report utilities,
and pagination interactions.

### Production Build and Code Quality

Backend:

```bash
cd server
npm run typecheck
npm run build
npm audit
```

Frontend (from the project root):

```bash
cd client
npm run build
npm run lint
npm audit
```

At the time of submission verification, both dependency
audits reported zero known vulnerabilities.

## Security and Validation

- Passwords are hashed using bcrypt.
- JWTs are verified before accessing protected APIs.
- Reading and report queries are scoped to the authenticated user.
- Request payloads are validated using Zod.
- Database constraints provide an additional validation layer.
- Environment files containing secrets are excluded from Git.
- CORS is configured for the frontend origin.
- Automated tests verify unauthorized access and user isolation.

## Screenshots

Application preview using seeded demo data.

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Login Page

![Login Page](docs/screenshots/login.png)

### Signup Page

![Signup Page](docs/screenshots/signup.png)

### Glucose Reading History

![Glucose Reading History](docs/screenshots/readings.png)

### Add Reading

![Add Reading](docs/screenshots/add-reading.png)

### Edit Reading

![Edit Reading](docs/screenshots/edit-reading.png)

### Duplicate Reading Validation

![Duplicate Reading Validation](docs/screenshots/validation.png)

### Daily Report

![Daily Report](docs/screenshots/daily-report.png)

### Month-to-Date Report

![Month-to-Date Report](docs/screenshots/mtd-report.png)

### Previous Month Report

![Previous Month Report](docs/screenshots/monthly-report.png)

### Empty Report State

![Empty Report State](docs/screenshots/empty-state.png)

## Assumptions and Design Decisions

- Glucose measurements are recorded in mg/dL.
- Only integer glucose values between 40 and 600 are accepted.
- Users can record readings for today or past dates.
- Calendar date validation uses the local application
  environment; database reading dates are stored without
  a time component.
- Previous Month reports are relative to the selected date.
- Missing readings are not treated as zero values.
- Monthly charts display daily averages for recorded days.
- Reading history uses server-side pagination.
- Report details use client-side pagination because a
  monthly report contains at most 124 readings.
- Docker Compose currently manages the PostgreSQL database;
  the frontend and backend run as separate Node.js processes.
- JWTs are stored in browser localStorage for this assignment.
- Scoped dependency overrides address known advisories in
  Prisma's transitive dependencies. The affected workflows
  have been tested, although upstream compatibility is not
  guaranteed.

## Future Improvements

- HTTP-only cookie-based authentication and session management.
- Authentication rate limiting and password recovery.
- Explicit user timezone preferences.
- Route-level code splitting and bundle size optimization.
- Full application containerization.
- End-to-end browser testing.
- Redis caching for larger workloads.
- BullMQ background jobs for reminders and report generation.
- Doctor and patient role-based access.
- Upgrade Prisma dependencies when compatible patched
  versions are available.

## Disclaimer

Sweety is a personal glucose tracking application built
for demonstration and technical evaluation purposes.
It is not intended to provide medical diagnoses or
treatment recommendations.

## Author

Vanika

GitHub: https://github.com/Vanika-08
