import { z } from "zod";
import { generalValidationFields, matchFields } from "../../common/validation";
import { GenderEnum } from "../../common/enum";

export const signup = z.object({
  body: z
    .strictObject({
      username: generalValidationFields.username(),
      email: generalValidationFields.email(),
      password: generalValidationFields.password(),
      confirmPassword: z.string(),
      phone: generalValidationFields.phone(),
      gender: z.nativeEnum(GenderEnum).optional(),
    })
    .superRefine((data, ctx) => matchFields({ original: "password", copy: "confirmPassword", data, ctx })),
});

export const confirmEmail = z.object({
  body: z.strictObject({ email: generalValidationFields.email(), otp: generalValidationFields.otp() }),
});

export const resendConfirmEmail = z.object({
  body: z.strictObject({ email: generalValidationFields.email() }),
});

export const login = z.object({
  body: z.strictObject({ email: generalValidationFields.email(), password: z.string().min(1) }),
});
export const refreshToken = z.object({ body: z.strictObject({ refreshToken: z.string().min(1) }) });
