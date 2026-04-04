import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
  schoolId: mongoose.Types.ObjectId;
  actionType: string;
  performedBy: string; // User ID or Name
  targetEntity: string; // 'Student', 'Mark', 'Attendance'
  entityId: mongoose.Types.ObjectId | string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema: Schema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: 'School', required: true },
    actionType: { type: String, required: true },
    performedBy: { type: String, required: true },
    targetEntity: { type: String, required: true },
    entityId: { type: Schema.Types.ObjectId, required: true },
    details: { type: String },
  },
  { timestamps: true }
);

// Index for efficient queries
AuditLogSchema.index({ schoolId: 1, createdAt: -1 });

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
