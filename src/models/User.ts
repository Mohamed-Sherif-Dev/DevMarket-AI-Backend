import mongoose, { Document, Schema } from "mongoose"
import bcrypt from "bcryptjs"
import { HydratedDocument } from "mongoose"

export interface IUser {
  name: string
  email: string
  password?: string
  avatar?: string
  role: "USER" | "SELLER" | "ADMIN"
  isEmailVerified: boolean
  emailVerifyToken?: string
  resetPasswordToken?: string
  resetPasswordExpiry?: Date
  refreshToken?: string
  createdAt: Date
  updatedAt: Date
  comparePassword(password: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, select: false },
    avatar: { type: String },
    role: { type: String, enum: ["USER", "SELLER", "ADMIN"], default: "USER" },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpiry: { type: Date, select: false },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
)

// Hash password before save
UserSchema.pre("save", async function (this: HydratedDocument<IUser>) {
  if (!this.isModified("password") || !this.password) return

  this.password = await bcrypt.hash(this.password, 12)
})

UserSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password as string)
}


// Compare password
UserSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password)
}

export const User = mongoose.model<IUser>("User", UserSchema)