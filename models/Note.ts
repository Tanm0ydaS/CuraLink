import mongoose, { Schema, Document } from "mongoose";
export interface INote extends Document { patientId: string; doctorId: string; text: string; }
const NoteSchema = new Schema<INote>({
  patientId: String, doctorId: String, text: String
}, { timestamps: true });
export default mongoose.models.Note || mongoose.model<INote>("Note", NoteSchema);
