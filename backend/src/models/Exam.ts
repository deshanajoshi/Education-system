import mongoose, { Schema, Document } from 'mongoose';

export interface IExam extends Document {
  schoolId: mongoose.Types.ObjectId;
  name: string;
  type: 'midterm' | 'final' | 'quiz' | 'assignment' | 'custom';
  class: string;
  section: string;
  subject: string;
  totalMarks: number;
  passingMarks: number;
  date: Date;
  duration?: number; // in minutes
  instructions?: string;
  createdBy: mongoose.Types.ObjectId; // Teacher who created
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ExamSchema: Schema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: 'School', required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['midterm', 'final', 'quiz', 'assignment', 'custom'], required: true },
    class: { type: String, required: true },
    section: { type: String, required: true },
    subject: { type: String, required: true },
    totalMarks: { type: Number, required: true, min: 1 },
    passingMarks: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    duration: { type: Number }, // minutes
    instructions: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for efficient queries
ExamSchema.index({ schoolId: 1, class: 1, section: 1, date: 1 });

export default mongoose.models.Exam || mongoose.model<IExam>('Exam', ExamSchema);
