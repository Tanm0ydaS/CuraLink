// app/api/notes/[id]/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Note, { INote } from "@/models/Note";
import mongoose from "mongoose";

const UpdateSchema = z.object({
  text: z.string().min(1).optional(),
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

// GET single note
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = (await getServerSession(authOptions as any)) as Session | null;
    if (!session || !session.user?.id) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }

    const id = params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
    }

    await connectDB();
    const note = await Note.findById(id).lean<INote | null>();
    if (!note) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

    const userId = String(session.user.id);
    if (String(note.patientId) !== userId && String(note.doctorId) !== userId) {
      return NextResponse.json({ ok: false, error: "Not authorized to view this note" }, { status: 403 });
    }

    return NextResponse.json({ ok: true, note });
  } catch (err: any) {
    console.error("GET /api/notes/[id] error:", err);
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}

// PUT (update)
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = (await getServerSession(authOptions as any)) as Session | null;
    if (!session || !session.user?.id) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }

    const id = params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
    }

    const parsed = UpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.errors }, { status: 400 });
    }

    await connectDB();
    const noteDoc = await Note.findById(id);
    if (!noteDoc) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

    const userId = String(session.user.id);
    if (String(noteDoc.patientId) !== userId && String(noteDoc.doctorId) !== userId) {
      return NextResponse.json({ ok: false, error: "Not authorized to update this note" }, { status: 403 });
    }

    const { text, attachments } = parsed.data;
    if (text !== undefined) noteDoc.text = text;
    if (attachments !== undefined) noteDoc.attachments = attachments;

    await noteDoc.save();
    return NextResponse.json({ ok: true, note: noteDoc });
  } catch (err: any) {
    console.error("PUT /api/notes/[id] error:", err);
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}

// DELETE
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = (await getServerSession(authOptions as any)) as Session | null;
    if (!session || !session.user?.id) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }

    const id = params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
    }

    await connectDB();
    const note = await Note.findById(id);
    if (!note) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

    const userId = String(session.user.id);
    if (String(note.patientId) !== userId && String(note.doctorId) !== userId) {
      return NextResponse.json({ ok: false, error: "Not authorized to delete this note" }, { status: 403 });
    }

    await Note.deleteOne({ _id: id });
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err: any) {
    console.error("DELETE /api/notes/[id] error:", err);
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}
