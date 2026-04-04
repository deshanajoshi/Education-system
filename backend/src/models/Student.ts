import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  schoolId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId; // Optional link to User account
  name: string;
  rollNo: string;          // Format: alphanumeric/dash, 2-20 chars (e.g. "101", "ROLL-2024-001")
  studentClass: string;
  section: string;
  dob?: string;
  parentContact?: string;
  admissionDate?: Date;
  admissionStatus: 'pending' | 'approved' | 'rejected';
  documents?: Array<{
    name: string;
    url: string;
    uploadedAt: Date;
  }>;
  academicHistory?: Array<{
    year: string;
    class: string;
    percentage: number;
    remarks?: string;
  }>;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Valid roll number: 2-20 chars, only letters, numbers, hyphens (no spaces/specials)
const ROLL_NO_REGEX = /^[A-Za-z0-9-]{2,20}$/;

const StudentSchema: Schema = new Schema(
  {
    schoolId:      { type: Schema.Types.ObjectId, ref: 'School', required: true },
    userId:        { type: Schema.Types.ObjectId, ref: 'User' },
    name:          { type: String, required: true, trim: true },
    rollNo: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,               // normalise to uppercase
      validate: {
        validator: (v: string) => ROLL_NO_REGEX.test(v),
        message: 'Roll number must be 2-20 alphanumeric characters or hyphens (e.g. "101" or "ROLL-2024-001"). Spaces and special characters are not allowed.',
      },
    },
    studentClass:  { type: String, required: true, trim: true },
    section:       { type: String, required: true, trim: true, uppercase: true },
    dob:           { type: String },
    parentContact: { type: String },
    admissionDate: { type: Date, default: Date.now },
    admissionStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
    documents: [{
      name: { type: String },
      url: { type: String },
      uploadedAt: { type: Date, default: Date.now },
    }],
    academicHistory: [{
      year: { type: String },
      class: { type: String },
      percentage: { type: Number },
      remarks: { type: String },
    }],
    isArchived:    { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Unique roll number per school + class + section
StudentSchema.index({ schoolId: 1, rollNo: 1, studentClass: 1, section: 1 }, { unique: true });

// Force re-register the model (handles hot-reload and stale cache)
if (mongoose.models.Student) {
  delete mongoose.models.Student;
}
const Student = mongoose.model<IStudent>('Student', StudentSchema);
export default Student;
