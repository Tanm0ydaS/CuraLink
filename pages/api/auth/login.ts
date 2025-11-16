// pages/api/auth/login.ts
import type { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../../../lib/db";

type Data = { ok: true; userId: string; email: string } | { error: string };

function getStoredPasswordField(user: any): { value?: string; key?: string } {
  if (!user) return { value: undefined };
  if (typeof user.password === "string") return { value: user.password, key: "password" };
  if (typeof user.passwordHash === "string") return { value: user.passwordHash, key: "passwordHash" };
  if (typeof user.pwd === "string") return { value: user.pwd, key: "pwd" };
  return { value: undefined };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) return res.status(400).json({ error: "Missing credentials" });

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedPassword = String(password).trim();

    const { db } = await connectToDatabase();
    const user = await db.collection("users").findOne({ email: normalizedEmail });

    if (!user) {
      console.log("Login attempt for unknown user:", normalizedEmail);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Debug info (temporary) — shows keys and a small password sample (do not expose in production logs)
    console.log("User found:", { _id: user._id?.toString?.(), email: user.email });
    console.log("User keys:", Object.keys(user));
    const { value: storedPassword, key: storedKey } = getStoredPasswordField(user);

    if (!storedPassword) {
      console.error("Invalid user record: no password field for", normalizedEmail, "keys:", Object.keys(user));
      return res.status(500).json({ error: "Invalid user record" });
    }

    const looksLikeBcrypt = typeof storedPassword === "string" && /^\$2[aby]\$/.test(storedPassword);

    if (looksLikeBcrypt) {
      const match = await bcrypt.compare(normalizedPassword, storedPassword);
      if (!match) {
        console.log("Password mismatch for:", normalizedEmail);
        return res.status(401).json({ error: "Invalid credentials" });
      }
      // Success
      return res.status(200).json({ ok: true, userId: user._id.toString(), email: user.email });
    }

    // Legacy: stored password not hashed (plaintext or other format)
    if (normalizedPassword === storedPassword) {
      console.log("Legacy plaintext password matched for", normalizedEmail, " — migrating to bcrypt.");
      const newHash = await bcrypt.hash(normalizedPassword, 10);

      // Update the same field where it was stored (or canonicalize to "password")
      const fieldToUpdate = storedKey || "password";
      await db.collection("users").updateOne({ _id: user._id }, { $set: { [fieldToUpdate]: newHash } });

      return res.status(200).json({ ok: true, userId: user._id.toString(), email: user.email });
    }

    console.log("Legacy password mismatch for:", normalizedEmail);
    return res.status(401).json({ error: "Invalid credentials" });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
