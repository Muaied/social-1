import mongoose, { HydratedDocument } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/user.enum";
import { IUser } from "../../common/interface";

export const userSchema = new mongoose.Schema<IUser>(
  {
    firstName: { type: String, required: true, minLength: 2, maxLength: 25 },
    lastName: { type: String, required: true, minLength: 2, maxLength: 25 },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function (this: IUser) {
        return this.provider == ProviderEnum.SYSTEM;
      },
    },
    gender: { type: Number, enum: Object.values(GenderEnum).filter((v) => typeof v === "number"), default: GenderEnum.MALE },
    role: { type: Number, enum: Object.values(RoleEnum).filter((v) => typeof v === "number"), default: RoleEnum.USER },
    provider: { type: Number, enum: Object.values(ProviderEnum).filter((v) => typeof v === "number"), default: ProviderEnum.SYSTEM },
    phone: String,
    DOB: Date,
    image: String,
    coverImage: [String],
    confirmEmail: Date,
    changeCredentialsTime: Date,
  },
  {
    timestamps: true,
    strictQuery: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

userSchema
  .virtual("username")
  .set(function (this: IUser, value: string) {
    const [firstName, lastName] = value.split(" ") || [];
    this.firstName = firstName as string;
    this.lastName = lastName as string;
  })
  .get(function (this: IUser) {
    return `${this.firstName} ${this.lastName}`;
  });

export const UserModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export type HUser = HydratedDocument<IUser>;
