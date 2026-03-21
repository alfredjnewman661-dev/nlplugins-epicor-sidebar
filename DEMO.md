# Epicor Sidebar — Demo Walkthrough

## What It Does
Displays Epicor ERP customer information directly in the Chatwoot conversation sidebar by automatically looking up customers by email or phone number. Support agents can instantly access customer records, open orders, recent invoices, AR aging, and credit status without switching between Chatwoot and Epicor ERP systems.

## Key Features
• Automatic customer lookup by email or phone from conversation contact
• Complete customer profile with name, address, credit status, payment terms, and territory
• Real-time open orders display with order numbers, status, ship dates, and totals
• Recent invoice history with invoice numbers, dates, amounts, and aging details
• AR balance summary with current balance and 30/60/90-day aging breakdown
• Quick links to jump directly to Epicor web screens for detailed management
• Seamless iframe integration that loads directly in Chatwoot sidebar

## How It Works
1. Customer contacts support through Chatwoot with their registered email address
2. Chatwoot loads the Epicor Sidebar dashboard app in the conversation sidebar
3. Dashboard automatically extracts the email parameter from the conversation contact
4. Plugin queries Epicor REST API v2 to search for customer by email/phone
5. If customer found, displays comprehensive profile with all relevant ERP data
6. Support agent reviews customer information including credit status and order history
7. Agent can click quick links to access specific Epicor screens for detailed operations
8. Real-time data ensures agents always see current customer status and obligations

## Technical Details
- Platform: Chatwoot (dashboard app integration) + Epicor ERP 10.2+
- Language: Node.js with Express.js framework
- Deployment: Docker (docker-compose up)
- Configuration: Environment variables (.env)

## Screenshots / Demo Flow
**Chatwoot Settings**: Dashboard Apps configuration page showing Epicor Customer integration setup with sidebar URL containing contact email parameter.

**Customer Lookup**: Active Chatwoot conversation with Epicor sidebar loading, showing customer search in progress with email address being matched.

**Customer Profile**: Complete customer information display showing customer name, billing/shipping addresses, credit limit, payment terms, and assigned territory.

**Credit Status**: Credit information section displaying current balance, credit limit, available credit, and payment terms with color-coded status indicators.

**Open Orders View**: Order history section showing current open orders with order numbers, order dates, requested ship dates, order status, and order totals.

**Invoice History**: Recent invoices display showing invoice numbers, invoice dates, due dates, invoice amounts, and aging information (current/30/60/90 days).

**AR Aging Summary**: Accounts receivable breakdown showing total balance distributed across aging buckets with visual charts for outstanding amounts.

**Customer Not Found**: Error state showing "Customer not found" message with option to search by different contact information or create new customer in Epicor.

**Quick Actions**: Direct link integration showing clickable buttons that open specific Epicor web screens for order entry, customer maintenance, or payment processing in new browser tabs.