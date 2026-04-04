import mongoose, { Schema, Document } from 'mongoose';

export interface ITimetable extends Document {
  schoolId: mongoose.Types.ObjectId;
  studentClass: string;
  section: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string;
  subject: string;
  teacherId?: mongoose.Types.ObjectId;  // ← optional, no required:true
  conflictDetected?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TimetableSchema: Schema = new Schema(
  {
    schoolId:     { type: Schema.Types.ObjectId, ref: 'School', required: true },
    studentClass: { type: String, required: true },
    section:      { type: String, required: true },
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true
    },
    timeSlot: { type: String, required: true },
    subject:  { type: String, required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: false, default: undefined },
    conflictDetected: { type: Boolean, default: false },
    // ↑ explicitly NOT required — auto-generate works without a teacher assigned
  },
  { timestamps: true }
);

// Index for conflict detection
TimetableSchema.index({ schoolId: 1, teacherId: 1, day: 1, timeSlot: 1 });

// Use mongoose.model(...) directly — avoid stale cached model issues
const Timetable = mongoose.models.Timetable || mongoose.model<ITimetable>('Timetable', TimetableSchema);
export default Timetable;
