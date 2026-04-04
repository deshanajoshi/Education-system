import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'SuperAdmin' | 'SchoolAdmin' | 'Teacher' | 'Student' | 'Parent' | 'Admin';
  schoolId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    passwordHash: { type: String, required: true },
    role: { 
      type: String, 
      enum: ['SuperAdmin', 'SchoolAdmin', 'Teacher', 'Student', 'Parent', 'Admin'], 
      default: 'Teacher' 
    },
    schoolId: { type: Schema.Types.ObjectId, ref: 'School' },
  },
  { timestamps: true }
);

// Unique email per school (except SuperAdmin who has no school)
UserSchema.index({ email: 1, schoolId: 1 }, { unique: true });

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
