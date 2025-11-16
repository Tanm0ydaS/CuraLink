import { NextResponse } from "next/server";
// import { connectDB } from "../../../lib/db";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ status: "success", message: "MongoDB connected successfully!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: "error", message: "Database connection failed" }, { status: 500 });
  }
}
