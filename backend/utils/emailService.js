const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('[Email] SMTP not configured. Email features are disabled.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

/**
 * Send an email. Returns true if sent, false if skipped.
 */
async function sendEmail({ to, subject, html, text }) {
  const transport = getTransporter();
  if (!transport) {
    console.log(`[Email] Skipped (SMTP not configured): To=${to}, Subject=${subject}`);
    return false;
  }

  try {
    await transport.sendMail({
      from: `"TransitOps" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text,
    });
    console.log(`[Email] Sent to ${to}: ${subject}`);
    return true;
  } catch (err) {
    console.error(`[Email] Failed to send to ${to}:`, err.message);
    return false;
  }
}

/**
 * Send license expiry warning to safety officers
 */
async function sendLicenseExpiryAlert(drivers, safetyOfficers) {
  if (drivers.length === 0 || safetyOfficers.length === 0) return;

  const driverList = drivers
    .map(d => `- ${d.name} — License: ${d.license_number} — Expires: ${d.license_expiry_date}`)
    .join('\n');

  const html = `
    <h2>⚠️ License Expiry Warning</h2>
    <p>The following driver(s) have licenses expiring soon:</p>
    <pre>${driverList}</pre>
    <p>Please take appropriate action.</p>
    <hr>
    <p><small>This is an automated alert from TransitOps.</small></p>
  `;

  const to = safetyOfficers.map(o => o.email).join(', ');
  await sendEmail({
    to,
    subject: `TransitOps Alert: ${drivers.length} Driver License(s) Expiring Soon`,
    html,
    text: `License Expiry Warning:\n${driverList}`,
  });
}

module.exports = { sendEmail, sendLicenseExpiryAlert };
