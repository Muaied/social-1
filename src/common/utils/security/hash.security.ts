import bcrypt from "bcrypt";
import { SALT_ROUND } from "../../../config";

export const hash = async (plaintext: string, salt: number = SALT_ROUND, minor: "a" | "b" = "b"): Promise<string> => {
  const saltRound = await bcrypt.genSalt(salt, minor);
  return await bcrypt.hash(plaintext, saltRound);
};
export const compare = async (plaintext: string, cipherText: string): Promise<boolean> => {
  return await bcrypt.compare(plaintext, cipherText);
};
