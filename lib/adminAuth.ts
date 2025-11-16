// lib/adminAuth.ts
// Simple placeholder for admin guard.
// Replace requireAdmin with a real server-side NextAuth session check.
// Example: const session = await getServerSession(authOptions); if (!session || session.user.role !== 'admin') throw new Error('Unauthorized');

export async function requireAdmin(req?: Request) {
  // TODO: Replace this logic with real auth
  // Example (NextAuth server-side): 
  // import { getServerSession } from "next-auth";
  // const session = await getServerSession();
  // if (!session || session.user.role !== "admin") throw new Error("Unauthorized");

  // For now we allow all requests (development).
  return true;
}
