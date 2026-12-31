const {
  applyCorsHeaders,
  createCashfreeOrder,
  sanitizeCustomerInput,
  resolveRequestOrigin,
} = require('../_cashfree');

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
      if (raw.length > 32 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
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
    return sendJson(res, 400, { ok: false, error: err.message || 'Invalid JSON body' });
  }

  const parsed = sanitizeCustomerInput(body);
  if (parsed.error) {
    return sendJson(res, 400, { ok: false, error: parsed.error });
  }

  try {
    const origin = resolveRequestOrigin(req);
    const result = await createCashfreeOrder({
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      origin,
      downloadPath: String(body?.downloadPath || ''),
    });
    return sendJson(res, result.status, result);
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      error: 'Network error while communicating with Cashfree server.',
    });
  }
};
