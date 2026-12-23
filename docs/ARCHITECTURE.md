# Sweety — System Architecture

## 1. Architecture Overview

Sweety follows a layered, client-server architecture with
separation of concerns between the presentation layer,
application logic, and data persistence.

```mermaid
flowchart TD
    U["User / Browser"] --> R

    subgraph FE["Frontend — React + TypeScript"]
        R["React Router"]
        R --> P["Pages and UI Components"]
        P --> H["Custom Hooks and Auth Context"]
        H --> A["Axios API Client"]
    end

    A -->|"HTTP / JSON / JWT"| E

    subgraph BE["Backend — Node.js + Express"]
        E["Express Application"]
        E --> RT["API Routes"]
        RT -->|"Public routes"| V
        RT -->|"Protected routes"| M["Authentication Middleware"]
        M --> V["Controllers and Zod Validation"]
        V --> S["Business Logic / Services"]
        S --> PR["Prisma ORM"]

        M -.-> ER["Centralized Error Handler"]
        V -.-> ER
        S -.-> ER
    end

    subgraph DB["Docker — PostgreSQL"]
        PR --> PG[("PostgreSQL Database")]
        PG --- US["Users Table"]
        PG --- RE["Readings Table"]
    end

    classDef frontend fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef backend fill:#ccfbf1,stroke:#0d9488,color:#134e4a
    classDef database fill:#fef3c7,stroke:#d97706,color:#78350f

    class R,P,H,A frontend
    class E,RT,M,V,S,PR,ER backend
    class PG,US,RE database
```

### Layer Responsibilities

| Layer | Responsibility |
| --- | --- |
| Presentation | Pages, forms, charts, and user interactions |
| Routing | Public and protected frontend navigation |
| State Management | Authentication context and component state |
| API Client | HTTP requests and JWT authorization headers |
| Middleware | Authentication and centralized error handling |
| Controllers | Request validation and response formatting |
| Services | Business logic and database operations |
| ORM | Type-safe database queries through Prisma |
| Database | Persistent storage and integrity constraints |

## 2. Local Infrastructure

```mermaid
flowchart LR
    B["Browser"] -->|"Port 5173"| F["Vite / React"]
    B -->|"REST API - Port 5000"| S["Express Server"]

    subgraph Docker["Docker Container"]
        P[("PostgreSQL - Port 5432")]
    end

    S -->|"Prisma - localhost:5433"| P
```

The frontend and backend run as separate Node.js
processes. PostgreSQL runs inside a Docker container,
with its internal port 5432 mapped to local port 5433.

Docker volumes preserve database data across container
restarts.

## 3. User Registration Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as React Frontend
    participant A as Express API
    participant S as Auth Service
    participant D as PostgreSQL

    U->>F: Enter name, email and password
    F->>F: Validate registration form
    F->>A: POST /api/auth/signup
    A->>A: Validate request using Zod
    A->>S: Register user
    S->>D: Check existing email

    alt Email already registered
        D-->>S: Existing user
        S-->>A: Duplicate email error
        A-->>F: 409 Conflict
        F-->>U: Display error message
    else Email available
        S->>S: Hash password using bcrypt
        S->>D: Create user
        D-->>S: Created user
        S->>S: Generate JWT
        S-->>A: User details and token
        A-->>F: 201 Created
        F->>F: Store JWT and update Auth Context
        F-->>U: Navigate to Dashboard
    end
```

Passwords are hashed before persistence.
The password hash is excluded from authentication
responses.

## 4. Login and Authentication Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as React Frontend
    participant A as Express API
    participant S as Auth Service
    participant D as PostgreSQL

    U->>F: Enter email and password
    F->>F: Validate login form
    F->>A: POST /api/auth/login
    A->>A: Validate request
    A->>S: Authenticate credentials
    S->>D: Find user by email
    D-->>S: User record
    S->>S: Verify password using bcrypt

    alt Valid credentials
        S->>S: Generate signed JWT
        S-->>A: User details and token
        A-->>F: 200 OK
        F->>F: Store JWT in localStorage
        F->>F: Update Auth Context
        F-->>U: Redirect to Dashboard
    else Invalid credentials
        S-->>A: Authentication error
        A-->>F: 401 Unauthorized
        F-->>U: Display error message
    end
```

JWTs are signed using HS256 and have a configurable
expiration period.

## 5. Protected Request Lifecycle

```mermaid
flowchart TD
    A["Authenticated User"] --> B["Frontend API Request"]
    B --> C["Axios Request Interceptor"]
    C --> D["Attach Bearer Token"]
    D --> E["Express Protected Route"]
    E --> F{"Token present?"}

    F -->|No| X["401 Unauthorized"]
    F -->|Yes| G{"Valid JWT?"}

    G -->|No| X
    G -->|Yes| H["Extract Authenticated User ID"]
    H --> I["Controller Validation"]
    I --> J["Service Layer"]
    J --> K["User-scoped Database Query"]
    K --> L["Return JSON Response"]
    L --> M["Update Frontend UI"]
```

The frontend protects private pages through route guards.
The backend independently verifies authentication for
protected API requests.

User identity is obtained from the verified JWT rather
than trusting a user ID supplied by the client.

Reading and report queries are scoped to the
authenticated user.

## 6. Glucose Reading Creation Flow

```mermaid
flowchart TD
    A["User selects Add Reading"] --> B["Enter Date, Slot and Value"]
    B --> C{"Frontend Validation"}

    C -->|Invalid| D["Display Field Errors"]
    C -->|Valid| E["POST /api/readings"]

    E --> F{"JWT Authentication"}
    F -->|Invalid| G["401 Unauthorized"]
    F -->|Valid| H{"Backend Validation"}

    H -->|Invalid| I["400 Bad Request"]
    H -->|Valid| J["Reading Service"]

    J --> K["Prisma Create Operation"]
    K --> L{"Database Constraints"}

    L -->|Duplicate Slot| M["409 Conflict"]
    L -->|Valid| N[("Persist Reading")]

    N --> O["201 Created"]
    O --> P["Refresh Reading History"]
    P --> Q["Display Success Message"]
```

### Validation Rules

| Field | Rule |
| --- | --- |
| Date | Required, valid calendar date, not in the future |
| Meal slot | One of four predefined slots |
| Glucose value | Required integer between 40 and 600 mg/dL |
| Daily limit | Maximum four readings per user |
| Duplicate prevention | Unique user, date, and meal slot |

Validation is performed at both the frontend and backend.
Database constraints provide additional protection against
duplicate readings and invalid glucose values.

## 7. Reading Update and Delete Flow

```mermaid
flowchart TD
    A["Select Existing Reading"] --> B{"Action"}

    B -->|Edit| C["Open Edit Form"]
    B -->|Delete| D["Open Confirmation Dialog"]

    C --> E["Validate Updated Fields"]
    E --> F["PATCH /api/readings/:id"]

    D --> G["Confirm Deletion"]
    G --> H["DELETE /api/readings/:id"]

    F --> I["Authenticate Request"]
    H --> I

    I --> J{"Reading belongs to user?"}

    J -->|No| K["404 Not Found"]
    J -->|Yes| L["Perform Database Operation"]

    L --> M["Return Success Response"]
    M --> N["Refresh Paginated History"]
    N --> O["Display Success Notification"]
```

Database operations include the authenticated user ID
to prevent unauthorized access to another user's readings.

Update operations also enforce reading validation and
duplicate prevention.

## 8. Report Generation Flow

```mermaid
flowchart TD
    A["Select Report Type and Date"] --> B["useReport Hook"]
    B --> C["Axios API Request"]
    C --> D["JWT Authentication"]
    D --> E["Report Controller"]
    E --> F["Validate Selected Date"]
    F --> G["Report Service"]
    G --> H{"Report Type"}

    H -->|Daily| I["Selected Date"]
    H -->|MTD| J["Month Start to Selected Date"]
    H -->|Monthly| K["Previous Calendar Month"]

    I --> L["Query User-Specific Readings"]
    J --> L
    K --> L

    L --> M[("PostgreSQL")]
    M --> N["Calculate Statistics"]
    N --> O["Return Complete Report"]
    O --> P["React Frontend"]

    P --> Q["Min / Max / Average / Count"]
    P --> R["Recharts Visualization"]
    P --> S["Report Details Table"]

    S --> T["Client-side Pagination"]
```

### Report Date Ranges

| Report | Start Date | End Date |
| --- | --- | --- |
| Daily | Selected date | Selected date |
| Month-to-Date | First day of selected month | Selected date |
| Previous Month | First day of previous month | Last day of previous month |

### Statistical Calculations

For all readings within the selected period:

- Minimum: lowest recorded glucose value.
- Maximum: highest recorded glucose value.
- Average: sum divided by reading count, rounded to one decimal.
- Count: total number of recorded readings.

When no readings exist, statistical values are returned
as null and the count is zero.

Missing measurements are not interpreted as zero.

## 9. Pagination Architecture

```mermaid
flowchart TD
    A["Pagination"] --> B["Reading History"]
    A --> C["Report Details"]

    B --> D["Server-side Pagination"]
    D --> E["Send Page and Limit to API"]
    E --> F["Prisma Skip and Take"]
    F --> G["Return Records and Metadata"]

    C --> H["Client-side Pagination"]
    H --> I["Complete Report Dataset"]
    I --> J["Slice Visible Table Rows"]
    I --> K["Complete Chart Dataset"]
    I --> L["Complete Report Statistics"]
```

Reading history can grow over time, so pagination is
performed at the database query level.

Report details contain a bounded number of records,
with a maximum of 124 readings in a 31-day month.

Client-side pagination avoids unnecessary API requests
while preserving complete report statistics and charts.

Supported page sizes are 5, 10, 20, and 50.

Report pagination resets when the selected date or
report type changes.

## 10. Database Architecture

```mermaid
erDiagram
    USER ||--o{ READING : records

    USER {
        string id PK
        string name
        string email UK
        string password "bcrypt hash"
        datetime createdAt
        datetime updatedAt
    }

    READING {
        string id PK
        string userId FK
        date date
        enum slot
        int value "40-600 mg/dL"
        datetime createdAt
        datetime updatedAt
    }
```

### Relationship

One user can have multiple glucose readings.
Each reading belongs to exactly one user.

### Database Constraints

- Primary keys use UUID identifiers.
- User email has a unique constraint.
- Reading userId references the user primary key.
- The combination of userId, date, and slot is unique.
- Glucose values must be between 40 and 600.
- Meal slots are restricted through a database enum.
- Deleting a user cascades to associated readings.

### Meal Slot Enum

```text
MORNING_FASTING
AFTER_BREAKFAST
AFTER_LUNCH
AFTER_DINNER
```

## 11. Error Handling Architecture

```mermaid
flowchart TD
    A["Incoming Request"] --> B["Authentication and Validation"]
    B --> C["Controller and Service"]
    C --> D{"Operation Successful?"}

    D -->|Yes| E["Success JSON Response"]
    D -->|No| F["Application Error"]

    B -.-> F
    F --> G["Centralized Error Middleware"]
    G --> H["HTTP Status and Error Message"]
    H --> I["Axios Error Handling"]
    I --> J["User-friendly Error Alert"]
```

Expected application errors are represented using a
custom AppError class.

Known database errors, such as unique constraint
violations, are translated into meaningful API responses.

Unexpected server errors return a generic error message
rather than exposing internal implementation details.

## 12. Testing Architecture

```mermaid
flowchart TD
    A["125 Automated Tests"] --> B["Backend - 69 Tests"]
    A --> C["Frontend - 56 Tests"]

    B --> D["Vitest and Supertest"]
    D --> E["Express Application"]
    E --> F[("Isolated PostgreSQL Test Database")]

    C --> G["Vitest and React Testing Library"]
    G --> H["Authentication Form Tests"]
    G --> I["Reading Form Tests"]
    G --> J["Dashboard Component Tests"]
    G --> K["Report Utility Tests"]
    G --> L["Pagination Interaction Tests"]
```

### Backend Testing

Backend integration tests exercise actual API endpoints
using Supertest and a dedicated PostgreSQL test database.

Coverage includes:

- Authentication and password hashing.
- Reading creation, retrieval, updates, and deletion.
- Input validation and duplicate prevention.
- User-specific data isolation.
- Pagination and report calculations.
- Empty reports and calendar boundary cases.

### Frontend Testing

Frontend tests use React Testing Library and simulated
user interactions.

Authentication dependencies are mocked where necessary.
Tests verify component behavior, form validation,
error states, report utilities, and pagination.

Full browser-based end-to-end testing is a future
improvement.

## 13. Security Design

| Security Control | Implementation |
| --- | --- |
| Password storage | bcrypt hashing |
| Authentication | Signed JWT with expiration |
| Authorization | User-scoped database queries |
| Input validation | Zod schemas |
| Database integrity | Unique, foreign key and check constraints |
| Environment secrets | Git-ignored environment files |
| Cross-origin requests | Configured CORS origin |
| Error handling | Centralized error middleware |
| Database exposure | Localhost-bound Docker port |

The current implementation stores JWTs in localStorage
for simplicity. Production hardening would include
HTTP-only cookies, stronger session management,
rate limiting, and HTTPS deployment.

## 14. Technical Design Decisions

| Decision | Reason |
| --- | --- |
| TypeScript | Type safety across application layers |
| PostgreSQL | Relational integrity and reliable constraints |
| Prisma | Type-safe queries and database migrations |
| Layered backend | Separation of validation, routing and business logic |
| React Context | Lightweight authentication state management |
| Recharts | Interactive report visualization |
| Server-side history pagination | Supports growing reading history |
| Client-side report pagination | Efficient for bounded report datasets |
| Docker PostgreSQL | Reproducible local database environment |
| Separate test database | Protects development data during testing |

## 15. Future Architecture Improvements

- Full frontend and backend containerization.
- Production HTTPS and reverse proxy configuration.
- HTTP-only cookie-based authentication.
- Rate limiting and enhanced session management.
- Redis caching when justified by workload.
- BullMQ background jobs for reminders and reports.
- Doctor and patient role-based authorization.
- User-specific timezone support.
- Route-level code splitting.
- Continuous integration and browser-based end-to-end tests.

These improvements are proposed extensions and are
not part of the current implementation.
