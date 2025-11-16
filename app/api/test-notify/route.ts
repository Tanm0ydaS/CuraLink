// app/api/test-notify/route.ts
import { NextResponse } from "next/server";
import { sendNotificationEmail, sendNotificationSms } from "@/lib/notifications";

export async function GET() {
  const e = await sendNotificationEmail("your_email@example.com", "Test from CuraLink", "Test body");
  const s = await sendNotificationSms("+19998887777", "Test SMS from CuraLink");
  return NextResponse.json({ email: e, sms: s });
}
