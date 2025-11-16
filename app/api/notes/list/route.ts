// app/api/notes/list/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Note, { INote } from "@/models/Note";
import mongoose from "mongoose";

export async function GET(req: Request) {
  try {
    // ---- FIXED TYPING: session is now correctly typed ----
    const session = (await getServerSession(authOptions as any)) as Session | null;

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { ok: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const patientId = url.searchParams.get("patientId");
    const doctorId = url.searchParams.get("doctorId");

    const userId = String(session.user.id);

    await connectDB();

    let filter: any = {};

    // ----------------------------------------------------------
    // CASE 1: patientId + doctorId passed
    // ----------------------------------------------------------
    if (patientId && doctorId) {
      if (
        !mongoose.Types.ObjectId.isValid(patientId) ||
        !mongoose.Types.ObjectId.isValid(doctorId)
      ) {
        return NextResponse.json(
          { ok: false, error: "Invalid patientId or doctorId" },
          { status: 400 }
        );
      }

      // Only patient OR doctor involved can read these notes
      if (userId !== patientId && userId !== doctorId) {
        return NextResponse.json(
          { ok: false, error: "Not authorized" },
          { status: 403 }
        );
      }

      filter = { patientId, doctorId };
    }

    // ----------------------------------------------------------
    // CASE 2: only patientId
    // ----------------------------------------------------------
    else if (patientId) {
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return NextResponse.json(
          { ok: false, error: "Invalid patientId" },
          { status: 400 }
        );
      }

      // Only that patient can view
      if (userId !== patientId) {
        return NextResponse.json(
          { ok: false, error: "Not authorized" },
          { status: 403 }
        );
      }

      filter = { patientId };
    }

    // ----------------------------------------------------------
    // CASE 3: only doctorId
    // ----------------------------------------------------------
    else if (doctorId) {
      if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        return NextResponse.json(
          { ok: false, error: "Invalid doctorId" },
          { status: 400 }
        );
      }

      // Only that doctor can view
      if (userId !== doctorId) {
        return NextResponse.json(
          { ok: false, error: "Not authorized" },
          { status: 403 }
        );
      }

      filter = { doctorId };
    }

    // ----------------------------------------------------------
    // CASE 4: no filters → return notes relevant to the user
    // ----------------------------------------------------------
    else {
      filter = {
        $or: [{ patientId: userId }, { doctorId: userId }],
      };
    }

    // ---- FIXED TYPING: results typed as INote[] ----
    const notes = await Note.find(filter)
      .sort({ createdAt: -1 })
      .lean<INote[]>();

    return NextResponse.json({ ok: true, notes });
  } catch (err: any) {
    console.error("GET /api/notes/list error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
