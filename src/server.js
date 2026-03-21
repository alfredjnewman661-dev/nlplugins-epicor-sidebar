require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { validateLicense } = require("./license");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3003;

// Epicor API configuration
const EPICOR_CONFIG = {
  baseUrl: process.env.EPICOR_BASE_URL || 'https://epicor-server/api/v2',
  apiKey: process.env.EPICOR_API_KEY,
  company: process.env.EPICOR_COMPANY || 'EPIC06'
};

// Helper: Make Epicor API request
async function epicorRequest(endpoint, method = 'GET', body = null) {
  const fetch = (await import('node-fetch')).default;
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Basic ${Buffer.from(EPICOR_CONFIG.apiKey + ':').toString('base64')}`,
    'X-Company-Id': EPICOR_CONFIG.company
  };
  
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);
  
  try {
    const response = await fetch(`${EPICOR_CONFIG.baseUrl}${endpoint}`, options);
    if (!response.ok) {
      console.error(`Epicor API error: ${response.status} ${response.statusText}`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error('Epicor API request failed:', error.message);
    return null;
  }
}

// Helper: Run BAQ query
async function runBAQ(baqId, params = {}) {
  const queryString = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return epicorRequest(`/BaqSvc/${baqId}?${queryString}`);
}

// Dashboard HTML page (iframe)
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// API: Lookup customer by email
app.get('/api/customer', async (req, res) => {
  const { email, phone } = req.query;
  
  if (!email && !phone) {
    return res.status(400).json({ error: 'Email or phone required' });
  }
  
  // Try to find customer by email first
  // Using Epicor Customer service with OData filter
  let filter = '';
  if (email) {
    filter = `EMailAddress eq '${email}'`;
  } else if (phone) {
    filter = `PhoneNum eq '${phone}'`;
  }
  
  const result = await epicorRequest(`/Erp.BO.CustomerSvc/Customers?$filter=${encodeURIComponent(filter)}&$top=1`);
  
  if (!result || !result.value || result.value.length === 0) {
    return res.json({ found: false });
  }
  
  const customer = result.value[0];
  
  res.json({
    found: true,
    customer: {
      custId: customer.CustID,
      custNum: customer.CustNum,
      name: customer.Name,
      address1: customer.Address1,
      address2: customer.Address2,
      city: customer.City,
      state: customer.State,
      zip: customer.Zip,
      country: customer.Country,
      phone: customer.PhoneNum,
      email: customer.EMailAddress,
      creditStatus: customer.CreditHold ? 'ON HOLD' : 'OK',
      creditLimit: customer.CreditLimit,
      terms: customer.TermsCode,
      territory: customer.TerritoryID,
      salesRep: customer.SalesRepCode
    }
  });
});

// API: Get open orders for customer
app.get('/api/customer/:custId/orders', async (req, res) => {
  const { custId } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  // Query open orders using OrderHed service
  const filter = `CustomerCustID eq '${custId}' and OpenOrder eq true`;
  const result = await epicorRequest(
    `/Erp.BO.SalesOrderSvc/OrderHeds?$filter=${encodeURIComponent(filter)}&$top=${limit}&$orderby=OrderDate desc`
  );
  
  if (!result || !result.value) {
    return res.json({ orders: [] });
  }
  
  const orders = result.value.map(order => ({
    orderNum: order.OrderNum,
    poNum: order.PONum,
    orderDate: order.OrderDate,
    needByDate: order.NeedByDate,
    requestDate: order.RequestDate,
    total: order.DocOrderAmt,
    status: order.OpenOrder ? 'Open' : 'Closed',
    shipVia: order.ShipViaCode
  }));
  
  res.json({ orders });
});

// API: Get recent invoices for customer
app.get('/api/customer/:custId/invoices', async (req, res) => {
  const { custId } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  // Query invoices using InvcHead service
  const filter = `CustomerCustID eq '${custId}'`;
  const result = await epicorRequest(
    `/Erp.BO.ARInvoiceSvc/InvcHeads?$filter=${encodeURIComponent(filter)}&$top=${limit}&$orderby=InvoiceDate desc`
  );
  
  if (!result || !result.value) {
    return res.json({ invoices: [] });
  }
  
  const invoices = result.value.map(inv => ({
    invoiceNum: inv.InvoiceNum,
    invoiceDate: inv.InvoiceDate,
    dueDate: inv.DueDate,
    amount: inv.DocInvoiceAmt,
    balance: inv.DocInvoiceBal,
    paid: inv.DocInvoiceBal === 0,
    aging: calculateAging(inv.DueDate)
  }));
  
  res.json({ invoices });
});

// API: Get AR aging summary for customer
app.get('/api/customer/:custId/ar', async (req, res) => {
  const { custId } = req.params;
  
  // Get all open invoices and calculate aging buckets
  const filter = `CustomerCustID eq '${custId}' and DocInvoiceBal gt 0`;
  const result = await epicorRequest(
    `/Erp.BO.ARInvoiceSvc/InvcHeads?$filter=${encodeURIComponent(filter)}`
  );
  
  const aging = {
    current: 0,
    days30: 0,
    days60: 0,
    days90: 0,
    over90: 0,
    total: 0
  };
  
  if (result && result.value) {
    const today = new Date();
    
    result.value.forEach(inv => {
      const dueDate = new Date(inv.DueDate);
      const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
      const balance = inv.DocInvoiceBal || 0;
      
      aging.total += balance;
      
      if (daysOverdue <= 0) {
        aging.current += balance;
      } else if (daysOverdue <= 30) {
        aging.days30 += balance;
      } else if (daysOverdue <= 60) {
        aging.days60 += balance;
      } else if (daysOverdue <= 90) {
        aging.days90 += balance;
      } else {
        aging.over90 += balance;
      }
    });
  }
  
  res.json({ aging });
});

// Helper: Calculate aging days from due date
function calculateAging(dueDate) {
  const due = new Date(dueDate);
  const today = new Date();
  const days = Math.floor((today - due) / (1000 * 60 * 60 * 24));
  
  if (days <= 0) return 'Current';
  if (days <= 30) return `${days}d`;
  if (days <= 60) return '30-60d';
  if (days <= 90) return '60-90d';
  return '90+d';
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', epicorConfigured: !!EPICOR_CONFIG.apiKey });
});

async function start() {
  await validateLicense(process.env.NLPLUGINS_LICENSE_KEY);
  app.listen(PORT, () => {
  console.log(`Epicor Sidebar running on port ${PORT}`);
  console.log(`Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`Epicor API: ${EPICOR_CONFIG.baseUrl}`);
});
}
start().catch(err => { console.error(err); process.exit(1); });
