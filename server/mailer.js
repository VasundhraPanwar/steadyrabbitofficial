const HR_EMAIL = 'hr@steadyrabbit.in';

/**
 * Send or dispatch an HR notification email to hr@steadyrabbit.in
 * Uses optional SMTP environment variables via dynamic nodemailer import if present,
 * and always returns structured status so db.logHrEmail persists the record.
 */
export async function sendHrNotificationEmail({ eventType, employeeId, employeeName, subject, body, triggeredBy }) {
  let smtpSent = false;
  let smtpError = null;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 587);

  if (host && user && pass) {
    try {
      const nodemailerMod = await import('nodemailer');
      const nodemailer = nodemailerMod.default || nodemailerMod;
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || user,
        to: HR_EMAIL,
        subject,
        text: body
      });
      smtpSent = true;
    } catch (err) {
      smtpError = err?.message || 'SMTP dispatch failed';
    }
  } else {
    smtpError = 'SMTP credentials not configured; queued & logged in HR Notification Outbox';
  }

  console.log(`\n📧 [HR MAIL -> ${HR_EMAIL}] ${subject}\n${body}\n`);

  return {
    to: HR_EMAIL,
    eventType,
    employeeId,
    employeeName,
    subject,
    body,
    triggeredBy,
    smtpSent,
    smtpError
  };
}
