import mongoose, { Schema, Document } from 'mongoose';

export interface IResult extends Document {
  schoolId: mongoose.Types.ObjectId;
  examId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  marksObtained: number;
  grade?: string;
  percentage: number;
  rank?: number;
  remarks?: string;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ResultSchema: Schema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: 'School', required: true },
    examId: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    marksObtained: { type: Number, required: true, min: 0 },
    grade: { type: String },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    rank: { type: Number },
    remarks: { type: String },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

// Auto-compute grade and percentage before save
ResultSchema.pre('save', async function () {
  const Exam = mongoose.model('Exam');
  const exam = await Exam.findById(this.examId);
  
  if (exam && exam.totalMarks) {
    this.percentage = (this.marksObtained as number / exam.totalMarks) * 100;
    
    // Auto-grade
    const pct = this.percentage as number;
    if (pct >= 90) this.grade = 'A+';
    else if (pct >= 80) this.grade = 'A';
    else if (pct >= 70) this.grade = 'B';
    else if (pct >= 60) this.grade = 'C';
    else if (pct >= 50) this.grade = 'D';
    else this.grade = 'F';
  }
});

// Unique: one result per student per exam
ResultSchema.index({ schoolId: 1, examId: 1, studentId: 1 }, { unique: true });

export default mongoose.models.Result || mongoose.model<IResult>('Result', ResultSchema);
