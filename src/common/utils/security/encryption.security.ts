import crypto from "node:crypto";
import { ENC_KEY, IV_LENGTH } from "../../../config";

export const encrypt = async (plaintext: string): Promise<string> => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipherIv = crypto.createCipheriv("aes-256-cbc", ENC_KEY, iv);
  let cipherText = cipherIv.update(plaintext, "utf-8", "hex");
  cipherText += cipherIv.final("hex");
  return `${iv.toString("hex")}::${cipherText}`;
};

export const decrypt = async (cipherText: string): Promise<string> => {
  let [iv, encryptedData] = cipherText.split("::") as [string | Buffer, string];
  iv = Buffer.from(iv as string, "hex");
  const deCipherIv = crypto.createDecipheriv("aes-256-cbc", ENC_KEY, iv);
  let plaintext = deCipherIv.update(encryptedData, "hex", "utf-8");
  plaintext += deCipherIv.final("utf-8");
  return plaintext;
};
