const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

// ── Email Templates ──────────────────────────────────────────────────────────
const verificationEmailTemplate = (name, verifyUrl) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;letter-spacing:-0.5px;">ShopVerse</h1>
      <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Verify your email address</p>
    </div>
    <!-- Body -->
    <div style="padding:40px;">
      <h2 style="color:#111827;margin:0 0 8px;font-size:20px;">Hi ${name} 👋</h2>
      <p style="color:#6b7280;line-height:1.6;margin:0 0 24px;">
        Thanks for signing up! Please verify your email address to activate your ShopVerse account.
      </p>
      <a href="${verifyUrl}" style="display:inline-block;background:#6366f1;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:15px;">
        Verify Email Address
      </a>
      <p style="color:#9ca3af;font-size:12px;margin:24px 0 0;line-height:1.6;">
        This link expires in <strong>24 hours</strong>. If you didn't create an account, you can safely ignore this email.
      </p>
      <div style="margin-top:16px;padding:12px 16px;background:#f3f4f6;border-radius:8px;word-break:break-all;">
        <p style="color:#6b7280;font-size:11px;margin:0;">Or copy this link:</p>
        <p style="color:#6366f1;font-size:11px;margin:4px 0 0;">${verifyUrl}</p>
      </div>
    </div>
    <div style="padding:20px 40px;background:#f9fafb;border-top:1px solid #f3f4f6;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} ShopVerse. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

const resetPasswordEmailTemplate = (name, resetUrl) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#f59e0b,#ef4444);padding:32px 40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;">ShopVerse</h1>
      <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Password Reset Request</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#111827;margin:0 0 8px;font-size:20px;">Hi ${name} 👋</h2>
      <p style="color:#6b7280;line-height:1.6;margin:0 0 24px;">
        We received a request to reset your password. Click the button below to create a new password.
      </p>
      <a href="${resetUrl}" style="display:inline-block;background:#ef4444;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:15px;">
        Reset Password
      </a>
      <p style="color:#9ca3af;font-size:12px;margin:24px 0 0;line-height:1.6;">
        This link expires in <strong>1 hour</strong>. If you didn't request a password reset, you can safely ignore this email.
      </p>
      <div style="margin-top:16px;padding:12px 16px;background:#f3f4f6;border-radius:8px;word-break:break-all;">
        <p style="color:#6b7280;font-size:11px;margin:0;">Or copy this link:</p>
        <p style="color:#ef4444;font-size:11px;margin:4px 0 0;">${resetUrl}</p>
      </div>
    </div>
    <div style="padding:20px 40px;background:#f9fafb;border-top:1px solid #f3f4f6;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} ShopVerse. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

module.exports = {
  sendEmail,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
};
