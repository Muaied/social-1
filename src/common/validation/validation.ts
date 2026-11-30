import { z } from "zod";
import mongoose from "mongoose";
import { LanguageEnum } from "../enum";

const translateObj = {
  username: { ar: "الاسم لازم يكون بين حرفين و 51 حرف", en: "username allowed length is 2-51 chars" },
  match: { ar: "فشل في التطابق بين", en: "Fail to match between" },
};

export const matchFields = ({ original, copy, data, ctx, lang = LanguageEnum.EN }: {
  original: string; copy: string; data: any; ctx: z.RefinementCtx; lang?: LanguageEnum;
}) => {
  if (data[original] != data[copy]) {
    ctx.addIssue({
      code: "custom",
      path: [copy],
      message: lang == LanguageEnum.AR ? `${translateObj.match.ar} ${original} , ${copy}` : `${translateObj.match.en} ${original} , ${copy}`,
    });
  }
};

export const generalValidationFields = {
  email: (lang?: LanguageEnum) => z.email(),
  password: (lang?: LanguageEnum) =>
    z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/, {
      message: "password must be 8-16 chars with lower, upper, digit and special char",
    }),
  username: (lang: LanguageEnum = LanguageEnum.EN) =>
    z.string().min(2, { message: lang == LanguageEnum.AR ? translateObj.username.ar : translateObj.username.en }).max(51),
  phone: (lang?: LanguageEnum) => z.e164(),
  otp: (lang?: LanguageEnum) => z.string().regex(/^\d{6}$/, { error: "invalid code" }),
  id: (lang?: LanguageEnum) => z.string().refine((data) => mongoose.Types.ObjectId.isValid(data), { message: "Invalid objectId format" }),
};
