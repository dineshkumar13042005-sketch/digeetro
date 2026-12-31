const { applyCorsHeaders, verifyCashfreeOrder, resolveRequestOrigin } = require('../_cashfree');
const { sendPaidOrderEmail } = require('../_email');

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  applyCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, paid: false, error: 'Method not allowed' });
  }

  let orderId = req.query?.order_id;
  if (!orderId && req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      orderId = parsed.searchParams.get('order_id');
    } catch {}
  }

  try {
    const result = await verifyCashfreeOrder(orderId);
    if (result.ok && result.paid) {
      const emailRes = await sendPaidOrderEmail({
        order_id: result.order_id,
        order_amount: result.order_amount,
        customer_name: result.customer_details?.customer_name,
        customer_email: result.customer_details?.customer_email,
        customer_phone: result.customer_details?.customer_phone,
        sourceOrigin: resolveRequestOrigin(req),
      });
      result.emailSent = Boolean(emailRes.sent);
    }
    return sendJson(res, result.status, result);
  } catch {
    return sendJson(res, 502, {
      ok: false,
      paid: false,
      error: 'Network error while verifying order with Cashfree server.',
    });
  }
};
