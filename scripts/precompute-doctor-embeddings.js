// scripts/precompute-doctor-embeddings.js
// CommonJS — works with package.json (no "type": "module")

// If you're using TypeScript models (models/*.ts), we use ts-node to load them.
// If your models are compiled to JS, you can remove the ts-node parts.

try {
  // attempt to register ts-node if available (safe no-op if not installed)
  require("ts-node").register && require("ts-node").register({ transpileOnly: true });
} catch (e) {
  // ts-node not installed / not needed
}

const path = require("path");
const { connectDB } = require("../lib/db");
const UserModel = require("../models/User").default || require("../models/User");
const DoctorEmbeddingModel = require("../models/DoctorEmbedding").default || require("../models/DoctorEmbedding");
const { embedText } = require("../lib/ai");

async function main() {
  console.log("⏳ Connecting to DB...");
  await connectDB();

  console.log("⏳ Loading doctors...");
  const doctors = await UserModel.find({ role: "doctor" }).lean();

  for (const d of doctors) {
    const text = [
      d.name,
      d.profile && d.profile.specialties ? d.profile.specialties.join(", ") : "",
      d.profile && d.profile.bio ? d.profile.bio : "",
      d.profile && d.profile.location ? d.profile.location : "",
    ].filter(Boolean).join(" | ");

    console.log("Embedding:", d.name || d.email || d._id);

    const emb = await embedText(text);

    await DoctorEmbeddingModel.findOneAndUpdate(
      { doctorId: String(d._id) },
      {
        $set: {
          doctorId: String(d._id),
          name: d.name || "",
          bio: (d.profile && d.profile.bio) || "",
          specialties: (d.profile && d.profile.specialties) || [],
          location: (d.profile && d.profile.location) || "",
          embedding: emb,
        },
      },
      { upsert: true }
    );
  }

  console.log("✅ Done computing embeddings.");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
