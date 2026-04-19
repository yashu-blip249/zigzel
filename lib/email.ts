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

export async function sendDownloadReadyEmail(email: string, productTitle: string, downloadUrl: string) {
  await sendEmail({
    to: email,
    subject: "Your Download is Ready!",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Your Download is Ready</h2>
      <p style="color:#333;line-height:1.6;">Great news! <strong>${productTitle}</strong> is ready for you to download. Click the button below to get your file.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${downloadUrl}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Download Now</a>
      </div>
    `,
  });
}

export async function sendRefundConfirmationEmail(email: string, orderId: string, amount: number) {
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount / 100);
  await sendEmail({
    to: email,
    subject: `Refund Processed - ${orderId}`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Refund Processed</h2>
      <p style="color:#333;line-height:1.6;">Your refund of <strong>${formatted}</strong> for order <strong>${orderId}</strong> has been processed. Please allow 5-10 business days for the funds to appear in your account.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/orders/${orderId}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Order</a>
      </div>
    `,
  });
}

export async function sendDisputeOpenedEmail(email: string, disputeId: string, productTitle: string) {
  await sendEmail({
    to: email,
    subject: `Dispute Received - ${disputeId}`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Dispute Received</h2>
      <p style="color:#333;line-height:1.6;">We've received your dispute <strong>${disputeId}</strong> regarding <strong>${productTitle}</strong>. Our team will review it and get back to you within 48 hours.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/disputes/${disputeId}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Dispute</a>
      </div>
    `,
  });
}

export async function sendDisputeResolvedEmail(email: string, disputeId: string, resolution: string) {
  await sendEmail({
    to: email,
    subject: `Dispute Resolved - ${disputeId}`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Dispute Resolved</h2>
      <p style="color:#333;line-height:1.6;">Your dispute <strong>${disputeId}</strong> has been resolved.</p>
      <p style="color:#333;line-height:1.6;"><strong>Resolution:</strong> ${resolution}</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/disputes/${disputeId}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Details</a>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(email: string, resetToken: string) {
  await sendEmail({
    to: email,
    subject: "Reset Your Password",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Reset Your Password</h2>
      <p style="color:#333;line-height:1.6;">We received a request to reset your password. Click the button below to create a new password. This link will expire in 1 hour.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${resetToken}" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Reset Password</a>
      </div>
      <p style="color:#666;font-size:13px;line-height:1.6;">If you didn't request this, you can safely ignore this email.</p>
    `,
  });
}

export async function sendPayoutSentEmail(email: string, amount: number, payoutMethod: string) {
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount / 100);
  await sendEmail({
    to: email,
    subject: "Payout Sent!",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Payout Sent</h2>
      <p style="color:#333;line-height:1.6;">Your payout of <strong>${formatted}</strong> has been sent via <strong>${payoutMethod}</strong>. Please allow 2-5 business days for processing.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/payouts" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Payouts</a>
      </div>
    `,
  });
}

export async function sendReviewResponseEmail(email: string, productTitle: string, sellerName: string) {
  await sendEmail({
    to: email,
    subject: `${sellerName} responded to your review`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Seller Responded to Your Review</h2>
      <p style="color:#333;line-height:1.6;"><strong>${sellerName}</strong> has responded to your review on <strong>${productTitle}</strong>. Check it out below.</p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/shop" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Response</a>
      </div>
    `,
  });
}

export async function sendMembershipWelcomeEmail(email: string, planName: string) {
  await sendEmail({
    to: email,
    subject: `Welcome to ${planName}!`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">Welcome to ${planName}!</h2>
      <p style="color:#333;line-height:1.6;">Thank you for subscribing. As a member, you now have access to:</p>
      <ul style="color:#333;line-height:1.8;">
        <li>Exclusive member-only resources</li>
        <li>Early access to new products</li>
        <li>Member discounts on all purchases</li>
        <li>Priority customer support</li>
      </ul>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/membership" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Explore Your Benefits</a>
      </div>
    `,
  });
}

export async function sendAffiliateApprovedEmail(email: string, affiliateCode: string) {
  await sendEmail({
    to: email,
    subject: "You're an Affiliate!",
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">You're an Affiliate!</h2>
      <p style="color:#333;line-height:1.6;">Congratulations! You've been approved as a Zivowan affiliate. Share your unique referral code with others and earn commissions on every sale.</p>
      <p style="color:#333;line-height:1.6;">Your referral code: <strong style="font-size:18px;color:#1A3A2A;">${affiliateCode}</strong></p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/affiliate" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">View Affiliate Dashboard</a>
      </div>
    `,
  });
}

export async function sendGiftCardEmail(recipientEmail: string, senderName: string, amount: number, code: string, message?: string) {
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount / 100);
  await sendEmail({
    to: recipientEmail,
    subject: `You received a ${formatted} gift card!`,
    html: `
      <h2 style="color:#1A3A2A;margin-top:0;">You Received a Gift Card!</h2>
      <p style="color:#333;line-height:1.6;"><strong>${senderName}</strong> sent you a <strong>${formatted}</strong> Zivowan gift card.</p>
      ${message ? `<p style="color:#333;line-height:1.6;background:#F5F0E8;padding:16px;border-radius:8px;font-style:italic;">"${message}"</p>` : ""}
      <p style="color:#333;line-height:1.6;">Your redemption code: <strong style="font-size:18px;color:#1A3A2A;">${code}</strong></p>
      <div style="text-align:center;margin:30px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/shop" style="background:#1A3A2A;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Redeem Now</a>
      </div>
    `,
  });
}
