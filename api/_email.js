const OWNER_NOTIFY_EMAIL = (process.env.ORDER_NOTIFY_EMAIL || 'digeetrodigitalsolution25@gmail.com').trim();
const sentOrderIds = new Set();

function formatIstTimestamp(date = new Date()) {
  try {
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' IST';
  } catch {
    return date.toISOString();
  }
}

async function sendPaidOrderEmail({
  order_id,
  order_amount,
  customer_name,
  customer_email,
  customer_phone,
  sourceOrigin,
}) {
  if (!order_id) return { sent: false, provider: 'none', error: 'Missing order_id' };
  if (sentOrderIds.has(order_id)) {
    return { sent: true, alreadySent: true, provider: 'deduped' };
  }

  const paidAt = formatIstTimestamp();
  const amountText = `₹${Number(order_amount) || 1}`;
  const safeName = customer_name || 'Creator';
  const safeEmail = customer_email || 'Not provided';
  const safePhone = customer_phone || 'Not provided';
  const subject = `New Paid Order (${amountText}) — ${safeName} | CapCut Creator Resource Vault PDF`;

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fromAddr = (process.env.RESEND_FROM_EMAIL || 'Digeetro Orders <onboarding@resend.dev>').trim();
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [OWNER_NOTIFY_EMAIL],
          reply_to: safeEmail !== 'Not provided' ? safeEmail : undefined,
          subject,
          text: [
            'New Paid Order Received on Digeetro!',
            '',
            'Product: CapCut Creator Resource Vault PDF',
            `Amount Paid: ${amountText} (PAID)`,
            `Order ID: ${order_id}`,
            `Customer Name: ${safeName}`,
            `Customer Email: ${safeEmail}`,
            `Mobile Number: ${safePhone}`,
            `Time: ${paidAt}`,
          ].join('\n'),
        }),
      });
      if (res.ok) {
        sentOrderIds.add(order_id);
        return { sent: true, provider: 'resend' };
      }
    } catch {}
  }

  const web3Key = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3Key) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          subject,
          from_name: 'Digeetro Payments',
          replyto: safeEmail !== 'Not provided' ? safeEmail : undefined,
          name: safeName,
          email: safeEmail,
          phone: safePhone,
          order_id,
          product: 'CapCut Creator Resource Vault PDF',
          amount_paid: amountText,
          status: 'PAID',
          paid_at: paidAt,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        sentOrderIds.add(order_id);
        return { sent: true, provider: 'web3forms' };
      }
    } catch {}
  }

  // Zero-config HTTPS FormSubmit delivery to digeetrodigitalsolution25@gmail.com
  try {
    const refererOrigin =
      sourceOrigin && /^https?:\/\//i.test(sourceOrigin) && !sourceOrigin.includes('localhost')
        ? sourceOrigin
        : 'https://digeetroo.vercel.app';

    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(OWNER_NOTIFY_EMAIL)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: refererOrigin,
        Referer: `${refererOrigin}/video-editing-download`,
      },
      body: JSON.stringify({
        _subject: subject,
        _template: 'table',
        _captcha: 'false',
        _replyto: safeEmail !== 'Not provided' ? safeEmail : OWNER_NOTIFY_EMAIL,
        Product: 'CapCut Creator Resource Vault PDF',
        Amount: amountText,
        Payment_Status: 'PAID',
        Order_ID: order_id,
        Customer_Name: safeName,
        Customer_Email: safeEmail,
        Mobile_Number: safePhone,
        Paid_At: paidAt,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (res.ok && (json.success === 'true' || json.success === true)) {
      sentOrderIds.add(order_id);
      return { sent: true, provider: 'formsubmit' };
    }
    return {
      sent: false,
      provider: 'formsubmit',
      error: json.message || `FormSubmit returned HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      sent: false,
      provider: 'formsubmit',
      error: err?.message || 'Unable to send notification email',
    };
  }
}

module.exports = {
  OWNER_NOTIFY_EMAIL,
  sendPaidOrderEmail,
};
