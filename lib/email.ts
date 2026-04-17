import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from }: SendEmailOptions) {
  const fromAddress = from || process.env.SMTP_FROM || "noreply@zivowan.com";
  try {
    await transporter.sendMail({
      from: `"Zivowan" <${fromAddress}>`,
      to,
      subject,
      html: wrapInTemplate(subject, html),
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
}

function wrapInTemplate(subject: string, content: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F5F0E8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
  <div style="text-align:center;margin-bottom:30px;">
    <h1 style="color:#1A3A2A;font-size:28px;margin:0;">Zivowan</h1>
  </div>
  <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
    ${content}
  </div>
  <div style="text-align:center;margin-top:30px;color:#666;font-size:13px;">
    <p>&copy; ${new Date().getFullYear()} Zivowan. All rights reserved.</p>
    <p><a href="{{{unsubscribe_url}}}" style="color:#666;">Unsubscribe</a></p>
  </div>
</div>
</body>
</html>`;
}

export async function sendWelcomeEmail(email: string, name?: string) {
  await sendEmail({
    to: email,
    subject: "Welcome to Zivowan!",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Welcome${name ? `, ${name}` : ""}!</h2>
      <p style="color:#333;line-height:1.6;">Thank you for joining Zivowan. Discover therapy worksheets, CBT tools, meditation guides, and mental health resources curated for professionals and individuals.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/shop" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Browse Products</a>
      </div>
    `,
  });
}

export async function sendOrderConfirmation(email: string, orderId: string, total: number) {
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(total / 100);
  await sendEmail({
    to: email,
    subject: `Order Confirmed - ${orderId}`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Order Confirmed!</h2>
      <p style="color:#333;line-height:1.6;">Your order <strong>${orderId}</strong> for <strong>${formatted}</strong> has been confirmed.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/orders/${orderId}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Order & Downloads</a>
      </div>
    `,
  });
}

export async function sendSellerApprovedEmail(email: string, onboardingUrl: string) {
  await sendEmail({
    to: email,
    subject: "Your Seller Application has been Approved!",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">You're Approved!</h2>
      <p style="color:#333;line-height:1.6;">Congratulations! Your seller application on Zivowan has been approved. Complete your payment setup to start selling.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${onboardingUrl}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Set Up Payments</a>
      </div>
    `,
  });
}

export async function sendNewsletterConfirmation(email: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/api/newsletter/confirm/${token}`;
  await sendEmail({
    to: email,
    subject: "Confirm your Zivowan newsletter subscription",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Confirm Your Subscription</h2>
      <p style="color:#333;line-height:1.6;">Please confirm your email to receive mental health resources, new product alerts, and professional insights from Zivowan.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${url}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Confirm Subscription</a>
      </div>
    `,
  });
}

export async function sendDunningEmail(email: string) {
  await sendEmail({
    to: email,
    subject: "Payment Failed - Action Required",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Payment Issue</h2>
      <p style="color:#333;line-height:1.6;">We were unable to process your membership payment. Please update your payment method to avoid losing access to member-only content.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/membership" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Update Payment</a>
      </div>
    `,
  });
}
