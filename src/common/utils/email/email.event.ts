import { EventEmitter } from "node:events";
import { EmailSubjectEnum } from "../../enum";
import { sendEmail } from "./send.email";
import { verifyEmailTemplate } from "./email.template";

export const emailEvent = new EventEmitter();

emailEvent.on(
  EmailSubjectEnum.CONFIRM_EMAIL,
  async ({ recipients, subject = EmailSubjectEnum.CONFIRM_EMAIL, data }: {
    recipients: { to?: string[]; cc?: string[]; bcc?: string[] };
    subject?: string;
    data: { code: string | number };
  }) => {
    try {
      await sendEmail({ ...recipients, subject, html: verifyEmailTemplate({ subject, title: subject, code: data.code }) });
    } catch (error) {
      console.log("Fail to send email", error);
    }
  }
);
