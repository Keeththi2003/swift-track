
---

# SwiftTrack — Driver Application

Frontend application for the **Swift Logistics Microservices System** (Driver Interface).

This driver portal communicates exclusively with the **API Gateway** and provides:

* Driver authentication
* View assigned delivery manifest
* View optimized delivery route (logical order)
* Real-time delivery updates
* Mark package as delivered or failed
* Delivery status monitoring dashboard

---

# Tech Stack

* React (Vite)
* TypeScript
* Axios
* Socket.IO Client (Real-time updates)
* Docker
* Tailwind CSS
* Shadcn UI

---

# Project Structure (Example)

```
driver-app/
│
├── public/                     # Static assets
│
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── Layout/
│   │   ├── Navbar/
│   │   └── common/
│   │
│   ├── pages/                  # Page-level components
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── AssignedDeliveries.tsx
│   │   └── DeliveryDetails.tsx
│   │
│   ├── services/               # API & WebSocket layer
│   │   ├── api.ts
│   │   └── socket.ts
│   │
│   ├── hooks/                  # Custom React hooks
│   │
│   ├── types/                  # TypeScript interfaces & models
│   │
│   ├── App.tsx                 # Root component
│   └── main.tsx                # Entry point
│
├── Dockerfile
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

# Architecture Principle

The Driver App communicates only with:

```
API Gateway
```

Never directly with:

* driver-service
* tracking-service
* order-service
* saga-orchestrator
* adapters
* mocks

Architecture flow:

```
Driver Browser
     ↓
React Driver App (5174)
     ↓
API Gateway (3000)
     ↓
Driver Service
     ↓
Kafka
     ↓
Tracking Service (WebSocket Broadcast)
```

This ensures:

* Clean service isolation
* Secure centralized authentication
* Proper microservices architecture
* Event-driven communication model

---

# ⚡ Real-Time Updates

The Driver App connects to the backend via WebSocket for real-time updates.

Used for:

* Route updates
* Delivery assignment notifications
* Delivery status changes
* High-priority order alerts

Flow:

```
Kafka Event
   ↓
Tracking Service
   ↓
WebSocket Gateway
   ↓
Driver App (Socket.IO Client)
```

This satisfies the real-time update requirement defined in the middleware architecture design.

---

# Environment Configuration

Create `.env` file in the driver-app root:

```
API_URL=http://localhost:3000
SOCKET_URL=http://localhost:3000
```

Configure Axios:

```ts
// src/services/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});
```

Configure WebSocket:

```ts
// src/services/socket.ts
import { io } from "socket.io-client";

export const socket = io(import.meta.env.VITE_SOCKET_URL);
```

---

# Security Model

Driver App uses:

* JWT-based authentication
* Role-based access control (DRIVER role)
* Secure API Gateway validation
* CORS protection
* Token stored in localStorage (development mode)

Only authenticated drivers can:

* View assigned deliveries
* Update delivery status
* Access route information

---

# Running the Application

---

## Option 1 — Local Development (Without Docker)

Inside `driver-app`:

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

Driver App will run at:

```
http://localhost:5174
```

Hot reload is enabled via volume mounting (if configured).

---

# CORS Configuration

API Gateway must allow both frontends:

```ts
app.enableCors({
  origin: [
    "http://localhost:5174", // Driver App
  ],
});
```

Without proper CORS configuration, browser requests will fail.

---

# Recommended Development Workflow

1. Start backend stack:

   ```
   docker compose up
   ```

2. Start Driver App

   * Either via Docker
   * Or via local `npm run dev`

3. Implement feature-by-feature:

   * Driver Login
   * View Assigned Deliveries
   * Mark Delivered / Failed
   * Real-time updates via WebSocket

---
