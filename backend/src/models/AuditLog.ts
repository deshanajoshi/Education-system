import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
  actionType: string;
  performedBy: string; // User ID or Name
  targetEntity: string; // 'Student', 'Mark', 'Attendance'
  entityId: mongoose.Types.ObjectId | string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema: Schema = new Schema(
  {
    actionType: { type: String, required: true },
    performedBy: { type: String, required: true },
    targetEntity: { type: String, required: true },
    entityId: { type: Schema.Types.ObjectId, required: true },
    details: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
