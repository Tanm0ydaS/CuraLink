// pages/api/auth/signup.ts
import type { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../../../lib/db";

type Data = { ok: true; id: string } | { error: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedPassword = String(password).trim();

    if (normalizedPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const { db } = await connectToDatabase();

    // Optional: enforce unique index on email in your DB (create once via Mongo shell or Compass)
    const existing = await db.collection("users").findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ error: "User already exists" });

    const hashed = await bcrypt.hash(normalizedPassword, 10);

    const result = await db.collection("users").insertOne({
      email: normalizedEmail,
      password: hashed, // canonical field
      createdAt: new Date(),
    });

    return res.status(201).json({ ok: true, id: result.insertedId.toString() });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
