import mongoose, { Schema, Document } from 'mongoose';

export interface IMark extends Document {
  schoolId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  subject: string;        // Subject name, e.g. "Mathematics"
  marks: number;
  totalMarks: number;     // Renamed from 'total' for consistency
  grade?: string;         // Optional — computed from marks/totalMarks
  examType: string;       // e.g. 'midterm', 'final', 'quiz'
  createdAt: Date;
  updatedAt: Date;
}

const MarkSchema: Schema = new Schema(
  {
    schoolId:  { type: Schema.Types.ObjectId, ref: 'School', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    subject:   { type: String, required: true, trim: true },
    marks:     { type: Number, required: true, min: 0 },
    totalMarks:{ type: Number, required: true, default: 100, min: 1 },
    grade:     { type: String },         // optional — computed before save
    examType:  { type: String, required: true, default: 'midterm' },
  },
  { timestamps: true }
);

// Auto-compute grade letter before save
MarkSchema.pre('save', function () {
  const pct = (this.marks as number) / (this.totalMarks as number) * 100;
  if (pct >= 90)      this.grade = 'A+';
  else if (pct >= 80) this.grade = 'A';
  else if (pct >= 70) this.grade = 'B';
  else if (pct >= 60) this.grade = 'C';
  else if (pct >= 50) this.grade = 'D';
  else                this.grade = 'F';
});

// Unique: one mark per student per subject per exam type per school
MarkSchema.index({ schoolId: 1, studentId: 1, subject: 1, examType: 1 }, { unique: true });

export default mongoose.models.Mark || mongoose.model<IMark>('Mark', MarkSchema);
