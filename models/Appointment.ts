import mongoose, { Schema, Document } from "mongoose";
export interface IAppointment extends Document { doctorId: string; patientName: string; patientEmail: string; datetime: string; status: string; }
const AppointmentSchema = new Schema<IAppointment>({
  doctorId: { type: String, required: true, index: true },
  patientName: { type: String, required: true },
  patientEmail: { type: String, required: true },
  datetime: { type: String, required: true },
  status: { type: String, default: "booked" }
}, { timestamps: true });
export default mongoose.models.Appointment || mongoose.model<IAppointment>("Appointment", AppointmentSchema);
