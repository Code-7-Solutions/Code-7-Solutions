// Vercel serverless function: receives the website enquiry form and emails it via Gmail SMTP.
// Required environment variables (Vercel > Project > Settings > Environment Variables):
//   GMAIL_USER          e.g. code7solutions.business@gmail.com
//   GMAIL_APP_PASSWORD  a 16-character Google App Password (not your normal password)
//   TO_EMAIL            optional, defaults to GMAIL_USER
const nodemailer = require('nodemailer');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, max) => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim().slice(0, max);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  // Spam trap: bots fill the hidden field. Pretend success and do nothing.
  if (b._honey) return res.status(200).json({ ok: true });

  const name = clean(b.name, 100);
  const email = clean(b.email, 120);
  const company = clean(b.company, 120) || '-';
  const service = clean(b.service, 80) || '-';
  const budget = clean(b.budget, 60) || '-';
  const timeline = clean(b.timeline, 60) || '-';
  const message = String(b.message == null ? '' : b.message).trim().slice(0, 3000);

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
    return res.status(400).json({ ok: false, error: 'invalid', message: 'Please add your name, a valid email and a short description of your project.' });
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  const rows = [['Name', name], ['Email', email], ['Company', company], ['Service', service], ['Budget', budget], ['Timeline', timeline]];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nProject description:\n${message}\n`;
  const html = '<table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif">' +
    rows.map(([k, v]) => `<tr><td style="border:1px solid #ddd;background:#FFC928"><b>${esc(k)}</b></td><td style="border:1px solid #ddd">${esc(v)}</td></tr>`).join('') +
    `</table><p style="font-family:Arial,sans-serif;white-space:pre-wrap">${esc(message)}</p>`;

  try {
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await transporter.sendMail({
      from: `"Code 7 Website" <${user}>`,
      to: process.env.TO_EMAIL || user,
      replyTo: `${name.replace(/[<>"]/g, '')} <${email}>`,
      subject: `New enquiry from ${name}: ${service}`,
      text,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact mail error:', err && err.message);
    return res.status(500).json({ ok: false, error: 'send_failed' });
  }
};
