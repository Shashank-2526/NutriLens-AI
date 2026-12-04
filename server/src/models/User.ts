import mongoose, { Schema, type Document } from 'mongoose'

export interface IUser extends Document {
  name: string
  email: string
  passwordHash?: string
  googleId?: string
  authProvider: 'local' | 'google'
  avatarUrl?: string
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: false, select: false },
    googleId: { type: String, unique: true, sparse: true, index: true },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    avatarUrl: { type: String },
  },
  { timestamps: true },
)

export const UserModel = mongoose.model<IUser>('User', userSchema)
