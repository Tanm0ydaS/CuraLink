import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import mongoose from "mongoose";
import Appointment from "@/models/Appointment";
import User from "@/models/User";
import { sendMail } from "@/lib/mailer";
import {
  appointmentConfirmationPatient,
  appointmentNotificationDoctor,
} from "@/lib/emailTemplates";

const Body = z.object({
  doctorId: z.string().min(1),
  patientName: z.string().min(1),
  patientEmail: z.string().email(),
  datetime: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const data = Body.parse(await req.json());
    console.log("BOOKING request:", data);
    await connectDB();
    if (!mongoose.Types.ObjectId.isValid(data.doctorId))
      return NextResponse.json(
        { ok: false, error: "Invalid doctorId" },
        { status: 400 }
      );
    const doctor = await User.findById(data.doctorId).lean();
    if (!doctor)
      return NextResponse.json(
        { ok: false, error: "Doctor not found" },
        { status: 404 }
      );
    const appt = await Appointment.create({
      doctorId: data.doctorId,
      patientName: data.patientName,
      patientEmail: data.patientEmail,
      datetime: data.datetime,
      status: "booked",
    });
    console.log("Created appointment", appt._id);
    try {
      const tpl = appointmentConfirmationPatient({
        patientName: data.patientName,
        doctorName: doctor.name || "Doctor",
        datetime: data.datetime,
        appointmentId: String(appt._id),
      });
      await sendMail({
        to: data.patientEmail,
        subject: tpl.subject,
        html: tpl.html,
        text: tpl.text,
      });
      console.log("Patient mail sent");
    } catch (e) {
      console.warn("Patient mail error", e);
    }
    if (doctor.email) {
      try {
        const tpl2 = appointmentNotificationDoctor({
          doctorName: doctor.name || "Doctor",
          patientName: data.patientName,
          datetime: data.datetime,
          appointmentId: String(appt._id),
          patientEmail: data.patientEmail,
        });
        await sendMail({
          to: doctor.email,
          subject: tpl2.subject,
          html: tpl2.html,
          text: tpl2.text,
        });
        console.log("Doctor mail sent");
      } catch (e) {
        console.warn("Doctor mail error", e);
      }
    }
    return NextResponse.json({ ok: true, appointment: appt });
  } catch (err: any) {
    console.error("booking error", err);
    return NextResponse.json(
      { ok: false, error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
