

# SwiftTrack — Frontend Portal

Frontend application for the **Swift Logistics Microservices System**.

This client portal communicates exclusively with the API Gateway and provides:

* Order creation
* Order tracking
* Status monitoring
* System interaction dashboard

---

# Tech Stack

* React (Vite)
* TypeScript
* Axios
* Docker
* Tailwind
* Shadcn UI

---

# Project Structure (Example)

```
client-portal/
│
├── public/                    # Static assets
│
├── src/
│   ├── components/            # Reusable UI components
|   |   |__ ui/.               # Shadcn UI coponents
│   │   ├── Layout/
│   │   ├── Navbar/
│   │   └── common/
│   │
│   ├── pages/                 # Page-level components
│   │   ├── Dashboard.tsx
│   │   ├── CreateOrder.tsx
│   │   └── TrackOrder.tsx
│   │
│   ├── services/              # API communication layer
│   │   └── api.ts
│   │
│   ├── hooks/                 # Custom React hooks
│   │
│   ├── types/                 # TypeScript interfaces & models
│   │
│   ├── App.tsx                # Root component
│   └── main.tsx               # Entry point
│
├── Dockerfile                 # Development Docker image
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

# Architecture Principle

Frontend communicates only with:

```
API Gateway
```

Never directly with:

* order-service
* saga-orchestrator
* adapters
* mocks

Architecture flow:

```
Browser
   ↓
React Frontend (5173)
   ↓
API Gateway (3000)
   ↓
Microservices
   ↓
Kafka / PostgreSQL
```

This enforces clean separation of concerns.

---

# ⚙️ Environment Configuration

Create `.env` file in root:

```
API_URL=http://localhost:3000
```

Then configure Axios:

```ts
// src/services/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.API_URL,
});
```

---

# Running the Application

---

## Option 1 — Local Development (Without Docker)

Inside `swift-track`:

```bash
npm install
npm run dev
```

Access:

```
http://localhost:5173
```

Ensure API Gateway is running on:

```
http://localhost:3000
```

---

## Option 2 — Docker Development Mode

From project root:

```bash
docker compose up --build
```

Frontend will run at:

```
http://localhost:5173
```

Hot reload is enabled via volume mounting.

---

# CORS Configuration

API Gateway must enable CORS:

```ts
app.enableCors({
  origin: "http://localhost:5173",
});
```

Without this, browser requests will fail.

---

# Recommended Development Workflow

1. Start backend stack:

   ```
   docker compose up
   ```

2. Start frontend

   * Either via Docker
   * Or via local `npm run dev`

3. Develop feature-by-feature:

   * Create Order
   * Track Order
   * Dashboard

---






