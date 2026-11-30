import { z } from "zod";
import * as validators from "../authentication.validation";

export type SignupDto = z.infer<typeof validators.signup>;
export type ConfirmEmailDto = z.infer<typeof validators.confirmEmail>;
export type ResendConfirmEmailDto = z.infer<typeof validators.resendConfirmEmail>;
export type LoginDto = z.infer<typeof validators.login>;
