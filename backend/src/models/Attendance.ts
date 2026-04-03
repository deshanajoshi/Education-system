import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendance extends Document {
  studentId: mongoose.Types.ObjectId;
  date: Date;
  status: 'Present' | 'Absent' | 'Late';
  studentClass: string;
  section: string;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema: Schema = new Schema(
  {
    studentId:    { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    date:         { type: Date, required: true },
    status:       { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    studentClass: { type: String, required: true },
    section:      { type: String, required: true },
  },
  { timestamps: true }
);

// Prevent duplicate attendance for the same student on the same day
AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);
