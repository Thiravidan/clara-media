import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (transporter) return transporter;
  if (!env.SMTP.host || !env.SMTP.user) {
    logger.warn('SMTP not configured; emails will be logged to console only.');
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.SMTP.host,
    port: env.SMTP.port,
    secure: env.SMTP.port === 465,
    auth: { user: env.SMTP.user, pass: env.SMTP.pass },
  });
  return transporter;
}

export const sendMail = async ({ to, subject, html }: { to: string; subject: string; html: string }): Promise<void> => {
  const t = getTransporter();
  if (!t) {
    logger.info(`[email] To:${to}  Subject:${subject}\n${html}`);
    return;
  }
  await t.sendMail({ from: env.SMTP.from, to, subject, html });
};
