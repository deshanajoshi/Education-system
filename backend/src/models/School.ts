import mongoose, { Schema, Document } from 'mongoose';

export interface ISchool extends Document {
  name: string;
  code: string; // Unique school identifier
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
  };
  subscription: {
    plan: 'basic' | 'pro' | 'premium';
    startDate: Date;
    endDate: Date;
    isActive: boolean;
  };
  settings?: {
    academicYearStart?: string;
    academicYearEnd?: string;
    timezone?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SchoolSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    logo: { type: String },
    address: { type: String },
    phone: { type: String },
    email: { type: String, lowercase: true },
    website: { type: String },
    theme: {
      primaryColor: { type: String, default: '#10b981' },
      secondaryColor: { type: String, default: '#8b5cf6' },
    },
    subscription: {
      plan: { type: String, enum: ['basic', 'pro', 'premium'], default: 'basic' },
      startDate: { type: Date, default: Date.now },
      endDate: { type: Date, required: true },
      isActive: { type: Boolean, default: true },
    },
    settings: {
      academicYearStart: { type: String },
      academicYearEnd: { type: String },
      timezone: { type: String, default: 'UTC' },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.School || mongoose.model<ISchool>('School', SchoolSchema);
