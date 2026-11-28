import { env } from '../config/env.js';

/**
 * Generates and logs a Marina Shoes branded password reset email.
 * In production, plug in SMTP/Nodemailer or Resend here.
 */
export async function sendPasswordResetEmail({ to, name, token, lang = 'en' }) {
  const resetUrl = `${env.clientOrigin}/reset-password/${token}`;
  const isAr = lang === 'ar';

  const subject = isAr
    ? 'مارينا للأحذية - إعادة تعيين كلمة المرور'
    : 'Marina Shoes - Password Reset Request';

  const html = isAr
    ? `
      <div dir="rtl" style="font-family: Cairo, Arial, sans-serif; padding: 24px; background: #F2F6FF;">
        <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; padding: 32px; border-radius: 8px;">
          <h2 style="color: #2F2D6C; margin-top: 0;">مارينا للأحذية (Marina Shoes)</h2>
          <p>مرحباً ${name}،</p>
          <p>لقد طلبت إعادة تعيين كلمة المرور لحسابك في نظام مارينا للأحذية.</p>
          <p><a href="${resetUrl}" style="display:inline-block;background:#2F2D6C;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;">إعادة تعيين كلمة المرور</a></p>
          <p style="color:#777;font-size:12px;">ينتهي صلاحية هذا الرابط خلال ساعة واحدة.</p>
        </div>
      </div>
    `
    : `
      <div style="font-family: Inter, Arial, sans-serif; padding: 24px; background: #F2F6FF;">
        <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; padding: 32px; border-radius: 8px;">
          <h2 style="color: #2F2D6C; margin-top: 0;">Marina Shoes</h2>
          <p>Hello ${name},</p>
          <p>You requested a password reset for your Marina Shoes ERP account.</p>
          <p><a href="${resetUrl}" style="display:inline-block;background:#2F2D6C;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;">Reset Password</a></p>
          <p style="color:#777;font-size:12px;">This link expires in 1 hour.</p>
        </div>
      </div>
    `;

  if (env.nodeEnv !== 'test') {
    console.log(`[Email] To: ${to} | Subject: ${subject} | Reset URL: ${resetUrl}`);
  }

  return { to, subject, html, resetUrl };
}
