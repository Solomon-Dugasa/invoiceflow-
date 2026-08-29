import nodemailer from 'nodemailer'
import dotenv from 'dotenv'
dotenv.config()

// ─────────────────────────────────────────────────────
// EMAIL TRANSPORTER
//
// This is the connection to our email server
// In development: Mailhog (fake inbox at localhost:9999)
// In production: Real SMTP (SendGrid, AWS SES, etc.)
// ─────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: Number(process.env.SMTP_PORT) || 1026,
  secure: false,       // false for Mailhog, true for real SMTP
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  } : undefined        // no auth needed for Mailhog
})

// ─────────────────────────────────────────────────────
// SEND INVITE EMAIL
//
// Sends a workspace invitation email to a new member
//
// What the email contains:
// - Who invited them (Hakim)
// - Which company (Hakim & Sons)
// - Their role (Accountant)
// - A link to accept the invite
// ─────────────────────────────────────────────────────
export const sendInviteEmail = async ({
  to,
  inviterName,
  companyName,
  role,
  inviteToken
}: {
  to: string
  inviterName: string
  companyName: string
  role: string
  inviteToken: string
}) => {
  const inviteLink = `${process.env.APP_URL}/invite/${inviteToken}`

  const mailOptions = {
    from: process.env.MAIL_FROM || 'noreply@invoiceflow.com',
    to,
    subject: `You've been invited to join ${companyName} on InvoiceFlow`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        
        <h1 style="color: #4F46E5;">InvoiceFlow</h1>
        
        <p>Hi there!</p>
        
        <p>
          <strong>${inviterName}</strong> has invited you to join 
          <strong>${companyName}</strong> on InvoiceFlow as an 
          <strong>${role}</strong>.
        </p>

        <p>Click the button below to accept your invitation:</p>

        <a href="${inviteLink}" 
           style="
             display: inline-block;
             background-color: #4F46E5;
             color: white;
             padding: 12px 24px;
             text-decoration: none;
             border-radius: 6px;
             margin: 16px 0;
           ">
          Accept Invitation
        </a>

        <p style="color: #666; font-size: 14px;">
          This invite link expires in 24 hours.
        </p>

        <p style="color: #666; font-size: 14px;">
          If you didn't expect this invitation, you can safely ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
        
        <p style="color: #999; font-size: 12px;">
          InvoiceFlow — Professional Invoice Management
        </p>

      </div>
    `
  }

  await transporter.sendMail(mailOptions)
}

// ─────────────────────────────────────────────────────
// SEND INVOICE EMAIL
//
// Sends an invoice to a client with a payment link
// We'll use this when Sara clicks "Send Invoice"
// ─────────────────────────────────────────────────────
export const sendInvoiceEmail = async ({
  to,
  clientName,
  companyName,
  invoiceNumber,
  total,
  dueDate,
  invoiceId
}: {
  to: string
  clientName: string
  companyName: string
  invoiceNumber: string
  total: number
  dueDate: string
  invoiceId: string
}) => {
  const paymentLink = `${process.env.APP_URL}/pay/${invoiceId}`

  const mailOptions = {
    from: process.env.MAIL_FROM || 'noreply@invoiceflow.com',
    to,
    subject: `Invoice ${invoiceNumber} from ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        
        <h1 style="color: #4F46E5;">InvoiceFlow</h1>
        
        <p>Dear ${clientName},</p>
        
        <p>
          Please find your invoice from <strong>${companyName}</strong> below.
        </p>

        <div style="
          background: #f9f9f9;
          border: 1px solid #eee;
          border-radius: 8px;
          padding: 24px;
          margin: 24px 0;
        ">
          <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
          <p><strong>Amount Due:</strong> $${total.toFixed(2)}</p>
          <p><strong>Due Date:</strong> ${dueDate}</p>
        </div>

        <a href="${paymentLink}"
           style="
             display: inline-block;
             background-color: #4F46E5;
             color: white;
             padding: 12px 24px;
             text-decoration: none;
             border-radius: 6px;
             margin: 16px 0;
           ">
          Pay Now
        </a>

        <p style="color: #666; font-size: 14px;">
          If you have any questions, please contact ${companyName} directly.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
        
        <p style="color: #999; font-size: 12px;">
          Powered by InvoiceFlow
        </p>

      </div>
    `
  }

  await transporter.sendMail(mailOptions)
}