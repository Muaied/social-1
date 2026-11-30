import type { GenderEnum, ProviderEnum, RoleEnum } from "../enum";

export interface IUser {
  firstName: string;
  lastName: string;
  username?: string;
  email: string;
  password: string;
  gender: GenderEnum;
  role: RoleEnum;
  provider: ProviderEnum;
  phone?: string;
  DOB?: Date;
  image?: string;
  coverImage?: string[];
  confirmEmail?: Date;
  changeCredentialsTime?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
