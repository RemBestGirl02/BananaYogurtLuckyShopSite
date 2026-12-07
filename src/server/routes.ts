import crypto from 'node:crypto';
import express, { type Router } from 'express';
import { calculateOrderQuote, formatCurrency } from '../shared/pricing';
import type { CartItemInput, OrderStatus } from '../shared/types';
import {
  claimInitialAdminPasscode,
  getAdminAuthMode,
  issueAdminToken,
  requireAdminAuth,
  verifyAdminPasscode,
} from './auth';
import {
  createOrderRecord,
  getAllBeads,
  getAllOrders,
  getAllProductOptions,
  getAllProducts,
  getOrderByNumber,
  getStoreSettings,
  markOrderMaterialsReceived,
  updateBead,
  updateOrderStatus,
  updateProduct,
  updateProductOption,
  updateStoreSettings,
} from './db';

const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  'Awaiting Customer Materials',
  'In Production',
  'Ready to Ship',
  'Shipped',
  'Completed',
  'Cancelled',
];

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function createApiRouter(): Router {
  const router = express.Router();

  // Public storefront catalog & settings
  router.get('/storefront', (_req, res) => {
    res.json({
      settings: getStoreSettings(),
      products: getAllProducts(),
      options: getAllProductOptions(),
      beads: getAllBeads(),
    });
  });

  // Authoritative server-side quote calculation
  router.post('/quote', (req, res) => {
    const body = req.body as { items?: unknown };
    if (!body || !Array.isArray(body.items)) {
      res.status(400).json({ error: 'Items array is required.' });
      return;
    }

    const items = body.items as CartItemInput[];
    const quote = calculateOrderQuote({
      items,
      settings: getStoreSettings(),
      products: getAllProducts(),
      options: getAllProductOptions(),
      beads: getAllBeads(),
    });

    res.json({ quote });
  });

  // Guest checkout: validates configuration & prices on server, accepts order, stores in DB
  router.post('/orders', (req, res) => {
    const body = req.body as {
      customerName?: unknown;
      customerEmail?: unknown;
      customerPhone?: unknown;
      shippingAddress?: unknown;
      notes?: unknown;
      paymentMethod?: unknown;
      items?: unknown;
    };

    const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
    const customerEmail = typeof body?.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const customerPhone = typeof body?.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const shippingAddress = typeof body?.shippingAddress === 'string' ? body.shippingAddress.trim() : '';
    const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 600) : '';
    const paymentMethod =
      typeof body?.paymentMethod === 'string' && body.paymentMethod.trim()
        ? body.paymentMethod.trim().slice(0, 60)
        : 'Online Checkout Foundation (Test Mode)';

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(customerEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address for your order confirmation.' });
      return;
    }
    if (!customerPhone || customerPhone.length < 6) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp contact number.' });
      return;
    }
    if (!shippingAddress || shippingAddress.length < 8) {
      res.status(400).json({ error: 'Please enter your complete shipping address.' });
      return;
    }
    if (!Array.isArray(body?.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Your bag is empty.' });
      return;
    }

    const settings = getStoreSettings();
    const quote = calculateOrderQuote({
      items: body.items as CartItemInput[],
      settings,
      products: getAllProducts(),
      options: getAllProductOptions(),
      beads: getAllBeads(),
    });

    if (quote.salesPaused) {
      res.status(409).json({
        error: quote.pauseMessage || 'Sales are currently paused by the shop administrator.',
        quote,
      });
      return;
    }

    if (!quote.canCheckout) {
      res.status(409).json({
        error: 'One or more items in your bag contain an unavailable option. Your selections have been preserved—please review and update them before checking out.',
        quote,
      });
      return;
    }

    const paymentReference = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const order = createOrderRecord({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      notes,
      status: quote.initialStatus,
      requiresCustomerMaterials: quote.requiresCustomerMaterials,
      requiredMaterials: quote.requiredMaterials,
      leadTimeDays: quote.maxLeadTimeDays,
      subtotalCents: quote.subtotalCents,
      shippingCents: quote.shippingCents,
      totalCents: quote.totalCents,
      paymentMethod,
      paymentReference,
      buildEmailBody: (orderNumber, createdAt, _productionStartedAt, estimatedCompletionAt) => {
        const lines: string[] = [
          `Subject: Order Confirmed — ${orderNumber} | Banana Yogurt Lucky Shop`,
          `To: ${customerEmail}`,
          `Date: ${new Date(createdAt).toUTCString()}`,
          '',
          `Hello ${customerName},`,
          '',
          `Thank you for your custom order with Banana Yogurt Lucky Shop.`,
          `Order Number: ${orderNumber}`,
          `Order Status: ${quote.initialStatus}`,
          `Payment Reference: ${paymentReference} (${paymentMethod})`,
          '',
          'Custom Pieces Ordered:',
          ...quote.items.map(
            (item, i) =>
              `  ${i + 1}. ${item.productName} (Qty ${item.quantity}) — ${formatCurrency(item.lineTotalCents, settings.currency)}\n     Configuration: ${item.summaryText}\n     Lead Time: ${item.leadTimeDays} days`
          ),
          '',
          `Subtotal: ${formatCurrency(quote.subtotalCents, settings.currency)}`,
          `Shipping: ${formatCurrency(quote.shippingCents, settings.currency)}`,
          `Total Paid: ${formatCurrency(quote.totalCents, settings.currency)}`,
          '',
        ];

        if (quote.requiresCustomerMaterials) {
          lines.push(
            `IMPORTANT — CUSTOMER MATERIALS REQUIRED (${quote.requiredMaterials.join(', ')}):`,
            `Your order is currently "Awaiting Customer Materials". Your ${quote.maxLeadTimeDays}-day production countdown will begin once your materials arrive at our studio.`,
            `Please label a small sealed pouch with your Order Number (${orderNumber}) and mail or coordinate drop-off via WhatsApp.`,
            ''
          );
        } else if (estimatedCompletionAt) {
          lines.push(
            `Production Status: Your piece has entered crafting immediately (${quote.maxLeadTimeDays}-day lead time).`,
            `Estimated Completion: ${new Date(estimatedCompletionAt).toDateString()}`,
            ''
          );
        }

        lines.push(
          `Questions? Reply to ${settings.shopEmail} or message us on WhatsApp referencing ${orderNumber}.`,
          '',
          'With care,',
          'Banana Yogurt Lucky Shop'
        );

        return lines.join('\n');
      },
      items: quote.items.map((qi, idx) => {
        const raw = (body.items as CartItemInput[])[idx];
        return {
          productSlug: qi.productSlug,
          productName: qi.productName,
          quantity: qi.quantity,
          unitPriceCents: qi.unitPriceCents,
          lineTotalCents: qi.lineTotalCents,
          leadTimeDays: qi.leadTimeDays,
          requiresMaterials: qi.requiresCustomerMaterials,
          requiredMaterials: qi.requiredMaterials,
          config: raw.config,
          summaryText: qi.summaryText,
        };
      }),
    });

    res.status(201).json({ order });
  });

  // Guest order receipt lookup (requires matching email to prevent enumeration)
  router.get('/orders/:orderNumber', (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    if (!orderNumber || !email) {
      res.status(400).json({ error: 'Order number and customer email are required.' });
      return;
    }
    const order = getOrderByNumber(orderNumber);
    if (!order || order.customerEmail.toLowerCase() !== email) {
      res.status(404).json({ error: 'Order not found for that order number and email.' });
      return;
    }
    res.json({ order });
  });

  // Admin Authentication routes
  router.get('/admin/auth-status', (_req, res) => {
    res.json(getAdminAuthMode());
  });

  router.post('/admin/claim', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const result = claimInitialAdminPasscode(passcode);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  router.post('/admin/login', (req, res) => {
    const mode = getAdminAuthMode();
    if (mode.requiresSetup) {
      res.status(400).json({ error: 'Initial admin passcode must be claimed first.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Incorrect administrator passcode.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  // Protected Admin routes
  router.get('/admin/overview', requireAdminAuth, (_req, res) => {
    res.json({
      settings: getStoreSettings(),
      products: getAllProducts(),
      options: getAllProductOptions(),
      beads: getAllBeads(),
      orders: getAllOrders(),
    });
  });

  router.patch('/admin/settings', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const updated = updateStoreSettings({
      salesPaused: typeof body.salesPaused === 'boolean' ? body.salesPaused : undefined,
      pauseMessage: typeof body.pauseMessage === 'string' ? body.pauseMessage : undefined,
      whatsappNumber: typeof body.whatsappNumber === 'string' ? body.whatsappNumber : undefined,
      shopEmail: typeof body.shopEmail === 'string' ? body.shopEmail : undefined,
      standardLeadTimeDays:
        typeof body.standardLeadTimeDays === 'number' ? body.standardLeadTimeDays : undefined,
      shippingCents: typeof body.shippingCents === 'number' ? body.shippingCents : undefined,
    });
    res.json({ settings: updated });
  });

  router.patch('/admin/products/:slug', requireAdminAuth, (req, res) => {
    const slug = String(req.params.slug);
    const body = req.body as Record<string, unknown>;
    const updated = updateProduct(slug, {
      enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
      basePriceCents: typeof body.basePriceCents === 'number' ? body.basePriceCents : undefined,
      isPlaceholderPrice:
        typeof body.isPlaceholderPrice === 'boolean' ? body.isPlaceholderPrice : undefined,
      name: typeof body.name === 'string' ? body.name : undefined,
      subtitle: typeof body.subtitle === 'string' ? body.subtitle : undefined,
      description: typeof body.description === 'string' ? body.description : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  router.patch('/admin/options/:id', requireAdminAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid option ID.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const updated = updateProductOption(id, {
      enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
      priceDeltaCents: typeof body.priceDeltaCents === 'number' ? body.priceDeltaCents : undefined,
      isPlaceholderPrice:
        typeof body.isPlaceholderPrice === 'boolean' ? body.isPlaceholderPrice : undefined,
      label: typeof body.label === 'string' ? body.label : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Option not found.' });
      return;
    }
    res.json({ option: updated });
  });

  router.patch('/admin/beads/:id', requireAdminAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid bead ID.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const updated = updateBead(id, {
      enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
      priceCents: typeof body.priceCents === 'number' ? body.priceCents : undefined,
      isPlaceholderPrice:
        typeof body.isPlaceholderPrice === 'boolean' ? body.isPlaceholderPrice : undefined,
      name: typeof body.name === 'string' ? body.name : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Bead not found.' });
      return;
    }
    res.json({ bead: updated });
  });

  router.post('/admin/orders/:orderNumber/materials-received', requireAdminAuth, (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const updated = markOrderMaterialsReceived(orderNumber);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  router.patch('/admin/orders/:orderNumber/status', requireAdminAuth, (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const status = req.body?.status as OrderStatus;
    if (!ALLOWED_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const updated = updateOrderStatus(orderNumber, status);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  return router;
}
