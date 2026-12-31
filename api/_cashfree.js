const crypto = require('crypto');

const PRODUCT_TITLE = 'CapCut Creator Resource Vault PDF';
const PRODUCT_PRICE_INR = 1;
const PRODUCT_CURRENCY = 'INR';
const DEFAULT_API_VERSION = '2025-01-01';

function getCashfreeConfig() {
  const appId = (process.env.CASHFREE_APP_ID || process.env.CASHFREE_CLIENT_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || process.env.CASHFREE_CLIENT_SECRET || '').trim();
  const explicitEnv = (process.env.CASHFREE_ENV || '').trim().toLowerCase();

  let mode = 'production';
  if (explicitEnv === 'sandbox' || explicitEnv === 'test') {
    mode = 'sandbox';
  } else if (explicitEnv === 'production' || explicitEnv === 'prod' || explicitEnv === 'live') {
    mode = 'production';
  } else if (appId.toUpperCase().startsWith('TEST')) {
    mode = 'sandbox';
  }

  const baseUrl =
    mode === 'sandbox'
      ? 'https://sandbox.cashfree.com/pg/orders'
      : 'https://api.cashfree.com/pg/orders';

  const apiVersion = (process.env.CASHFREE_API_VERSION || DEFAULT_API_VERSION).trim();

  return {
    appId,
    secretKey,
    mode,
    baseUrl,
    apiVersion,
    configured: Boolean(appId && secretKey),
  };
}

function resolveRequestOrigin(req) {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = typeof forwardedProto === 'string' ? forwardedProto.split(',')[0].trim() : '';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:5173';
  const resolvedProto = proto || (String(host).startsWith('localhost') || String(host).startsWith('127.0.0.1') ? 'http' : 'https');
  return `${resolvedProto}://${host}`;
}

function resolveEffectiveOrigin(origin, mode) {
  let effectiveOrigin = origin;
  if (mode === 'production' && !/^https:\/\//i.test(effectiveOrigin)) {
    effectiveOrigin = (process.env.CASHFREE_RETURN_BASE_URL || 'https://digeetroo.vercel.app').replace(/\/+$/, '');
  }
  return effectiveOrigin;
}

function resolveReturnUrl(origin, downloadPath, mode) {
  const effectiveOrigin = resolveEffectiveOrigin(origin, mode);
  if (downloadPath === 'download.html') {
    return `${effectiveOrigin}/download.html?order_id={order_id}`;
  }
  return `${effectiveOrigin}/video-editing-download?order_id={order_id}`;
}

function resolveNotifyUrl(origin, mode) {
  const effectiveOrigin = resolveEffectiveOrigin(origin, mode);
  return /^https:\/\//i.test(effectiveOrigin) ? `${effectiveOrigin}/api/cashfree/webhook` : undefined;
}

function sanitizeCustomerInput(body) {
  const name = String(body?.name || '').trim().slice(0, 100);
  const email = String(body?.email || '').trim().slice(0, 150);
  const phone = String(body?.phone || '').replace(/\D/g, '').slice(0, 10);

  if (name.length < 2) {
    return { error: 'Please enter at least 2 characters for your full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    return { error: 'Please enter a valid 10-digit Indian mobile number.' };
  }

  return { name, email, phone };
}

function buildMissingEnvResult(cfg, extra = {}) {
  const missing = [];
  if (!cfg.appId) missing.push('CASHFREE_APP_ID');
  if (!cfg.secretKey) missing.push('CASHFREE_SECRET_KEY');
  return Object.assign(
    {
      ok: false,
      status: 503,
      code: 'CASHFREE_NOT_CONFIGURED',
      missing,
      error: `Missing server environment variable(s): ${missing.join(', ')}. Please verify them in Vercel Project Settings -> Environment Variables and redeploy.`,
    },
    extra
  );
}

async function createCashfreeOrder({ name, email, phone, origin, downloadPath }) {
  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    return buildMissingEnvResult(cfg);
  }

  const orderId = `DG_VE_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const payload = {
    order_id: orderId,
    order_amount: PRODUCT_PRICE_INR,
    order_currency: PRODUCT_CURRENCY,
    customer_details: {
      customer_id: `cust_${phone}`,
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
    },
    order_meta: {
      return_url: resolveReturnUrl(origin, downloadPath, cfg.mode),
      notify_url: resolveNotifyUrl(origin, cfg.mode),
    },
    order_note: PRODUCT_TITLE,
  };

  const response = await fetch(cfg.baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': cfg.apiVersion,
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.payment_session_id) {
    return {
      ok: false,
      status: response.status >= 400 && response.status < 500 ? response.status : 502,
      code: data.code || 'CASHFREE_ORDER_FAILED',
      error: data.message || 'Unable to create Cashfree payment order. Please verify your Cashfree credentials.',
    };
  }

  return {
    ok: true,
    status: 200,
    order_id: data.order_id,
    payment_session_id: data.payment_session_id,
    order_status: data.order_status,
    cashfree_mode: cfg.mode,
    amount: PRODUCT_PRICE_INR,
    currency: PRODUCT_CURRENCY,
  };
}

async function verifyCashfreeOrder(orderId) {
  const cleanOrderId = String(orderId || '').trim();
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(cleanOrderId)) {
    return { ok: false, status: 400, paid: false, error: 'Invalid Cashfree order_id.' };
  }

  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    return buildMissingEnvResult(cfg, { paid: false });
  }

  const response = await fetch(`${cfg.baseUrl}/${encodeURIComponent(cleanOrderId)}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': cfg.apiVersion,
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status === 404 ? 404 : 502,
      paid: false,
      error: data.message || 'Unable to verify order status with Cashfree.',
    };
  }

  const orderStatus = String(data.order_status || '').toUpperCase();
  const paid = orderStatus === 'PAID' && Number(data.order_amount) >= PRODUCT_PRICE_INR;

  return {
    ok: true,
    status: 200,
    paid,
    order_id: data.order_id,
    order_status: orderStatus,
    order_amount: data.order_amount,
    customer_details: {
      customer_name: data.customer_details?.customer_name || '',
      customer_email: data.customer_details?.customer_email || '',
      customer_phone: data.customer_details?.customer_phone || '',
    },
  };
}

function applyCorsHeaders(req, res) {
  const origin = req.headers?.origin || '';
  if (
    origin === 'null' ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = {
  applyCorsHeaders,
  createCashfreeOrder,
  verifyCashfreeOrder,
  sanitizeCustomerInput,
  resolveRequestOrigin,
};
