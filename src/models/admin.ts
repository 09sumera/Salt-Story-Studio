import mongoose, { Schema, type Model } from 'mongoose';

export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface IAdmin {
  email: string;
  name: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['super_admin', 'admin', 'editor'], default: 'editor', required: true },
    isActive: { type: Boolean, default: true, required: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, versionKey: false, collection: 'admins' },
);

export const AdminModel: Model<IAdmin> =
  (mongoose.models.Admin as Model<IAdmin> | undefined) ?? mongoose.model<IAdmin>('Admin', adminSchema, 'admins');
