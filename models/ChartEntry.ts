import mongoose, { Schema, Document } from "mongoose";
export interface IChartEntry extends Document {
  patientId: string;
  doctorId: string;
  entry: any;
}
const ChartEntrySchema = new Schema<IChartEntry>(
  { patientId: String, doctorId: String, entry: Schema.Types.Mixed },
  { timestamps: true }
);
export default mongoose.models.ChartEntry ||
  mongoose.model("ChartEntry", ChartEntrySchema);
