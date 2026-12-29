# WorkSphere

WorkSphere is a multi-tenant company workspace for managing projects and tasks. It includes a React dashboard and a Spring Boot API backed by PostgreSQL.

## Features

- Create and select organizations
- Create projects and manage their tasks
- Track task completion and priority
- View company dashboard totals
- Choose a subscription plan in the demo

## Technology

| Layer | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Java 21, Spring Boot, Spring Data JPA |
| Database | PostgreSQL |
| Local environment | Docker Compose |
| Tests | Maven, JUnit, Mockito, H2 |

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React dashboard]
    F -->|HTTP JSON| B[Spring Boot API]
    B --> S[Services]
    S --> R[JPA repositories]
    R --> D[(PostgreSQL)]
```

The dashboard sends requests to the API. Services handle application operations and repositories persist organizations, projects and tasks.

## Run with Docker Compose

Install Docker Desktop and start it. Open PowerShell in the project root, where `compose.yaml` is located.

Set the database password for the current terminal. Use the existing password if you already have a database volume.

```powershell
$env:DB_PASSWORD = Read-Host "Database password"
docker compose up --build
```

Open http://localhost:5173 for the dashboard. The backend is available at http://localhost:8081.

To stop the containers, press Ctrl+C. You can also run `docker compose down` from the project root. This normally retains named database volumes.

## Run backend tests

From the `backend` directory in PowerShell, with a compatible JDK installed:

```powershell
.\mvnw.cmd test "-Djava.version=21" "-Dmaven.compiler.release=21"
```

The test output ends with a summary of passed and failed tests.

## Demo

1. Open the dashboard and select or create a company.
2. Create a project and open its tasks.
3. Add a task, set its priority and mark it complete.
4. Return to the dashboard to view company totals.

Subscription plan selection is a demo feature. Real payment processing is outside the scope of this project.

## Screenshots

### Company Dashboard

![Company Dashboard](docs/screenshots/dashboard.png)

### Project Tasks

![Project Tasks](docs/screenshots/tasks.png)
