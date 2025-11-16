// lib/db.ts
import { MongoClient, Db } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI ?? "";
if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}
const MONGODB_DB = process.env.MONGODB_DB; // optional

const options: any = { useNewUrlParser: true, useUnifiedTopology: true };

type Cached = {
  conn: { client: MongoClient; db: Db } | null;
  promise: Promise<{ client: MongoClient; db: Db }> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var _mongo: Cached | undefined;
}

let cached: Cached = (global as any)._mongo ?? { conn: null, promise: null };

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const client = new MongoClient(MONGODB_URI, options);
    cached.promise = client.connect().then((client) => {
      const db = MONGODB_DB ? client.db(MONGODB_DB) : client.db();
      return { client, db };
    });
    (global as any)._mongo = cached;
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
