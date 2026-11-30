import { FACEBOOK, INSTAGRAM, TWITTER } from "../../../config";

export const verifyEmailTemplate = ({ title, subject, code }: { title: string; subject: string; code: string | number }): string => `
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #eee;padding:24px">
  <h2>${title}</h2>
  <p>${subject}</p>
  <p style="font-size:28px;letter-spacing:6px"><b>${code}</b></p>
  <p style="font-size:12px;color:#888">
    <a href="${FACEBOOK ?? "#"}">Facebook</a> |
    <a href="${INSTAGRAM ?? "#"}">Instagram</a> |
    <a href="${TWITTER ?? "#"}">Twitter</a>
  </p>
</div>`;
