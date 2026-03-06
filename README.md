
# SwiftTrack — Distributed Logistics Management Platform

## Event-Driven Microservices Architecture

A distributed, event-driven logistics management platform for university assignment demonstration, built using:

**NestJS 11 · Apache Kafka · PostgreSQL 15 · Docker · React 19 (Vite 7)**

This project demonstrates:

- Microservices Architecture (13 independent services)
- Event-Driven Communication (Apache Kafka — 24 event topics)
- Saga Pattern (Orchestration-based distributed transactions)
- API Gateway Pattern (Centralized routing, authentication, authorization)
- Multi-Protocol Integration (REST/JSON, SOAP/XML, Custom TCP)
- Database-per-Service (5 isolated PostgreSQL schemas, 8 tables)
- Containerized Infrastructure (20 Docker containers via Docker Compose)
- Dual Frontend Applications (Client Portal + Driver Portal)

---

# Group Details

| Name            | Index Number |
| --------------- | ------------ |
| K.Keeththigan   | 23000937     |
| P.Dilaxshan     | 23000309     |
| Member 3 Name   | [Index]      |
| Member 4 Name   | [Index]      |

---

# 1. Architectural Styles & Patterns

## 1.1 Microservices Architecture

The platform decomposes the logistics domain into **13 independently deployable services**, each owning its own bounded context and data store.

### Core Services (Business Logic)

| Service              | Port | Responsibility                                      |
| -------------------- | ---- | --------------------------------------------------- |
| API Gateway          | 3000 | Centralized entry point, JWT auth, request routing   |
| Auth Service         | 3002 | User registration, login, JWT token issuance         |
| Order Service        | 3001 | Order lifecycle (create, status updates, cancellation) |
| Tracking Service     | 3003 | Shipment tracking, stage transitions, GPS location   |
| Driver Service       | 3004 | Driver management, assignment, availability          |
| Notification Service | 3005 | In-app notifications for all lifecycle events        |
| Saga Orchestrator    | 3009 | Distributed transaction coordination via Kafka       |

### Adapter Services (External System Integration)

| Adapter      | Port | Protocol     | Purpose                              |
| ------------ | ---- | ------------ | ------------------------------------ |
| CMS Adapter  | 3006 | SOAP/XML     | Client validation via CMS mock       |
| ROS Adapter  | 3007 | REST/JSON    | Route optimization via ROS mock      |
| WMS Adapter  | 3008 | Custom TCP   | Warehouse processing via WMS mock    |

### Mock External Systems

| Mock     | Port(s)    | Protocol                        | Simulates                       |
| -------- | ---------- | ------------------------------- | ------------------------------- |
| CMS Mock | 4001       | SOAP/XML (xml2js)               | Customer Management System      |
| ROS Mock | 4002       | REST/JSON                       | Route Optimization System       |
| WMS Mock | 4003, 4004 | Custom TCP (newline-delimited JSON) + HTTP | Warehouse Management System |

### Key Microservices Principles Demonstrated

- **Independent deployment** — each service runs in its own Docker container
- **Database per service** — 5 isolated PostgreSQL schemas prevent data coupling
- **Technology isolation** — services communicate only through HTTP and Kafka
- **Single responsibility** — each service owns exactly one domain capability
- **Polyglot protocol support** — adapters translate between SOAP/XML, REST/JSON, and Custom TCP

---

## 1.2 Hybrid Communication Model (Synchronous HTTP + Asynchronous Kafka)

The system uses a carefully designed **hybrid communication strategy** that combines synchronous request-response with asynchronous event-driven messaging.

### Synchronous Communication (HTTP/REST)

Used for **client-facing operations** that require immediate responses:

```
Client → API Gateway → Auth Service      (login, register, profile)
Client → API Gateway → Order Service     (create order, get orders)
Client → API Gateway → Tracking Service  (get shipment, update stage)
Client → API Gateway → Driver Service    (register driver, get assignments)
Client → API Gateway → Notification Svc  (get notifications, mark read)
```

The API Gateway acts as a **reverse proxy**, forwarding HTTP requests to internal services while handling JWT authentication and error forwarding.

### Asynchronous Communication (Apache Kafka)

Used for **inter-service coordination** where loose coupling and resilience are critical:

```
Order Service → Publishes "order.created" → Kafka
    → Saga Orchestrator consumes → coordinates CMS/ROS/WMS
    → Notification Service consumes → creates notification
```

**24 Kafka event topics** organized into 5 categories:

#### Order Lifecycle Events

| Topic                  | Producer            | Consumer(s)                                         |
| ---------------------- | ------------------- | --------------------------------------------------- |
| `order.created`        | Order Service       | Saga Orchestrator, Notification Service              |
| `order.confirmed`      | Saga Orchestrator   | Order Service, Tracking Service, Driver Service, Notification Service |
| `order.processing`     | Saga Orchestrator   | Order Service, Notification Service                  |
| `order.dispatched`     | Tracking Service    | Order Service, Notification Service                  |
| `order.in_transit`     | Tracking Service    | Order Service, Notification Service                  |
| `order.out_for_delivery` | Tracking Service  | Order Service                                        |
| `order.cancelled`      | Order Service       | Notification Service                                 |
| `order.failed`         | Saga Orchestrator   | Order Service, Notification Service                  |

#### Delivery Events

| Topic                | Producer          | Consumer(s)                                    |
| -------------------- | ----------------- | ---------------------------------------------- |
| `delivery.completed` | Tracking Service  | Order Service, Driver Service, Notification Svc |
| `delivery.failed`    | Tracking Service  | Order Service, Driver Service, Notification Svc |

#### Driver Events

| Topic              | Producer       | Consumer(s)                          |
| ------------------ | -------------- | ------------------------------------ |
| `driver.assigned`  | Driver Service | Tracking Service, Notification Svc   |

#### Shipment Events

| Topic                      | Producer         | Consumer(s)          |
| -------------------------- | ---------------- | -------------------- |
| `shipment.stage_updated`   | Tracking Service | Notification Service |
| `shipment.driver_assigned` | Tracking Service | —                    |
| `shipment.location_updated`| Tracking Service | —                    |

#### Saga Orchestration Events

| Topic                    | Producer           | Consumer       |
| ------------------------ | ------------------ | -------------- |
| `saga.validate-client`   | Saga Orchestrator  | CMS Adapter    |
| `saga.client-validated`  | CMS Adapter        | Saga Orchestrator |
| `saga.optimise-route`    | Saga Orchestrator  | ROS Adapter    |
| `saga.route-optimised`   | ROS Adapter        | Saga Orchestrator |
| `saga.warehouse-process` | Saga Orchestrator  | WMS Adapter    |
| `saga.warehouse-processed` | WMS Adapter      | Saga Orchestrator |

### Benefits of This Hybrid Model

- **Immediate client feedback** — synchronous HTTP for user-facing operations
- **Loose coupling** — services don't know about each other directly
- **High resilience** — Kafka buffers events if a consumer is temporarily down
- **Scalability** — consumers can be scaled independently via consumer groups
- **Back-pressure handling** — Kafka handles traffic spikes without data loss

---

## 1.3 Saga Pattern (Orchestration-Based Distributed Transactions)

In a microservices architecture, a single business operation (e.g., confirming an order) may span multiple services. Traditional ACID transactions **cannot span service boundaries**.

The **Saga Pattern** solves this by breaking a distributed transaction into a sequence of local transactions, each coordinated via events.

### SwiftTrack Uses Orchestration-Based Saga

The **Saga Orchestrator** service acts as a central coordinator that manages the entire transaction flow:

```
┌─────────────────────────────────────────────────────────────────────┐
│                      SAGA ORCHESTRATOR                              │
│                                                                     │
│   order.created received                                            │
│        │                                                            │
│        ▼                                                            │
│   Step 1: Validate Client (CMS)                                    │
│        │ saga.validate-client → CMS Adapter → CMS Mock (SOAP/XML)  │
│        │ ← saga.client-validated                                    │
│        ▼                                                            │
│   Step 2: Optimize Route (ROS)                                      │
│        │ saga.optimise-route → ROS Adapter → ROS Mock (REST/JSON)  │
│        │ ← saga.route-optimised                                     │
│        ▼                                                            │
│   Step 3: Process Warehouse (WMS)                                   │
│        │ saga.warehouse-process → WMS Adapter → WMS Mock (TCP)     │
│        │ ← saga.warehouse-processed                                 │
│        ▼                                                            │
│   All Steps Passed → Emit order.confirmed                           │
│   Any Step Failed  → Emit order.failed (COMPENSATION)               │
└─────────────────────────────────────────────────────────────────────┘
```

### Saga States

```
STARTED → CLIENT_VALIDATING → CLIENT_VALIDATED → ROUTE_OPTIMISING →
ROUTE_OPTIMISED → WAREHOUSE_PROCESSING → WAREHOUSE_PROCESSED → COMPLETED
```

At any point, if a step fails, the saga transitions to `FAILED` and triggers **compensation** — emitting `order.failed` so all services can roll back their local state.

### What the Saga Validates

| Step | External System | Protocol   | Validates                            |
| ---- | --------------- | ---------- | ------------------------------------ |
| 1    | CMS (Customer)  | SOAP/XML   | Client exists, is active, contract valid |
| 2    | ROS (Route)     | REST/JSON  | Optimal route calculated, distance/time |
| 3    | WMS (Warehouse) | Custom TCP | Package registered, ready for dispatch |

### Why Orchestration Over Choreography?

- **Centralized control** — one place to see the entire transaction state
- **Easier debugging** — saga state machine is explicit and traceable
- **Clear compensation** — orchestrator knows exactly what to roll back
- **Sequential guarantee** — steps execute in order (client → route → warehouse)

---

## 1.4 API Gateway Pattern

All client traffic enters through a **centralized API Gateway** (port 3000), which acts as the single entry point for both frontend applications.

### Responsibilities

| Function              | Implementation                                              |
| --------------------- | ----------------------------------------------------------- |
| Request Routing       | Proxies to internal services (order, tracking, driver, notification, auth) |
| Authentication        | JWT validation via `JwtAuthGuard` on all protected routes   |
| Authorization         | Role-based access (ADMIN, CUSTOMER, DRIVER)                 |
| Error Forwarding      | Preserves downstream HTTP status codes via `HttpException`  |
| Data Enrichment       | Joins driver details into shipment responses                |
| Identity Resolution   | Resolves auth userId → driver profile ID for driver portal  |

### Gateway Route Map

```
Public:
  POST /auth/register              → Auth Service
  POST /auth/login                 → Auth Service

Protected (JWT required):
  GET  /auth/profile               → Auth Service
  POST /orders                     → Order Service
  GET  /orders/my-orders           → Order Service (filtered by userId)
  GET  /tracking/shipments/order/:id → Tracking Service (enriched with driver data)
  GET  /tracking/shipments/my-deliveries → Driver Service → Tracking Service
  PATCH /tracking/shipments/:id/stage    → Tracking Service
  PATCH /tracking/shipments/:id/complete → Tracking Service
  PATCH /tracking/shipments/:id/fail     → Tracking Service
  POST /drivers/register           → Driver Service
  GET  /notifications/my-notifications → Notification Service
  PATCH /notifications/mark-read   → Notification Service
  ... (40+ routes total)
```

---

## 1.5 Multi-Protocol Integration Pattern

A key architectural feature is the integration with **three external systems using three different communication protocols**, demonstrating real-world heterogeneous system integration:

```
┌──────────────┐     SOAP/XML      ┌──────────────┐
│ CMS Adapter  │ ──────────────── → │  CMS Mock    │
│ (port 3006)  │  xml2js parsing    │ (port 4001)  │
└──────────────┘                    └──────────────┘

┌──────────────┐     REST/JSON      ┌──────────────┐
│ ROS Adapter  │ ──────────────── → │  ROS Mock    │
│ (port 3007)  │  HTTP fetch        │ (port 4002)  │
└──────────────┘                    └──────────────┘

┌──────────────┐     Custom TCP     ┌──────────────┐
│ WMS Adapter  │ ──────────────── → │  WMS Mock    │
│ (port 3008)  │  newline-JSON      │ (port 4003)  │
└──────────────┘                    └──────────────┘
```

Each **adapter** acts as an **anti-corruption layer**, translating between Kafka events (internal) and the external system's protocol:

- **CMS Adapter** builds SOAP XML envelopes, sends to CMS mock, parses XML responses
- **ROS Adapter** makes standard HTTP POST/GET calls to REST endpoints
- **WMS Adapter** opens TCP socket connections, sends newline-delimited JSON commands

---

# 2. High-Level System Architecture

```
                    ┌───────────────────────┐    ┌───────────────────────┐
                    │   Client Portal       │    │    Driver Portal      │
                    │   React 19 + Vite 7   │    │   React 19 + Vite 7  │
                    │   Port: 5173          │    │   Port: 5174          │
                    └──────────┬────────────┘    └──────────┬────────────┘
                               │ HTTP                       │ HTTP
                               └───────────┬───────────────┘
                                           ▼
                              ┌────────────────────────┐
                              │      API Gateway       │
                              │  Port: 3000            │
                              │  JWT Auth + Routing    │
                              └──────────┬─────────────┘
                                         │ HTTP
               ┌─────────────┬───────────┼───────────┬─────────────┐
               ▼             ▼           ▼           ▼             ▼
        ┌────────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
        │Auth Service│ │Order Svc │ │Track Svc │ │Driver Svc│ │Notif Svc │
        │  :3002     │ │  :3001   │ │  :3003   │ │  :3004   │ │  :3005   │
        │  auth.*    │ │ order.*  │ │tracking.*│ │ driver.* │ │notif.*   │
        └────────────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘
                            │            │            │            │
                            ▼            ▼            ▼            ▼
                    ┌──────────────────────────────────────────────────┐
                    │              Apache Kafka (port 9092)            │
                    │            24 Event Topics                       │
                    │      Event Streaming Message Broker              │
                    └───────────────────────┬──────────────────────────┘
                                            │
                          ┌─────────────────┼─────────────────┐
                          ▼                 ▼                 ▼
                   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
                   │CMS Adapter  │   │ROS Adapter  │   │WMS Adapter  │
                   │  :3006      │   │  :3007      │   │  :3008      │
                   └──────┬──────┘   └──────┬──────┘   └──────┬──────┘
                          │ SOAP/XML        │ REST/JSON       │ TCP/JSON
                          ▼                 ▼                 ▼
                   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
                   │  CMS Mock   │   │  ROS Mock   │   │  WMS Mock   │
                   │  :4001      │   │  :4002      │   │  :4003/4004 │
                   └─────────────┘   └─────────────┘   └─────────────┘
                                            │
                          ┌─────────────────┼──────────────┐
                          ▼                                ▼
                   ┌─────────────────┐          ┌───────────────────┐
                   │ Saga            │          │   PostgreSQL 15   │
                   │ Orchestrator    │          │   Port: 5432      │
                   │  :3009          │          │   5 Schemas       │
                   └─────────────────┘          │   8 Tables        │
                                                └───────────────────┘
```

---

# 4. Complete Order Lifecycle Flow

This is the end-to-end flow of a single order through the entire system:

### Phase 1: Order Creation (Synchronous)
```
1. Client Portal → POST /orders → API Gateway
2. API Gateway validates JWT token
3. API Gateway proxies to Order Service (HTTP)
4. Order Service stores order (status: PENDING) in order.orders table
5. Order Service publishes "order.created" to Kafka
6. Client receives order confirmation immediately
```

### Phase 2: Saga Orchestration (Asynchronous)
```
7.  Saga Orchestrator consumes "order.created"
8.  Step 1: Emits "saga.validate-client" → CMS Adapter
9.  CMS Adapter calls CMS Mock via SOAP/XML → validates client
10. CMS Adapter emits "saga.client-validated"
11. Step 2: Emits "saga.optimise-route" → ROS Adapter
12. ROS Adapter calls ROS Mock via REST/JSON → optimizes route
13. ROS Adapter emits "saga.route-optimised"
14. Step 3: Emits "saga.warehouse-process" → WMS Adapter
15. WMS Adapter calls WMS Mock via TCP → registers package
16. WMS Adapter emits "saga.warehouse-processed"
17. All 3 steps passed → Saga emits "order.confirmed" (with saga results)
    (If any step failed → emits "order.failed" — COMPENSATION)
```

### Phase 3: Shipment + Driver Assignment (Asynchronous)
```
18. Order Service consumes "order.confirmed" → updates status to CONFIRMED
19. Tracking Service consumes "order.confirmed" → creates shipment with saga metadata
20. Driver Service consumes "order.confirmed" → auto-assigns an available driver
21. Driver Service emits "driver.assigned"
22. Tracking Service consumes "driver.assigned" → links driver to shipment
23. Notification Service creates notifications for customer
```

### Phase 4: Delivery Lifecycle (Driver App Actions)
```
24. Driver advances shipment: CREATED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY
25. Each stage change emits "shipment.stage_updated" + corresponding "order.*" event
26. Order status updates: DISPATCHED → IN_TRANSIT (synced via Kafka)
27. Driver marks delivered: Tracking emits "delivery.completed"
    — Order status → DELIVERED
    — Driver status → AVAILABLE (released)
    — Notification sent to customer
28. OR Driver marks failed: Tracking emits "delivery.failed"
    — Order status → FAILED
    — Driver status → AVAILABLE (released)
    — Notification sent to customer
```

---

# 5. Technology Stack

### Backend

| Technology        | Version | Purpose                                     |
| ----------------- | ------- | ------------------------------------------- |
| NestJS            | 11      | Microservices framework (monorepo)           |
| Apache Kafka      | 7.6.1   | Event streaming message broker               |
| PostgreSQL        | 15      | Relational database (raw SQL, no ORM)        |
| Node.js           | 20      | Runtime environment                          |
| TypeScript        | 5.x     | Type safety                                  |
| Passport + JWT    | —       | Authentication (bcrypt for password hashing) |
| Axios             | —       | Inter-service HTTP communication             |
| xml2js            | —       | SOAP/XML parsing for CMS integration         |
| uuid              | —       | Distributed ID generation                    |
| pg                | —       | PostgreSQL driver (raw SQL queries)          |

### Frontend (Both Apps)

| Technology         | Version | Purpose                    |
| ------------------ | ------- | -------------------------- |
| React              | 19      | UI framework               |
| TypeScript         | ~5.9    | Type safety                |
| Vite               | 7       | Build tool & dev server    |
| Tailwind CSS       | 4       | Utility-first styling      |
| shadcn/ui + Radix  | —       | Component library          |
| React Router DOM   | 7       | Client-side routing        |
| Axios              | —       | HTTP client                |
| Lucide React       | —       | Icon library               |

### Infrastructure

| Technology     | Purpose                        |
| -------------- | ------------------------------ |
| Docker         | Container runtime              |
| Docker Compose | Multi-container orchestration  |
| Zookeeper      | Kafka coordination             |

---

# 6. Frontend Applications

### Client Portal (swift-track) — Port 5173

The customer-facing web application for order management and tracking.

**Pages:**
- **Dashboard** — Order statistics (Total, Pending, Confirmed, Processing, Dispatched, In Transit, Delivered, Failed) + recent orders table
- **Orders** — Full order list with status filters and search, create new orders
- **Create Order** — Form with pickup/delivery addresses, contact info, item list, auto-calculated total
- **Track Order** — Real-time shipment timeline (5 stages), driver info (name, vehicle, phone), saga processing results (CMS validation, ROS route data, WMS warehouse status), proof of delivery
- **Notifications** — All order lifecycle notifications with type filters and mark-as-read

### Driver Portal (driver-app) — Port 5174

The driver-facing mobile-optimized web application for delivery management.

**Pages:**
- **Dashboard** — Delivery statistics + active deliveries list
- **My Deliveries** — Assigned shipments list
- **Delivery Details** — Shipment timeline, delivery info, driver actions (advance stage, mark delivered with proof URL, mark failed with reason), saga processing results
- **Notifications** — Driver-specific notifications

---

# 7. Docker Infrastructure

### All 20 Containers

```bash
docker compose up --build
```

| Container            | Image / Build          | Ports    |
| -------------------- | ---------------------- | -------- |
| postgres             | postgres:15            | 5432     |
| zookeeper            | confluentinc/cp-zookeeper:7.6.1 | 2181 |
| kafka                | confluentinc/cp-kafka:7.6.1 | 9092 |
| api-gateway          | ./Dockerfile           | 3000     |
| auth-service         | ./Dockerfile           | —        |
| order-service        | ./Dockerfile           | —        |
| tracking-service     | ./Dockerfile           | —        |
| driver-service       | ./Dockerfile           | —        |
| notification-service | ./Dockerfile           | —        |
| saga-orchestrator    | ./Dockerfile           | —        |
| cms-adapter          | ./Dockerfile           | —        |
| ros-adapter          | ./Dockerfile           | —        |
| wms-adapter          | ./Dockerfile           | —        |
| cms-mock             | ./Dockerfile           | 4001     |
| ros-mock             | ./Dockerfile           | 4002     |
| wms-mock             | ./Dockerfile           | 4003/4004|
| client-app           | ./frontend/swift-track | 5173     |
| driver-app           | ./frontend/driver-app  | 5174     |

---

# 8. Scalability & Fault Tolerance

### Horizontal Scaling

Each Kafka consumer service runs in its own **consumer group**, meaning multiple instances can be deployed to distribute load:

| Service              | Consumer Group              |
| -------------------- | --------------------------- |
| Order Service        | `order-consumer-group`      |
| Tracking Service     | `tracking-consumer-group`   |
| Driver Service       | `driver-consumer-group`     |
| Notification Service | `notification-consumer-group` |
| Saga Orchestrator    | `saga-orchestrator-group`   |
| CMS Adapter          | `cms-adapter-group`         |
| ROS Adapter          | `ros-adapter-group`         |
| WMS Adapter          | `wms-adapter-group`         |

### Fault Tolerance

- If a consumer service crashes, **Kafka retains unprocessed messages** until the service recovers
- Each service has `restart: on-failure` in Docker Compose for automatic restart
- The Saga Pattern includes **compensation** — if any external system fails, the entire transaction rolls back gracefully
- The API Gateway `forward()` helper preserves downstream HTTP error codes instead of masking them as 500s

---

# 9. Project Setup

### Prerequisites

- Docker (v24+) and Docker Compose
- Node.js (v20+) and npm (v9+)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/swift-track.git
cd swift-track

# Start all 20 containers (backend + frontend)
docker compose up --build

# Access the applications
# Client Portal:  http://localhost:5173
# Driver Portal:  http://localhost:5174
# API Gateway:    http://localhost:3000
```

### Stop Services

```bash
docker compose down
```

### Full Reset (Clear Database)

```bash
docker compose down -v
docker compose up --build
```

### Rebuild Specific Services

```bash
docker compose up -d --build order-service tracking-service
```

### View Logs

```bash
# Single service
docker logs -f swift-track-order-service-1

# Multiple services
docker compose logs --tail=20 order-service tracking-service saga-orchestrator
```

### Database Access

```
Host: localhost:5432
User: postgres
Password: postgres
Database: postgres (with 5 schemas: auth, order, tracking, driver, notification)
```

```bash
docker compose exec postgres psql -U postgres
\dn              -- list schemas
\dt auth.*       -- list tables in auth schema
```

---
