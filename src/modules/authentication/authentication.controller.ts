import { NextFunction, Request, Response, Router } from "express";
import authenticationService from "./authentication.service";
import * as validators from "./authentication.validation";
import { responseFormatter, validation } from "../../middleware";
import { IResponse, IUser } from "../../common/interface";

const router = Router();

router.post(
  "/signup",
  validation(validators.signup),
  responseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
    const data = await authenticationService.signup(req.validate.body);
    return { data, status: 201 };
  })
);

router.patch(
  "/confirm-email",
  validation(validators.confirmEmail),
  responseFormatter(async (req: Request) => {
    await authenticationService.confirmEmail(req.validate.body);
    return { message: "Email confirmed" };
  })
);

router.patch(
  "/resend-confirm-email",
  validation(validators.resendConfirmEmail),
  responseFormatter(async (req: Request) => {
    await authenticationService.resendConfirmEmail(req.validate.body);
    return { message: "Confirmation code sent" };
  })
);

router.post("/login", validation(validators.login), responseFormatter(async (req: Request) => ({ data: await authenticationService.login(req.validate.body) })));
router.post("/refresh-token", validation(validators.refreshToken), responseFormatter(async (req: Request) => ({ data: await authenticationService.refreshToken(req.validate.body.refreshToken) })));

export default router;
