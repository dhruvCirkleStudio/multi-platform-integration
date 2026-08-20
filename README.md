# Production-Ready MERN WhatsApp Commerce & Automation Platform

A comprehensive, production-grade MERN (MongoDB, Express, React, Node.js) Control Plane platform integrating directly with the official **Meta WhatsApp Business Platform / WhatsApp Cloud API**.

> [!IMPORTANT]
> - **Official Cloud API Only:** Does not use WhatsApp Web automation, QR code scraping, or unofficial libraries.
> - **Zero Token Exposure:** All Meta Graph API access tokens and app secrets are stored strictly on the Express backend (encrypted at rest using AES-256) and never returned to the React frontend.
> - **Multi-Tenancy Ready:** Every database schema and query is scoped by `businessId`.

---

## Architecture & Data Flow

```
                      MERN React Control Plane (Admin / Agent Dashboard)
                                              |
                                              v
                                       Express REST API
                                              |
               +------------------------------+------------------------------+
               |                              |                              |
               v                              v                              v
            MongoDB                       WhatsApp Service               Socket.IO
        (Data Storage)                            |                          |
                                                  v                          v
                                          Meta WhatsApp API           React Real-Time Inbox
                                                  |
                                                  v
                                           Customer WhatsApp
```

### Inbound Webhook Execution Flow

```
Customer WhatsApp
       |  "Hi" / "My Orders"
       v
Meta WhatsApp Cloud API
       |  POST /api/whatsapp/webhook
       v
Webhook Controller
       |
       v
Webhook Service
       |---> Validate Signature & Webhook Verification Token
       |---> WebhookEvent Idempotency Check (Prevents duplicate processing)
       |---> Identify / Auto-Create WhatsAppCustomer
       |---> Identify / Auto-Create Conversation
       |---> Persist Inbound WhatsAppMessage (Status: RECEIVED)
       |---> Broadcast Socket.IO Event (`message:received`) to Real-Time Inbox
       |---> Execute Bot Flow Engine
                 |
                 +--> Match Triggers (Keyword or Action Node)
                 +--> Evaluate State (e.g. Expecting ORDER_ID input)
                 +--> Execute Action (e.g. GET_CUSTOMER_ORDERS, GET_ORDER_BY_ID)
                 +--> Send Interactive WhatsApp Response (Buttons / List Menu)
       v
Customer WhatsApp Device
```

---

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, Winston Logger, Swagger / OpenAPI.
- **Frontend:** React, Vite, TypeScript, Material UI (MUI), React Router v7, Redux Toolkit, Socket.IO Client.
- **WhatsApp Integration:** Meta WhatsApp Business Cloud API (`v21.0`), Graph API, Webhooks.
- **Testing:** Jest, Supertest.

---

## Features

1. **Meta WhatsApp Cloud API Provider:** Isolated provider layer (`services/whatsapp/providers/meta.provider.js`) adhering strictly to Meta Graph API specifications.
2. **Integrated Mock Provider:** Switch effortlessly between `MOCK` mode (for offline local development) and `META` mode (for live Meta Cloud API key execution).
3. **Database-Driven Bot Engine:** Dynamically configurable multi-step conversation flows with keyword matching (`hi`, `hello`, `start`, `help`), navigation overrides (`cancel`, `back`, `menu`), and action registry.
4. **Order Ownership Security:** Strict customer phone number validation when retrieving orders (prevents IDOR vulnerabilities).
5. **Automated WhatsApp Order Status Notifications:** Event-driven system listening for `ORDER_STATUS_CHANGED` events to notify customers automatically when orders transition to `CONFIRMED`, `PROCESSING`, `SHIPPED`, `OUT_FOR_DELIVERY`, or `DELIVERED`.
6. **Real-Time Socket.IO Inbox:** 3-panel chat view with live unread counts, status ticks (Sent, Delivered, Read, Failed), bot-to-human handoff toggle, agent assignment, and customer order history.
7. **Template Lifecycle Manager:** App templates vs Meta-approved templates (`DRAFT`, `SUBMITTED`, `APPROVED`), placeholder variable insertion (`{{customerName}}`, `{{orderId}}`), and live WhatsApp preview.
8. **Role-Based Access Control (RBAC):** `ADMIN` (Full control), `AGENT` (Inbox, orders, manual replies), `VIEWER` (Read-only).
9. **Audit Logging:** Logs admin actions across settings, flows, orders, and users.

---

## Environment Setup

Create `.env` inside `server/` (or at root):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/whatsapp_commerce
JWT_SECRET=super_secret_jwt_key_change_in_production_12345

WHATSAPP_PROVIDER_MODE=MOCK

META_GRAPH_API_VERSION=v21.0
META_ACCESS_TOKEN=EAAG...
META_PHONE_NUMBER_ID=10123456789
META_WABA_ID=10987654321
META_APP_ID=1122334455
META_APP_SECRET=abcdef123456
META_VERIFY_TOKEN=my_whatsapp_webhook_verify_token_secure

CLIENT_URL=http://localhost:5173
```

---

## Local Development Quickstart

### 1. Install & Seed Backend
```bash
cd server
npm install
npm run seed     # Populates Admin user (admin@example.com / Admin@123456), products & orders
npm run dev      # Starts Express server on port 5000
```

### 2. Install & Start Frontend
```bash
cd client
npm install
npm run dev      # Starts Vite React App on http://localhost:5173
```

### 3. Open Web Dashboard & API Docs
- **Dashboard:** [http://localhost:5173](http://localhost:5173) (Login: `admin@example.com` / `Admin@123456`)
- **Swagger API Documentation:** [http://localhost:5000/api/docs](http://localhost:5000/api/docs)

---

## Running Unit Tests

Run automated Jest tests for Webhook Verification, Webhook Payload Parsing, Flow Engine State Navigation, and Order Security Check:

```bash
cd server
npm test
```

---

## Meta WhatsApp Business Cloud API Integration Setup

1. **Meta Developer Console:** Create an App of type **Business** at [developers.facebook.com](https://developers.facebook.com/).
2. **Add WhatsApp Product:** Configure WhatsApp Business Account and retrieve **Phone Number ID** and **WABA ID**.
3. **Generate System User Token:** Generate a permanent System User access token with `whatsapp_business_messaging` permissions.
4. **Configure Webhook:**
   - Callback URL: `https://your-domain.com/api/whatsapp/webhook`
   - Verify Token: Match `META_VERIFY_TOKEN` (e.g. `my_whatsapp_webhook_verify_token_secure`)
   - Subscriptions: Check `messages`.
5. **Update Control Plane Settings:** Enter WABA ID, Phone Number ID, and Access Token in `/whatsapp/settings` dashboard. Toggle execution mode from `MOCK` to `META`.

---

## License
MIT License
