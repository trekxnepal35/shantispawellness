
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  subject,
  text,
  replyTo,
}) {
  const recipient = to || process.env.BOOKING_EMAIL;
  const sender = process.env.RESEND_FROM_EMAIL;

  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!recipient) {
    throw new Error("BOOKING_EMAIL recipient is missing.");
  }

  if (!sender) {
    throw new Error("RESEND_FROM_EMAIL is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: sender,
    to: recipient,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  });

  if (error) {
    throw new Error(error.message || "Email sending failed.");
  }

  return data;
}
