import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer";
import { APP_EMAIL, APP_PASSWORD, EMAIL_HOST, EMAIL_PORT } from "../../../config";

export const sendEmail = async ({
  to, cc, bcc, subject, text, html, attachments,
}: {
  to?: string[]; cc?: string[]; bcc?: string[]; subject: string; text?: string; html?: string; attachments?: Mail.Attachment[];
}): Promise<void> => {
  const transporter = nodemailer.createTransport(
    EMAIL_HOST
      ? { host: EMAIL_HOST, port: EMAIL_PORT, secure: false, ignoreTLS: true, auth: { user: APP_EMAIL, pass: APP_PASSWORD } }
      : { service: "gmail", auth: { user: APP_EMAIL, pass: APP_PASSWORD } }
  );
  await transporter.sendMail({ from: `"Social App" <${APP_EMAIL}>`, to, cc, bcc, subject, text, html, attachments });
};
