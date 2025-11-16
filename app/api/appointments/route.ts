// app/api/appointments/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";

/**
 * requireSession - throws Error("Unauthorized") if no valid session
 */
async function requireSession() {
  const session = (await getServerSession(authOptions as any)) as
    | { user?: { id?: string; email?: string; name?: string } }
    | null;
  if (!session?.user?.email) throw new Error("Unauthorized");
  return session;
}

/**
 * Helper to allow a dev/public preview when debugging locally:
 * - set process.env.DEV_ALLOW_PUBLIC_APPTS = "1" to allow public=true queries.
 * - This is ONLY for local debugging; ensure env var is not set in production.
 */
function isPublicAllowed(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("public");
    if (q === "true" && process.env.DEV_ALLOW_PUBLIC_APPTS === "1") return true;
  } catch (e) {
    /* ignore */
  }
  return false;
}

/**
 * GET handler - returns appointments according to user role.
 */
export async function GET(req: Request) {
  try {
    // dev-mode public shortcut: GET /api/appointments?public=true if DEV_ALLOW_PUBLIC_APPTS=1
    if (isPublicAllowed(req)) {
      console.warn("Returning public demo appointments (DEV_ALLOW_PUBLIC_APPTS=1 && ?public=true)");
      await connectDB().catch(() => {});
      const demo = [
        { _id: "demo1", patientName: "Alice", patientEmail: "alice@example.com", doctorId: "d1", datetime: new Date().toISOString(), status: "booked" },
        { _id: "demo2", patientName: "Bob", patientEmail: "bob@example.com", doctorId: "d2", datetime: new Date().toISOString(), status: "confirmed" },
      ];
      return NextResponse.json({ ok: true, appointments: demo });
    }

    // production: require session
    const session = await requireSession();
    console.log("appointments GET - session user:", session.user?.email);

    await connectDB();

    const user = await User.findOne({ email: session.user!.email }).lean();
    if (!user) {
      console.warn("appointments GET - user not found for session:", session.user!.email);
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
    }

    if (user.role === "admin") {
      const appts = await Appointment.find().sort({ createdAt: -1 }).lean();
      return NextResponse.json({ ok: true, appointments: appts });
    }

    if (user.role === "doctor") {
      const appts = await Appointment.find({ doctorId: String(user._id) }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ ok: true, appointments: appts });
    }

    // patient
    const appts = await Appointment.find({ patientEmail: user.email }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ok: true, appointments: appts });
  } catch (err: any) {
    console.error("appointments GET error:", err);
    const message = err?.message || String(err);
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

/**
 * PATCH handler - change appointment status
 * Body: { id: string, status: string }
 */
export async function PATCH(req: Request) {
  try {
    // parse body (throw if invalid JSON)
    const body = await req.json();
    const { id, status } = body ?? {};

    if (!id || !status) {
      return NextResponse.json({ ok: false, error: "Missing id or status" }, { status: 400 });
    }

    // basic validation for MongoDB id
    if (!mongoose.Types.ObjectId.isValid(String(id))) {
      return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
    }

    const allowed = ["booked", "confirmed", "cancelled", "completed"];
    if (!allowed.includes(String(status))) {
      return NextResponse.json({ ok: false, error: `Invalid status. Allowed: ${allowed.join(", ")}` }, { status: 400 });
    }

    // require session
    const session = await requireSession();
    console.log("appointments PATCH - session user:", session.user?.email);

    await connectDB();

    const user = await User.findOne({ email: session.user!.email }).lean();
    if (!user) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
    }

    const appt = await Appointment.findById(String(id)).lean();
    if (!appt) {
      return NextResponse.json({ ok: false, error: "Appointment not found" }, { status: 404 });
    }

    // Authorization checks
    if (user.role === "patient") {
      if (status !== "cancelled") {
        return NextResponse.json({ ok: false, error: "Patients can only cancel" }, { status: 403 });
      }
      if (String(appt.patientEmail) !== String(user.email)) {
        return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
      }
    } else if (user.role === "doctor") {
      if (String(appt.doctorId) !== String(user._id)) {
        return NextResponse.json({ ok: false, error: "Forbidden - not your appointment" }, { status: 403 });
      }
    } else if (user.role !== "admin") {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    const updated = await Appointment.findByIdAndUpdate(String(id), { $set: { status } }, { new: true }).lean();
    return NextResponse.json({ ok: true, appointment: updated });
  } catch (err: any) {
    console.error("appointments PATCH error:", err);
    const message = err?.message || String(err);
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
