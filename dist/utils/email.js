"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendVerificationEmail = sendVerificationEmail;
exports.sendPasswordResetEmail = sendPasswordResetEmail;
exports.sendOrderConfirmationEmail = sendOrderConfirmationEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    tls: {
        rejectUnauthorized: false,
    },
});
async function sendVerificationEmail(email, token) {
    const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
    await transporter.sendMail({
        from: process.env.FROM_EMAIL,
        to: email,
        subject: "Verify your DevMarket email",
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #238636;">Welcome to DevMarket! 🎉</h2>
        <p>Click the button below to verify your email address.</p>
        <a href="${url}" style="display: inline-block; background: #238636; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Verify Email
        </a>
        <p style="color: #666; font-size: 12px;">This link expires in 24 hours.</p>
      </div>
    `,
    });
}
async function sendPasswordResetEmail(email, token) {
    const url = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    await transporter.sendMail({
        from: process.env.FROM_EMAIL,
        to: email,
        subject: "Reset your DevMarket password",
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #238636;">Password Reset 🔐</h2>
        <p>Click the button below to reset your password.</p>
        <a href="${url}" style="display: inline-block; background: #238636; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Reset Password
        </a>
        <p style="color: #666; font-size: 12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
    `,
    });
}
async function sendOrderConfirmationEmail(email, orderId, items) {
    await transporter.sendMail({
        from: process.env.FROM_EMAIL,
        to: email,
        subject: "Order Confirmed — DevMarket",
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #238636;">Order Confirmed! 🎉</h2>
        <p>Order ID: <strong>${orderId}</strong></p>
        <h3>Items:</h3>
        ${items.map(i => `<p>• ${i.title} — $${i.price}</p>`).join("")}
        <p>Your download links are now available in your account.</p>
      </div>
    `,
    });
}
//# sourceMappingURL=email.js.map