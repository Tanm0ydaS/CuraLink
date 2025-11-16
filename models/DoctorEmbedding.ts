// models/DoctorEmbedding.ts
import mongoose, { Document, Model } from "mongoose";

export interface IDoctorEmbedding extends Document {
  doctorId: string;
  embedding: number[]; // vector
  specialties?: string[];
  location?: string;
  name?: string;
  bio?: string;
  updatedAt?: Date;
  createdAt?: Date;
}

const DoctorEmbeddingSchema = new mongoose.Schema<IDoctorEmbedding>(
  {
    doctorId: { type: String, required: true, index: true, unique: true },
    name: { type: String },
    bio: { type: String },
    specialties: { type: [String], default: [] },
    location: { type: String },
    embedding: { type: [Number], required: true },
  },
  { timestamps: true }
);

// create index on doctorId for quick lookups
DoctorEmbeddingSchema.index({ doctorId: 1 });

const modelName = "DoctorEmbedding";
const DoctorEmbedding: Model<IDoctorEmbedding> =
  (mongoose.models[modelName] as Model<IDoctorEmbedding>) ||
  mongoose.model<IDoctorEmbedding>(modelName, DoctorEmbeddingSchema);

export default DoctorEmbedding;
