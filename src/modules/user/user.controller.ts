import { Request, Router } from "express";
import { z } from "zod";
import { authentication, responseFormatter, validation } from "../../middleware";
import { UserRepository } from "../../common/repository";
import { decrypt } from "../../common/utils";
import { generalValidationFields } from "../../common/validation";

const router = Router();
const userRepository = new UserRepository();

router.get("/profile", authentication(), responseFormatter(async (req: Request) => {
  const u = req.user;
  return { data: { _id: u._id, username: u.username, email: u.email, phone: u.phone ? await decrypt(u.phone) : undefined, gender: u.gender, role: u.role } };
}));

const updateSchema = z.object({ body: z.strictObject({ username: generalValidationFields.username() }) });
router.patch("/profile", authentication(), validation(updateSchema), responseFormatter(async (req: Request) => {
  const user = await userRepository.findOneAndUpdate({ filter: { _id: req.user._id }, update: { firstName: req.validate.body.username.split(" ")[0], lastName: req.validate.body.username.split(" ")[1] ?? "" } });
  return { data: { _id: user!._id, username: user!.username } };
}));

router.delete("/profile", authentication(), responseFormatter(async (req: Request) => {
  await userRepository.deleteOne({ filter: { _id: req.user._id } });
  return { message: "Account deleted" };
}));

export default router;
