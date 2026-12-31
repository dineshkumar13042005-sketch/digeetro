const { applyCorsHeaders, verifyCashfreeOrder, resolveRequestOrigin } = require('../_cashfree');
const { sendPaidOrderEmail } = require('../_email');

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  applyCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const orderId = body?.data?.order?.order_id || body?.order_id;
  if (!orderId) {
    return sendJson(res, 400, { ok: false, error: 'Missing order_id in webhook payload' });
  }

  try {
    const result = await verifyCashfreeOrder(orderId);
    if (!result.ok) {
      return sendJson(res, result.status, result);
    }

    let emailResult = { sent: false };
    if (result.paid) {
      emailResult = await sendPaidOrderEmail({
        order_id: result.order_id,
        order_amount: result.order_amount,
        customer_name: result.customer_details?.customer_name,
        customer_email: result.customer_details?.customer_email,
        customer_phone: result.customer_details?.customer_phone,
        sourceOrigin: resolveRequestOrigin(req),
      });
    }

    return sendJson(res, 200, {
      ok: true,
      paid: result.paid,
      order_id: result.order_id,
      emailSent: emailResult.sent,
    });
  } catch {
    return sendJson(res, 502, { ok: false, error: 'Failed to process Cashfree webhook' });
  }
};
