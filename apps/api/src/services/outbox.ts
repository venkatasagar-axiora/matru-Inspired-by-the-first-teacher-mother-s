import { EmailOutbox } from "../models/index.js";
import { sendMail } from "./mail.js";

export async function queueEmail(schoolId: string, to: string, subject: string, text: string) {
  const email = await EmailOutbox.create({ schoolId, to, subject, text });
  deliverEmail(email._id.toString()).catch(() => undefined);
  return email;
}

export async function deliverEmail(id: string) {
  const email = await EmailOutbox.findById(id);
  if (!email || email.status === "sent") return;

  email.attempts += 1;
  try {
    await sendMail(email.to, email.subject, email.text);
    email.status = "sent";
    email.sentAt = new Date();
    email.lastError = undefined;
  } catch (error) {
    email.status = "failed";
    email.lastError = error instanceof Error ? error.message : "Unknown email delivery error";
  }
  await email.save();
}
