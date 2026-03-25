import mongoose from "mongoose";
export interface IUser {
    name: string;
    email: string;
    password?: string;
    avatar?: string;
    role: "USER" | "SELLER" | "ADMIN";
    isEmailVerified: boolean;
    emailVerifyToken?: string;
    resetPasswordToken?: string;
    resetPasswordExpiry?: Date;
    refreshToken?: string;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(password: string): Promise<boolean>;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, mongoose.DefaultSchemaOptions> & IUser & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IUser>;
//# sourceMappingURL=User.d.ts.map