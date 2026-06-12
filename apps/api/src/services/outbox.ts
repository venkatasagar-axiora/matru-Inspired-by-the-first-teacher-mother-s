import { EmailOutbox } from "../models/index.js";
import { sendMail } from "./mail.js";

export async function queueEmail(organizationId: string, to: string, subject: string, text: string) {
  const email = await EmailOutbox.create({ organizationId, to, subject, text });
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

let workerInterval: NodeJS.Timeout | null = null;

export function startEmailOutboxWorker() {
  if (workerInterval) return;
  console.log("📨 Starting Email Outbox Retry Worker...");
  workerInterval = setInterval(async () => {
    try {
      const failedEmails = await EmailOutbox.find({
        status: "failed",
        attempts: { $lt: 5 }
      }).limit(10);
      
      for (const email of failedEmails) {
        console.log(`📨 Retrying email delivery to ${email.to} (attempt ${email.attempts + 1})...`);
        await deliverEmail(email._id.toString());
      }
    } catch (error) {
      console.error("❌ Email Outbox Worker Error:", error);
    }
  }, 60000);
}
