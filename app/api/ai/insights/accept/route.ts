// app/api/ai/insights/accept/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import ChartEntry from "@/models/ChartEntry";
import AuditLog from "@/models/AuditLog";
import mongoose from "mongoose";

const BodySchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  insight: z.any(), // structured insight object returned by AI
  selections: z.object({
    problem_list: z.array(z.string()).optional(),
    top_differentials: z.array(z.any()).optional(),
    suggested_tests: z.array(z.string()).optional(),
    recommended_next_steps: z.array(z.string()).optional(),
    questions_for_patient: z.array(z.string()).optional(),
  }).optional(),
  consultationNoteId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = (await getServerSession(authOptions as any)) as Session | null;
    if (!session || !session.user?.id) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }

    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.errors }, { status: 400 });
    }
    const { patientId, doctorId, insight, selections, consultationNoteId } = parsed.data;

    // basic id validation
    if (!mongoose.Types.ObjectId.isValid(patientId) || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json({ ok: false, error: "Invalid ids" }, { status: 400 });
    }

    // Authorization: only the doctor from session can save for doctorId
    const userId = String(session.user.id);
    if (userId !== doctorId) {
      return NextResponse.json({ ok: false, error: "Not authorized to save chart entries for this doctorId"}, { status: 403 });
    }

    await connectDB();

    // 1) Write ChartEntry (include both full insight and trimmed selections)
    const entryData: any = {
      selected: selections || {},
      fullInsight: insight,
      consultationNoteId: consultationNoteId || null,
    };

    const chartEntry = await ChartEntry.create({
      patientId,
      doctorId,
      source: "ai-insight",
      data: entryData,
      createdBy: userId,
    });

    // 2) Write AuditLog
    const audit = await AuditLog.create({
      action: "ai_insight_accepted",
      userId,
      patientId,
      meta: {
        chartEntryId: chartEntry._id,
        consultationNoteId: consultationNoteId || null,
      },
    });

    return NextResponse.json({ ok: true, chartEntryId: chartEntry._id, auditId: audit._id });
  } catch (err: any) {
    console.error("POST /api/ai/insights/accept error:", err);
    return NextResponse.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}
