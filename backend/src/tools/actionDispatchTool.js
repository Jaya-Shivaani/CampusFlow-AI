import nodemailer from 'nodemailer';

let etherealTransporter = null;

async function getTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    return {
      mode: 'smtp',
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
    };
  }

  // Real SMTP transaction via Ethereal test relay when custom SMTP credentials are not set
  if (!etherealTransporter) {
    const testAccount = await nodemailer.createTestAccount();
    etherealTransporter = {
      mode: 'ethereal_smtp',
      from: `"CampusFlow AI Agent" <${testAccount.user}>`,
      transporter: nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      }),
    };
  }

  return etherealTransporter;
}

export async function sendRealEmailTool({ to, subject, body }) {
  if (!to || !subject || !body) {
    throw new Error('Cannot send email: missing recipient, subject, or body.');
  }

  const { mode, from, transporter } = await getTransporter();
  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text: body,
  });

  const previewUrl =
    mode === 'ethereal_smtp' ? nodemailer.getTestMessageUrl(info) || '' : '';

  return {
    delivered: true,
    transportMode: mode,
    to,
    messageId: info.messageId,
    previewUrl,
    sentAt: new Date().toISOString(),
  };
}

export async function dispatchWebhookTool({ event, channel, payload }) {
  const webhookUrl = process.env.WEBHOOK_URL;
  if (!webhookUrl) {
    return {
      dispatched: false,
      channel,
      reason: 'WEBHOOK_URL not configured',
    };
  }

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'CampusFlow AI',
      event,
      channel,
      timestamp: new Date().toISOString(),
      payload,
    }),
  });

  return {
    dispatched: res.ok,
    statusCode: res.status,
    channel,
  };
}
