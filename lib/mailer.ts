import nodemailer from "nodemailer";

export function isMailerConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  projectType?: string;
  budget?: string;
  message: string;
  recipientEmail?: string;
  senderDisplayName?: string;
}

export async function sendContactEmail(data: ContactEmailPayload) {
  if (!isMailerConfigured()) {
    return { sent: false as const, reason: "Gmail credentials not configured" };
  }

  const gmailUser = process.env.GMAIL_USER!;
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: process.env.GMAIL_APP_PASSWORD!,
    },
  });

  const { name, email, projectType, budget, message } = data;
  const senderName =
    data.senderDisplayName || process.env.GMAIL_SENDER_NAME || "Portfolio";
  const ownerEmail = data.recipientEmail || gmailUser;

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  const safeSender = escapeHtml(senderName);

  // 1. Notification email sent TO you
  await transporter.sendMail({
    from: `"${senderName}" <${gmailUser}>`,
    to: ownerEmail,
    replyTo: `"${name}" <${email}>`,
    subject: `New project inquiry from ${name}`,
    text: [
      `New project inquiry from your portfolio`,
      ``,
      `Name:         ${name}`,
      `Email:        ${email}`,
      projectType ? `Project Type: ${projectType}` : "",
      budget ? `Budget:       ${budget}` : "",
      ``,
      `Message:`,
      message,
      ``,
      `---`,
      `Reply directly to this email to respond to ${name}.`,
    ]
      .filter(Boolean)
      .join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
        <p style="font-size:14px;color:#555;margin-bottom:24px;">
          New message from your portfolio contact form
        </p>

        <table style="width:100%;border-collapse:collapse;font-size:15px;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #eee;color:#888;width:120px;font-size:13px;">Name</td>
            <td style="padding:10px 0;border-bottom:1px solid #eee;font-weight:600;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #eee;color:#888;font-size:13px;">Email</td>
            <td style="padding:10px 0;border-bottom:1px solid #eee;">
              <a href="mailto:${safeEmail}" style="color:#59432D;text-decoration:none;">${safeEmail}</a>
            </td>
          </tr>
        </table>

        <div style="margin-top:24px;padding:16px;background:#f9f9f9;border-left:3px solid #59432D;">
          <p style="margin:0 0 6px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Message</p>
          <p style="margin:0;font-size:15px;line-height:1.7;white-space:pre-wrap;color:#1a1a1a;">${safeMessage}</p>
        </div>

        <p style="margin-top:24px;font-size:13px;color:#aaa;">
          Hit reply to respond directly to ${safeName}.
        </p>
      </div>
    `,
  });

  // 2. Thank-you confirmation email sent TO the client
  const firstName = name.trim().split(" ")[0] || name;
  const safeFirstName = escapeHtml(firstName);

  await transporter.sendMail({
    from: `"${senderName}" <${gmailUser}>`,
    to: `"${name}" <${email}>`,
    replyTo: ownerEmail,
    subject: `Thank you for reaching out, ${firstName} — I'll connect shortly`,
    text: [
      `Hi ${firstName},`,
      ``,
      `Thank you for your message! I've received your inquiry and will connect with you shortly.`,
      ``,
      `Here's a quick copy of what you sent:`,
      message.substring(0, 400) + (message.length > 400 ? "..." : ""),
      ``,
      `Talk soon,`,
      senderName,
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;font-size:15px;line-height:1.7;">
        <p>Hi ${safeFirstName},</p>

        <p>
          Thank you for getting in touch! I&apos;ve received your message and will connect with you shortly.
        </p>

        <p style="color:#666;font-size:13px;margin-bottom:8px;">Here is a quick copy of what you sent:</p>

        <div style="padding:16px 20px;background:#f9f9f9;border-left:3px solid #59432D;margin:16px 0;">
          <p style="margin:0;white-space:pre-wrap;color:#1a1a1a;">${safeMessage}</p>
        </div>

        <p style="margin-top:24px;">
          Best,<br/>
          <strong>${safeSender}</strong>
        </p>
      </div>
    `,
  });

  return { sent: true as const };
}
