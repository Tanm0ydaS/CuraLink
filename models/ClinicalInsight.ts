// models/ClinicalInsight.ts
import mongoose, { Document, Schema } from "mongoose";

export interface IClinicalInsight extends Document {
  consultationNoteId?: string; // optional link to your note record
  patientId?: string | null;
  doctorId?: string | null;
  createdBy?: string | null; // who requested the insight
  createdAt: Date;
  inputNote: string;
  insight: any; // structured insight JSON
  model?: string;
}

const ClinicalInsightSchema = new Schema<IClinicalInsight>({
  consultationNoteId: { type: String },
  patientId: { type: String, index: true },
  doctorId: { type: String, index: true },
  createdBy: { type: String },
  inputNote: { type: String },
  insight: { type: Schema.Types.Mixed },
  model: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default (mongoose.models.ClinicalInsight as mongoose.Model<IClinicalInsight>) ||
  mongoose.model<IClinicalInsight>("ClinicalInsight", ClinicalInsightSchema);
