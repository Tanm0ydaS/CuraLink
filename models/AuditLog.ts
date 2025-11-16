import mongoose, { Schema, Document } from "mongoose";
export interface IAuditLog extends Document {
  actorId?: string;
  action: string;
  meta?: any;
}
const AuditLogSchema = new Schema<IAuditLog>(
  { actorId: String, action: String, meta: Schema.Types.Mixed },
  { timestamps: true }
);
export default mongoose.models.AuditLog ||
  mongoose.model("AuditLog", AuditLogSchema);
