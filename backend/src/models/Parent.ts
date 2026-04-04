import mongoose, { Schema, Document } from 'mongoose';

export interface IParent extends Document {
  schoolId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId; // Reference to User model
  name: string;
  email: string;
  phone?: string;
  address?: string;
  occupation?: string;
  students: mongoose.Types.ObjectId[]; // Array of student IDs
  relationship: 'Father' | 'Mother' | 'Guardian';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ParentSchema: Schema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: 'School', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String },
    address: { type: String },
    occupation: { type: String },
    students: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    relationship: { type: String, enum: ['Father', 'Mother', 'Guardian'], required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Unique email per school
ParentSchema.index({ schoolId: 1, email: 1 }, { unique: true });

export default mongoose.models.Parent || mongoose.model<IParent>('Parent', ParentSchema);
