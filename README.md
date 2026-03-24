> **💰 [$79 — Buy Now](https://nlplugins.lemonsqueezy.com/checkout/buy/d6b00b5f-6855-40b1-95be-07793b785389)** | **[Learn More](https://nlplugins.com/plugins/epicor-erp-sidebar.html)** | **[All NL Plugins](https://nlplugins.com)**
> 
> One-time purchase · Source code included · 14-day money-back guarantee · [Terms](https://nlplugins.com/terms.html)

---

# Chatwoot Epicor ERP Sidebar Integration

A dashboard app for Chatwoot that displays Epicor ERP customer information directly in the conversation sidebar.

## Features

- **Customer Lookup** - Match conversation email/phone to Epicor CustID
- **Customer Info** - Name, address, credit status, terms, territory
- **Open Orders** - Order number, status, ship date, total
- **Recent Invoices** - Invoice number, date, amount, aging
- **AR Balance** - Current, 30/60/90 day aging
- **Quick Links** - Jump to Epicor screens (if web-enabled)

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Chatwoot      │────▶│  Epicor Sidebar  │────▶│  Epicor     │
│   (iframe)      │     │  (Node.js API)   │     │  REST API   │
└─────────────────┘     └──────────────────┘     └─────────────┘
```

## Tech Stack

- **Backend:** Node.js + Express
- **Frontend:** Vanilla HTML/CSS/JS (iframe-friendly)
- **API:** Epicor REST API v2
- **Auth:** Epicor API key or OAuth (configurable)

## Setup

### 1. Prerequisites
- Node.js 18+
- Epicor 10.2+ with REST API enabled
- Chatwoot instance

### 2. Configuration

Copy `.env.example` to `.env` and fill in:

```bash
# Epicor Configuration
EPICOR_BASE_URL=https://your-epicor-server/api/v2
EPICOR_API_KEY=your-api-key
EPICOR_COMPANY=your-company-id

# Server Configuration
PORT=3003
```

### 3. Install & Run

```bash
npm install
npm start
```

### 4. Configure Chatwoot Dashboard App

1. Go to Chatwoot Settings → Integrations → Dashboard Apps
2. Add new app:
   - Name: Epicor Customer
   - URL: `http://your-server:3003/dashboard?email={{contact.email}}`
   - Position: Conversation sidebar

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /dashboard` | Dashboard app HTML (iframe) |
| `GET /api/customer?email=X` | Lookup customer by email |
| `GET /api/customer/:custId/orders` | Get open orders |
| `GET /api/customer/:custId/invoices` | Get recent invoices |
| `GET /api/customer/:custId/ar` | Get AR aging |

## Development

```bash
npm run dev  # Start with nodemon
```

## Docker

```bash
docker build -t chatwoot-epicor-sidebar .
docker run -p 3003:3003 --env-file .env chatwoot-epicor-sidebar
```

## License

MIT
