// models/ClinicalNote.ts
import mongoose, { Document, Schema } from "mongoose";

export interface IClinicalNote extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  noteText: string;
  aiSummary?: any;
  aiMetadata?: any;
  createdAt: Date;
}

const ClinicalNoteSchema = new Schema<IClinicalNote>({
  patientId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  doctorId: { type: Schema.Types.ObjectId, ref: "User" },
  noteText: { type: String },
  aiSummary: Schema.Types.Mixed,
  aiMetadata: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

export default (mongoose.models.ClinicalNote as mongoose.Model<IClinicalNote>) ||
  mongoose.model<IClinicalNote>("ClinicalNote", ClinicalNoteSchema);
