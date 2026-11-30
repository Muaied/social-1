import { BadRequestException, ConflictRequestException, NotFoundException, UnauthorizedException } from "../../common/exception";
import { IUser } from "../../common/interface";
import { UserRepository } from "../../common/repository";
import { cacheService } from "../../common/service";
import { compare, emailEvent, encrypt, generateCredentials, hash, verifyToken } from "../../common/utils";
import { EmailSubjectEnum, RoleEnum, TokenTypeEnum } from "../../common/enum";
import { OTP_EXPIRES_IN } from "../../config";
import type { ConfirmEmailDto, LoginDto, ResendConfirmEmailDto, SignupDto } from "./dto";

export class AuthenticationService {
  private userRepository: UserRepository;
  constructor() {
    this.userRepository = new UserRepository();
  }

  private sendConfirmEmailOtp = async (email: string) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await cacheService.set({ key: cacheService.otpKey(email), value: await hash(code), ttl: OTP_EXPIRES_IN });
    emailEvent.emit(EmailSubjectEnum.CONFIRM_EMAIL, {
      recipients: { to: [email] },
      subject: EmailSubjectEnum.CONFIRM_EMAIL,
      data: { code },
    });
  };

  async signup({ email, password, phone, username, gender }: SignupDto["body"]): Promise<IUser> {
    const userExist = await this.userRepository.findOne({
      filter: { email },
      projection: { email: 1 },
    });
    if (userExist) throw new ConflictRequestException("Email exist");
    const account = await this.userRepository.createOne({
      data: {
        email,
        password: await hash(password),
        phone: await encrypt(phone),
        username,
        ...(gender !== undefined ? { gender } : {}),
      },
      options: { validateBeforeSave: true },
    });
    await this.sendConfirmEmailOtp(email);
    const { password: _omit, ...safe } = account.toJSON() as IUser;
    return safe as IUser;
  }

  async confirmEmail({ email, otp }: ConfirmEmailDto["body"]): Promise<void> {
    const user = await this.userRepository.findOne({ filter: { email, confirmEmail: { $exists: false } } });
    if (!user) throw new NotFoundException("Fail to find matching account");
    const hashedOtp = await cacheService.get(cacheService.otpKey(email));
    if (!hashedOtp) throw new NotFoundException("Expired otp");
    if (!(await compare(otp, hashedOtp))) throw new ConflictRequestException("Invalid otp");
    await this.userRepository.updateOne({ filter: { email }, update: { confirmEmail: new Date() } });
    await cacheService.del(cacheService.otpKey(email));
  }

  async resendConfirmEmail({ email }: ResendConfirmEmailDto["body"]): Promise<void> {
    const user = await this.userRepository.findOne({ filter: { email, confirmEmail: { $exists: false } } });
    if (!user) throw new NotFoundException("Fail to find matching account");
    const remaining = await cacheService.ttl(cacheService.otpKey(email));
    if (remaining > 0) throw new BadRequestException(`Sorry we cannot resend otp now, try again after ${remaining} seconds`);
    await this.sendConfirmEmailOtp(email);
  }

  async login({ email, password }: LoginDto["body"]) {
    const user = await this.userRepository.findOne({ filter: { email } });
    if (!user || !(await compare(password, user.password))) throw new UnauthorizedException("Invalid login data");
    if (!user.confirmEmail) throw new BadRequestException("Please confirm your email first");
    return generateCredentials({ _id: user._id, role: user.role });
  }

  async refreshToken(refreshToken: string) {
    for (const role of [RoleEnum.USER, RoleEnum.ADMIN]) {
      try {
        const payload = verifyToken({ token: refreshToken, role, type: TokenTypeEnum.REFRESH });
        const user = await this.userRepository.findById({ id: payload._id });
        if (!user) throw new UnauthorizedException("User not found");
        return generateCredentials({ _id: user._id, role: user.role });
      } catch (e) { if (e instanceof UnauthorizedException) throw e; }
    }
    throw new UnauthorizedException("Invalid refresh token");
  }
}
export default new AuthenticationService();
