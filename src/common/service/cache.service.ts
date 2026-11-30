import { createClient, RedisClientType } from "redis";
import { REDIS_URI } from "../../config";

export class CacheService {
  private client: RedisClientType;
  constructor() {
    this.client = createClient({ url: REDIS_URI });
  }
  async connect() {
    try {
      await this.client.connect();
      console.log(`REDIS CONNECTED`);
    } catch (error) {
      console.log(`Fail to connect REDIS ❌`, error);
    }
  }

  otpKey = (email: string) => `OTP::User::${email}`;
  maxAttemptOtpKey = (email: string) => `${this.otpKey(email)}::MaxAttempt`;
  blockOtpKey = (email: string) => `${this.otpKey(email)}::Block`;

  async set({ key, value, ttl = undefined }: { key: string; value: any; ttl?: number | undefined }) {
    if (typeof value == "object") value = JSON.stringify(value);
    return ttl ? await this.client.set(key, value, { EX: ttl }) : await this.client.set(key, value);
  }
  async get(key: string) {
    const value = await this.client.get(key);
    try { return JSON.parse(value as string); } catch { return value; }
  }
  async del(key: string | string[]) { return await this.client.del(key); }
  async ttl(key: string) { return await this.client.ttl(key); }
  async exists(key: string) { return await this.client.exists(key); }
  async expire({ key, ttl }: { key: string; ttl: number }) { return await this.client.expire(key, ttl); }
  async incr(key: string) { return await this.client.incr(key); }
  async keys(pattern: string) { return await this.client.keys(pattern); }
}
export const cacheService = new CacheService();
