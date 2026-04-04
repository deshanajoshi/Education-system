import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendance extends Document {
  schoolId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  date: Date;
  status: 'Present' | 'Absent' | 'Late';
  studentClass: string;
  section: string;
  markedBy?: mongoose.Types.ObjectId; // Teacher who marked attendance
  qrVerified?: boolean; // For QR-based attendance
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema: Schema = new Schema(
  {
    schoolId:     { type: Schema.Types.ObjectId, ref: 'School', required: true },
    studentId:    { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    date:         { type: Date, required: true },
    status:       { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    studentClass: { type: String, required: true },
    section:      { type: String, required: true },
    markedBy:     { type: Schema.Types.ObjectId, ref: 'User' },
    qrVerified:   { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Prevent duplicate attendance for the same student on the same day per school
AttendanceSchema.index({ schoolId: 1, studentId: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);
