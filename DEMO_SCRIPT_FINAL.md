# SwiftTrack — 7-Minute Demo Script (5 Members)

> **RULE:** Each member reads EXACTLY what's in the **"SAY:"** sections.  
> Each **"SCREEN:"** section tells exactly what should be visible.  
> Practice 3 times before the real demo.

---

## Pre-Demo Setup (Do 10 minutes BEFORE demo)

```bash
docker compose down -v
docker compose up --build -d
# Wait 90 seconds for all containers to start
```

**Register test accounts:**
```bash
# Register customer
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"customer1@swift.com","password":"password123","fullName":"Sarah Customer","role":"CUSTOMER"}'

# Register driver user
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"driver1@swift.com","password":"password123","fullName":"John Driver","role":"DRIVER"}'

# Login as driver to get token
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"driver1@swift.com","password":"password123"}'

# Register driver profile (use token and userId from above)
curl -s -X POST http://localhost:3000/drivers/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"userId":"<USER_ID>","fullName":"John Driver","phone":"+94771234567","vehicleNumber":"ABC-1234","vehicleType":"VAN","licenseNumber":"DL-98765"}'
```

**Open these browser tabs BEFORE demo:**
- Tab 1: Client Portal → http://localhost:5173 (login page)
- Tab 2: Driver Portal → http://localhost:5174 (login page)
- Tab 3: VS Code with project open

---

## Role Assignments

| Member   | Role                        | Time      |
|----------|-----------------------------|-----------|
| Member 1 | Architecture Overview       | 0:00–1:30 |
| Member 2 | API Gateway & Auth Demo     | 1:30–3:00 |
| Member 3 | Saga Pattern & Adapters     | 3:00–4:30 |
| Member 4 | Live Demo — Customer Side   | 4:30–5:45 |
| Member 5 | Live Demo — Driver Side + Summary | 5:45–7:00 |

---

## ====== MEMBER 1 — Architecture Overview (0:00 – 1:30) ======

---

### SCREEN: Show the architecture diagram from README.md in VS Code (the big ASCII diagram in Section 2)

**SAY:**

> "Good morning everyone. We are presenting **SwiftTrack** — a distributed logistics management platform for managing delivery orders end-to-end.

> As you can see on screen, our system follows a **microservices architecture** with **13 independent services**.

---

### SCREEN: Point to the top of the diagram — the two frontend boxes

**SAY:**

> "At the top, we have **two React frontend applications** — a Client Portal on port 5173 where customers create and track orders, and a Driver Portal on port 5174 where drivers manage their deliveries.

---

### SCREEN: Point to the API Gateway box in the middle

**SAY:**

> "All requests go through a single **API Gateway** on port 3000. This gateway handles **JWT authentication**, **role-based authorization**, and routes requests to the correct internal service.

---

### SCREEN: Point to the 5 core services row

**SAY:**

> "Below the gateway, we have 5 core services — **Auth Service** for user management, **Order Service** for order lifecycle, **Tracking Service** for shipment tracking, **Driver Service** for driver management, and **Notification Service** for real-time notifications. Each service has its **own isolated PostgreSQL database schema** — this is the database-per-service pattern.

---

### SCREEN: Point to Apache Kafka box in the center

**SAY:**

> "All inter-service communication goes through **Apache Kafka** — our event streaming message broker. We have **24 Kafka event topics**. When a service performs an action, it publishes an event to Kafka, and other services that are interested consume that event. This gives us **loose coupling** — services don't call each other directly.

---

### SCREEN: Point to the bottom — adapters and mocks

**SAY:**

> "At the bottom, we have **3 adapter services** that integrate with external systems using **three different communication protocols** — SOAP XML, REST JSON, and Custom TCP. These adapters act as translation layers between our internal Kafka events and the external system protocols.

> The **Saga Orchestrator** coordinates distributed transactions across these external systems — [Member 3] will explain this in detail.

> Now I'll hand over to [Member 2] who will explain the API Gateway and authentication."

---

## ====== MEMBER 2 — API Gateway & Authentication (1:30 – 3:00) ======

---

### SCREEN: Open `apps/api-gateway/src/api-gateway.controller.ts` in VS Code. Scroll to show the auth routes and the `@UseGuards(JwtAuthGuard)` decorators.

**SAY:**

> "Thank you. Let me explain our **API Gateway pattern**. This is the gateway controller file — it's the single entry point for all client requests.

> You can see we have **public routes** at the top — register and login — these don't need authentication. Below that, every route is protected with `@UseGuards(JwtAuthGuard)` — this is a **JWT authentication guard** that validates the token before allowing access.

---

### SCREEN: Scroll down to show order routes and tracking routes with `@UseGuards`

**SAY:**

> "The gateway handles routes for all our services — orders, tracking, drivers, and notifications. It acts as a **reverse proxy** — it receives the request, validates the JWT token, and forwards it to the correct internal service via HTTP.

> Our system uses a **hybrid communication model**:
> - **Synchronous HTTP** for client-facing requests that need immediate response — like creating an order or logging in
> - **Asynchronous Kafka events** for inter-service communication — like notifying the tracking service when an order is confirmed

---

### SCREEN: Open a terminal. Run the register command:
```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@swift.com","password":"password123","fullName":"Demo User","role":"CUSTOMER"}' | jq .
```

**SAY:**

> "Let me demonstrate this live. I'm sending a POST request to register a new user. The request goes: **Client → API Gateway → Auth Service → PostgreSQL**."

---

### SCREEN: Show the JSON response with the user ID and token

**SAY:**

> "The response contains a **JWT access token**. This token is signed and contains the user's ID, email, and role. Every protected API call must include this token in the Authorization header. Without it, the gateway returns a 401 Unauthorized error.

---

### SCREEN: Run the login command:
```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@swift.com","password":"password123"}' | jq .
```

**SAY:**

> "Here's the login — the password is hashed with **bcrypt** in the database, never stored in plain text. The service verifies it and issues a fresh JWT token.

> This covers our **synchronous communication path**. Now [Member 3] will explain how the **asynchronous Saga pattern** works with Kafka."

---

## ====== MEMBER 3 — Saga Pattern & Multi-Protocol Adapters (3:00 – 4:30) ======

---

### SCREEN: Show the Saga Orchestrator flow diagram from README Section 1.3 (the big ASCII box showing Step 1 → Step 2 → Step 3)

**SAY:**

> "Thank you. When a customer creates an order, it needs to be validated by **three external systems** before it can be confirmed. Since these are separate services, we **cannot use a traditional database transaction**. Instead, we implement the **Saga Orchestration Pattern**.

> Our **Saga Orchestrator** acts as a central coordinator. When it receives an `order.created` event from Kafka, it starts a **3-step distributed transaction**:

---

### SCREEN: Point to Step 1 in the diagram

**SAY:**

> "**Step 1: Client Validation using SOAP/XML.** The orchestrator publishes a `saga.validate-client` event to Kafka. Our **CMS Adapter** consumes this event, builds a **SOAP XML envelope**, and sends it to the Customer Management System mock on port 4001. The CMS validates that the customer exists and is active, then the adapter parses the XML response and publishes `saga.client-validated` back to Kafka.

---

### SCREEN: Point to Step 2 in the diagram

**SAY:**

> "**Step 2: Route Optimization using REST/JSON.** The orchestrator publishes `saga.optimise-route`. Our **ROS Adapter** consumes this and makes a standard **HTTP POST request** to the Route Optimization System mock on port 4002. It calculates the optimal delivery route, distance, and estimated delivery time. The adapter publishes `saga.route-optimised` back to Kafka.

---

### SCREEN: Point to Step 3 in the diagram

**SAY:**

> "**Step 3: Warehouse Processing using Custom TCP.** The orchestrator publishes `saga.warehouse-process`. Our **WMS Adapter** opens a **raw TCP socket connection** to the Warehouse Management System mock on port 4003 and sends a **newline-delimited JSON command** over the socket. The warehouse registers the package and confirms. The adapter publishes `saga.warehouse-processed`.

---

### SCREEN: Show the "All Steps Passed → order.confirmed" and "Any Step Failed → order.failed" part

**SAY:**

> "If **all three steps succeed**, the saga emits `order.confirmed` with all the metadata — route distance, warehouse ID, estimated time. Then the Tracking Service creates a shipment, and the Driver Service auto-assigns an available driver.

> But if **any step fails**, the saga emits `order.failed` — this is the **compensation mechanism**. All services roll back their local state. This is how we maintain **data consistency across distributed services** without a global transaction.

> These three adapters demonstrate **multi-protocol integration** in a real middleware scenario — SOAP XML for legacy systems, REST JSON for modern APIs, and Custom TCP for proprietary systems — all unified through Kafka.

> Now [Member 4] will show all of this working live."

---

## ====== MEMBER 4 — Live Demo: Customer Side (4:30 – 5:45) ======

---

### SCREEN: Switch to browser Tab 1 — Client Portal (http://localhost:5173). Show the login page.

**SAY:**

> "Now let me demonstrate the complete order lifecycle live. This is our **Client Portal** built with React 19 and Vite."

---

### SCREEN: Type in login credentials and click Login
- Email: `customer1@swift.com`
- Password: `password123`

**SAY:**

> "I'm logging in as a customer. The login request goes through the API Gateway, which forwards it to the Auth Service, which validates the credentials and returns a JWT token."

---

### SCREEN: Show the Dashboard page after login. Point to the statistics cards at the top.

**SAY:**

> "This is the customer dashboard. You can see order statistics — total orders, pending, confirmed, delivered, and so on. Right now it's empty because we haven't created any orders yet."

---

### SCREEN: Click "Create Order" or navigate to the order creation page. Fill in the form:
- Pickup Address: "45 Warehouse Road, Colombo 03"
- Delivery Address: "128 Main Street, Kandy"
- Recipient Name: "Rajan Kumar"
- Recipient Phone: "+94777654321"
- Add Item: Name: "Laptop", Quantity: 1, Weight: 2.5, Price: 250000

**SAY:**

> "I'm creating a new delivery order. I enter the pickup and delivery addresses, recipient details, and add items to ship. Let me submit this order."

---

### SCREEN: Click Submit / Create Order button. Show the success confirmation.

**SAY:**

> "The order is created! Behind the scenes, five things just happened:
> 1. The API Gateway validated my JWT token
> 2. The Order Service saved the order with status PENDING
> 3. The Order Service published an `order.created` event to Kafka
> 4. The Saga Orchestrator consumed that event and started the 3-step validation
> 5. The Notification Service created a notification for me

---

### SCREEN: Navigate to the order tracking page. Click on the order just created. Wait 5–8 seconds for saga to finish. Show the tracking page with timeline and saga results.

**SAY:**

> "Let me open the tracking page. After a few seconds, we can see the saga has completed. Look at the results:
> - **CMS Validation** — customer validated via SOAP XML — check mark
> - **Route Optimization** — route calculated, showing distance and estimated time — via REST JSON — check mark
> - **Warehouse Processing** — package registered via Custom TCP — check mark
> - The order status is now **CONFIRMED**
> - A **driver has been automatically assigned** — you can see their name, vehicle number, and phone

> Everything happened asynchronously through Kafka events. Now [Member 5] will show how the driver completes this delivery."

---

## ====== MEMBER 5 — Live Demo: Driver Side + Summary (5:45 – 7:00) ======

---

### SCREEN: Switch to browser Tab 2 — Driver Portal (http://localhost:5174). Show login page.

**SAY:**

> "Now let me switch to the **Driver Portal**. This is a separate React application designed for delivery drivers."

---

### SCREEN: Login as driver
- Email: `driver1@swift.com`
- Password: `password123`

**SAY:**

> "I'm logging in as the driver who was assigned to the order we just created."

---

### SCREEN: Show Dashboard. Click on the assigned delivery to open delivery details.

**SAY:**

> "On the driver's dashboard, we can see the assigned delivery. Let me open it. You can see the full shipment details — pickup address, delivery address, items, and the current stage."

---

### SCREEN: Click the "Advance Stage" or "Mark as Picked Up" button. Show stage change to PICKED_UP.

**SAY:**

> "The driver now advances through delivery stages. First — **Picked Up**. This publishes a `shipment.stage_updated` event to Kafka. The Order Service updates the order status. The Notification Service creates a notification for the customer."

---

### SCREEN: Click "Mark as In Transit". Then click "Mark as Out for Delivery". Show each stage change on the timeline.

**SAY:**

> "Now **In Transit**... and now **Out for Delivery**. Each stage change flows through Kafka — updating the order, tracking, and notification services simultaneously."

---

### SCREEN: Click "Mark as Delivered". Enter proof of delivery text: "Handed to recipient at front desk". Submit.

**SAY:**

> "Finally, the driver marks the delivery as **completed** with proof of delivery. This publishes a `delivery.completed` event. The Order Service sets the status to DELIVERED. The Driver Service releases the driver back to AVAILABLE. And the customer receives a delivery confirmation notification."

---

### SCREEN: Switch back to Client Portal (Tab 1). Refresh the tracking page. Show the complete timeline with all stages and the DELIVERED status. Then show the Notifications page.

**SAY:**

> "Back on the Customer Portal, the customer can see the complete delivery timeline — every stage from creation to delivery — and the proof of delivery. The notifications page shows all lifecycle events.

---

### SCREEN: Can show the dashboard with updated statistics if time permits. Otherwise just face the audience.

**SAY:**

> "To summarize, in this demonstration we showed:
> - **Microservices architecture** with 13 independent services communicating through **Apache Kafka**
> - **API Gateway pattern** with JWT authentication and role-based routing
> - **Saga Orchestration pattern** coordinating distributed transactions across three external systems
> - **Multi-protocol integration** — SOAP XML, REST JSON, and Custom TCP — all unified through Kafka event streaming
> - Complete **event-driven order lifecycle** from creation to delivery, with real-time tracking and notifications

> Thank you. We're happy to take questions."

---

## EMERGENCY BACKUP — If Frontend Fails, Use Terminal

If the UI doesn't work, Member 4 and 5 can run this in terminal instead:

```bash
# Login as customer
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer1@swift.com","password":"password123"}' | jq -r '.access_token')

echo "Logged in. Token received."

# Create order
echo "Creating order..."
curl -s -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "pickupAddress":"45 Warehouse Road, Colombo 03",
    "deliveryAddress":"128 Main Street, Kandy",
    "recipientName":"Rajan Kumar",
    "recipientPhone":"+94777654321",
    "items":[{"name":"Laptop","quantity":1,"weight":2.5,"price":250000}]
  }' | jq .

# Wait for saga
echo "Waiting for saga to process (10 seconds)..."
sleep 10

# Check order status — should show CONFIRMED
echo "Order status:"
curl -s http://localhost:3000/orders/my-orders \
  -H "Authorization: Bearer $TOKEN" | jq '.[0] | {id, status, pickupAddress, deliveryAddress}'

# Get order ID and shipment
ORDER_ID=$(curl -s http://localhost:3000/orders/my-orders \
  -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')

echo "Shipment details:"
curl -s http://localhost:3000/tracking/shipments/order/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN" | jq '{id, stage, driverId, cmsValidation, routeOptimization, warehouseProcessing}'

# Get shipment ID
SHIPMENT_ID=$(curl -s http://localhost:3000/tracking/shipments/order/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN" | jq -r '.id')

# Login as driver
DRIVER_TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"driver1@swift.com","password":"password123"}' | jq -r '.access_token')

# Advance stages
echo "Driver: Picking up..."
curl -s -X PATCH http://localhost:3000/tracking/shipments/$SHIPMENT_ID/stage \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"stage":"PICKED_UP"}' | jq .stage

echo "Driver: In transit..."
curl -s -X PATCH http://localhost:3000/tracking/shipments/$SHIPMENT_ID/stage \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"stage":"IN_TRANSIT"}' | jq .stage

echo "Driver: Out for delivery..."
curl -s -X PATCH http://localhost:3000/tracking/shipments/$SHIPMENT_ID/stage \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"stage":"OUT_FOR_DELIVERY"}' | jq .stage

echo "Driver: Marking as delivered..."
curl -s -X PATCH http://localhost:3000/tracking/shipments/$SHIPMENT_ID/complete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"proofOfDelivery":"Handed to recipient at front desk"}' | jq .stage

# Final check
echo "Final order status:"
curl -s http://localhost:3000/orders/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN" | jq '{id, status}'

echo "Customer notifications:"
curl -s http://localhost:3000/notifications/my-notifications \
  -H "Authorization: Bearer $TOKEN" | jq '.[].message'
```

---

## Tips

1. **Practice 3 times** as a group with a timer
2. **Pre-register accounts** before demo — don't waste demo time on this
3. **Pre-open all browser tabs** — Client Portal, Driver Portal, VS Code
4. **Each member stands up** when it's their turn — gives a professional feel
5. **If saga takes a few seconds**, say: "The saga is processing the 3 validation steps through Kafka right now..."
6. **Don't panic if something is slow** — explain what's happening while waiting
7. **Member 4 should practice the UI flow** the most — it's the highlight
