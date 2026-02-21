
# Swift Logistics Platform

## Event-Driven Microservices Architecture

A distributed, event-driven logistics management platform built using:

**NestJS · Apache Kafka · PostgreSQL · Docker · React (Vite)**

This project demonstrates:

* Microservices Architecture
* Event-Driven Communication
* Saga Pattern (Distributed Transactions)
* API Gateway Pattern
* Containerized Infrastructure

---

# Group Details

| Name                        | Index Number        |
| --------------------------- | ------------------- |
| K.Keeththigan               | 23000937            |
| Member 2 Name               | [Index Number]      |
| Member 3 Name               | [Index Number]      |
| Member 4 Name               | [Index Number]      |


---

# 1. Architectural Style

## 1.1 Microservices Architecture

Each domain capability is implemented as an independent service.

* Independent deployment
* Service-level scalability
* Database per service
* Technology isolation

---

## 1.2 Event-Driven Architecture (EDA)

Services communicate asynchronously using Apache Kafka.

Instead of synchronous service-to-service HTTP calls:

```
Service A → HTTP → Service B
```

We use:

```
Service A → Publish Event → Kafka → Service B consumes event
```

### Benefits

* Loose coupling
* High scalability
* Asynchronous processing
* Fault tolerance
* Back-pressure handling
* Improved system resilience

---

## 1.3 Saga Pattern (Distributed Transactions)

In distributed systems, ACID transactions cannot span multiple services.

The Saga Pattern ensures consistency using event-based coordination.

### Example Flow

1. Order Created
2. Saga Orchestrator triggers external systems
3. If failure occurs → Compensation event triggered
4. System rolls back safely

This guarantees:

* Data consistency
* Controlled failure recovery
* Reliable distributed transaction management

---

## 1.4 API Gateway Pattern

All client traffic enters through a centralized API Gateway.

Responsibilities:

* Request routing
* Input validation
* Authentication (extendable)
* Logging and monitoring
* Event publishing to Kafka

---

# 2. High-Level System Architecture

```
                 ┌──────────────────┐
                 │     Frontend     │
                 │   React + Vite   │
                 └────────┬─────────┘
                          │ HTTP
                          ▼
                 ┌──────────────────┐
                 │   API Gateway    │
                 └────────┬─────────┘
                          │ Publishes Events
                          ▼
                   ┌──────────────┐
                   │    Kafka     │
                   │ Event Broker │
                   └──────┬───────┘
                          │
        ┌─────────────────┼───────────────────────────┐
        ▼                 ▼                           ▼
┌────────────┐   ┌──────────────┐            ┌───────────────┐
│ Order Svc  │   │  Tracking    │            │ Notification  │
└────────────┘   └──────────────┘            └───────────────┘
        │
        ▼
┌────────────────────┐
│ Saga Orchestrator  │
└─────────┬──────────┘
          │ Triggers External Events
          ▼
┌──────────────────────────────┐
│   CMS / ROS / WMS Adapters   │
└─────────┬────────────────────┘
          │
          ▼
┌──────────────────────────────┐
│   Mock External Systems      │
│  CMS / ROS /WMS Services     │
└──────────────────────────────┘
```


---

# 3. Domain Breakdown

| Service              | Responsibility                       |
| -------------------- | ------------------------------------ |
| API Gateway          | Entry point and routing              |
| Order Service        | Order lifecycle management           |
| Saga Orchestrator    | Distributed transaction coordination |
| Tracking Service     | Shipment tracking                    |
| Notification Service | Alerts and notifications             |
| Adapters             | External system communication        |
| Mocks                | Simulated external services          |

---

# 4. Infrastructure Architecture

## Apache Kafka

* Event streaming backbone
* Decouples services
* Enables asynchronous communication
* Supports horizontal scaling

## PostgreSQL

* Persistent storage
* Transactional data management
* Service-specific data ownership
* Ensures data isolation

## Docker

* Containerized deployment
* Environment isolation
* Reproducible builds
* Simplified orchestration using Docker Compose

---

# 5. Communication Flow (Order Creation Example)

1. Client sends HTTP request to API Gateway
2. API Gateway publishes `order.created` event
3. Order Service consumes and processes event
4. Saga Orchestrator coordinates external interactions
5. Adapters communicate with mock CMS/ROS/WMS
6. Tracking Service updates shipment status
7. Notification Service sends user alerts

The entire process is asynchronous and event-driven.

---

# 6. Scalability Strategy

## Horizontal Scaling

Multiple replicas can be deployed for:

* Order Service
* Tracking Service
* Notification Service

Kafka distributes workload across consumer groups.

---

## High Volume Handling

When traffic spikes:

* Kafka buffers incoming messages
* Consumers scale horizontally
* Services process independently
* No tight service coupling

---

## Fault Tolerance

If one service fails:

* Other services remain operational
* Kafka retains unprocessed messages
* Failed service resumes processing after recovery

This ensures high availability and resilience.

---

# 7. Project Setup & Development Workflow

## Prerequisites

Install:

* Docker (v24+ recommended)
* Docker Compose
* Node.js (v20+)
* npm (v9+)

---

## Clone Repository

```bash
git clone https://github.com/your-username/swift-logistics.git
cd swift-logistics
```

---

## Backend Setup

The backend is fully containerized.

## Build and Start All Services

```bash
docker compose up --build
```

This starts:

* API Gateway (port 3000)
* Order Service
* Tracking Service
* Notification Service
* Saga Orchestrator
* CMS / ROS / WMS Adapters
* Mock Services
* Kafka
* Zookeeper
* PostgreSQL

---

## Stop All Services

```bash
docker compose down
```

---

## Reset Database (Remove Volumes)

```bash
docker compose down -v
```

Use this when a clean database state is required.

---

## Verify Running Services

```bash
docker ps
```

Test API Gateway:

```bash
curl http://localhost:3000
```

You should receive a response from the gateway.

---

## Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```
http://localhost:5173
```

Backend API Gateway:

```
http://localhost:3000
```

---

## When Rebuild Is Required

Rebuild only if:

* `package.json` changes
* New dependency is added
* Dockerfile is modified

```bash
docker compose up --build
```

---

## Adding a New Microservice

1. Generate a NestJS application:

```bash
nest generate app new-service
```

2. Register service in `nest-cli.json`
3. Add service to `docker-compose.yaml`
4. Configure Kafka topics
5. Define service-specific database schema

---

## Database Access (PostgreSQL)

Connection Details:

```
Host: localhost
Port: 5432
User: postgres
Password: postgres
Database: swiftlogistics
```

Test connection:

```bash
psql -h localhost -U postgres
```

---

## Kafka Access

Kafka runs at:

```
localhost:9092
```

Access Kafka container:

```bash
docker exec -it kafka bash
```

---

## Logs and Debugging

View logs of a specific service:

```bash
docker logs swift-track-api-gateway-1
```

Follow logs live:

```bash
docker logs -f swift-track-order-service-1
```

---

## Clean System Restart

To completely reset and rebuild the system:

```bash
docker compose down -v
docker compose up --build
```

This will:

* Remove containers
* Clear volumes
* Rebuild images
* Start services fresh

---
