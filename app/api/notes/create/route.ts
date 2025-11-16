// app/api/notes/create/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Note, { INote } from "@/models/Note";
import mongoose from "mongoose";

const BodySchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  text: z.string().min(1),
  attachments: z
    .array(
      z.object({
        url: z.string().min(1),
        filename: z.string().optional(),
        mimetype: z.string().optional(),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  try {
    // typed session
    const session = (await getServerSession(authOptions as any)) as Session | null;
    if (!session || !session.user?.id) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }

    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.errors }, { status: 400 });
    }

    const { patientId, doctorId, text, attachments } = parsed.data;

    // Validate ObjectId shapes
    if (!mongoose.Types.ObjectId.isValid(patientId) || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json({ ok: false, error: "Invalid patientId or doctorId" }, { status: 400 });
    }

    // Authorization: allow if the session user is either the doctor or the patient.
    const userId = String(session.user.id);
    if (userId !== patientId && userId !== doctorId) {
      return NextResponse.json({ ok: false, error: "Not authorized to create this note" }, { status: 403 });
    }

    await connectDB();

    const note = await Note.create({
      patientId,
      doctorId,
      text,
      attachments: attachments || [],
    } as Partial<INote>);

    return NextResponse.json({ ok: true, note });
  } catch (err: any) {
    console.error("POST /api/notes/create error:", err);
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}
