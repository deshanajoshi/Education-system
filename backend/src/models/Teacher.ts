import mongoose, { Schema, Document } from 'mongoose';

export interface ITeacher extends Document {
  schoolId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId; // Reference to User model
  employeeId: string;
  department?: string;
  qualification?: string;
  specialization?: string;
  joiningDate?: Date;
  subjects: string[]; // Array of subjects they teach
  classes: Array<{
    class: string;
    section: string;
  }>;
  workload: {
    totalClasses: number;
    totalHours: number;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSchema: Schema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: 'School', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employeeId: { type: String, required: true, uppercase: true, trim: true },
    department: { type: String, trim: true },
    qualification: { type: String },
    specialization: { type: String },
    joiningDate: { type: Date },
    subjects: [{ type: String, trim: true }],
    classes: [{
      class: { type: String, required: true },
      section: { type: String, required: true },
    }],
    workload: {
      totalClasses: { type: Number, default: 0 },
      totalHours: { type: Number, default: 0 },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Unique employee ID per school
TeacherSchema.index({ schoolId: 1, employeeId: 1 }, { unique: true });

export default mongoose.models.Teacher || mongoose.model<ITeacher>('Teacher', TeacherSchema);
