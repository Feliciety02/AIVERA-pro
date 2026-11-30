/** Durable, bounded delivery of urgent notices. Database rows survive API restarts. */
import nodemailer from "nodemailer";
import { prisma } from "./db.ts";

const MAX_ATTEMPTS = 6;
const RETRY_MINUTES = [1, 5, 15, 60, 240];
let processing = false;

export const urgentEmail = (title: string) => title === "New account waiting for approval"
  || title === "Fix overdue" || title === "Overdue fix escalated"
  || title.startsWith("Critical finding needs your sign-off");

export const emailConfigured = () => !!(process.env.AIVERA_SMTP_HOST?.trim()
  && process.env.AIVERA_SMTP_FROM?.trim()
  && process.env.AIVERA_SMTP_USER?.trim()
  && process.env.AIVERA_SMTP_PASSWORD);

export async function recoverEmailOutbox() {
  return prisma.emailDelivery.updateMany({ where: { status: "sending" }, data: { status: "retry", nextAttemptAt: new Date() } });
}

export async function processEmailOutbox() {
  if (processing || !emailConfigured()) return;
  processing = true;
  let transport: ReturnType<typeof nodemailer.createTransport> | undefined;
  try {
    const port = Number(process.env.AIVERA_SMTP_PORT || 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid AIVERA_SMTP_PORT.");
    transport = nodemailer.createTransport({
      host: process.env.AIVERA_SMTP_HOST!.trim(), port, secure: port === 465, requireTLS: port !== 465,
      auth: { user: process.env.AIVERA_SMTP_USER!.trim(), pass: process.env.AIVERA_SMTP_PASSWORD! },
      tls: { minVersion: "TLSv1.2" }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000,
    });
    const due = await prisma.emailDelivery.findMany({ where: { status: { in: ["queued", "retry"] }, nextAttemptAt: { lte: new Date() } }, orderBy: { createdAt: "asc" }, take: 20 });
    for (const job of due) {
      const claimed = await prisma.emailDelivery.updateMany({ where: { notificationId: job.notificationId, status: job.status }, data: { status: "sending", attempts: { increment: 1 } } });
      if (!claimed.count) continue;
      const person = await prisma.user.findUnique({ where: { id: job.userId }, select: { status: true, email: true } });
      if (!person || person.status !== "active") {
        await prisma.emailDelivery.update({ where: { notificationId: job.notificationId }, data: { status: "cancelled", lastError: "Recipient account is not active." } });
        continue;
      }
      const base = process.env.AIVERA_APP_URL?.trim();
      let actionUrl = "";
      if (base && job.link?.startsWith("/")) {
        try { actionUrl = new URL(job.link, base).href; } catch { /* send the notice without a link */ }
      }
      try {
        await transport.sendMail({ from: process.env.AIVERA_SMTP_FROM!.trim(), to: person.email,
          subject: `AIVERA: ${job.title}`, text: `${job.message}${actionUrl ? `\n\nOpen in AIVERA: ${actionUrl}` : ""}\n` });
        await prisma.emailDelivery.update({ where: { notificationId: job.notificationId }, data: { status: "sent", sentAt: new Date(), lastError: null } });
      } catch (error) {
        const attempts = job.attempts + 1;
        const status = attempts >= MAX_ATTEMPTS ? "failed" : "retry";
        const delay = RETRY_MINUTES[Math.min(attempts - 1, RETRY_MINUTES.length - 1)]!;
        await prisma.emailDelivery.update({ where: { notificationId: job.notificationId }, data: {
          status, nextAttemptAt: new Date(Date.now() + delay * 60_000), lastError: String((error as Error).message).slice(0, 350),
        } });
        console.error(`[mail] ${job.notificationId} ${status} after attempt ${attempts}`);
      }
    }
  } finally {
    transport?.close();
    processing = false;
  }
}
